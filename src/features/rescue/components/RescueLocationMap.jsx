import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Eye,
  LocateFixed,
  MapPin,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  DEFAULT_MAP_VIEWPORT,
  OSM_TILE_CONFIG,
} from '../data/rescueConstants';
import {
  getFieldControlClasses,
  isValidLatitude,
  isValidLongitude,
} from '../utils/rescueValidation';

const ANIMAL_MARKER_ICON = L.divIcon({
  className: 'pawrescue-animal-marker',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:32px;height:32px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:#1E4D3B;border:2.5px solid #FFFFFF;box-shadow:0 3px 8px rgba(0,0,0,0.28);"><span style="width:10px;height:10px;border-radius:9999px;background:#F8F5EE;transform:rotate(45deg);"></span></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32],
});

const GPS_MARKER_ICON = L.divIcon({
  className: 'pawrescue-gps-marker',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:9999px;background:#C98241;border:3px solid #FFFFFF;box-shadow:0 2px 6px rgba(0,0,0,0.3);"><span style="width:6px;height:6px;border-radius:9999px;background:#FFFFFF;"></span></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12],
});

function roundCoord(value) {
  return Math.round(value * 1000000) / 1000000;
}

function MapClickHandler({ onSelectCoordinates }) {
  useMapEvents({
    click(event) {
      const { lat, lng } = event.latlng;
      onSelectCoordinates(roundCoord(lat), roundCoord(lng));
    },
  });
  return null;
}

function MapViewportController({ viewRequest }) {
  const map = useMap();
  const containerRef = useRef(map.getContainer());

  useEffect(() => {
    const container = containerRef.current;
    map.invalidateSize();

    if (typeof ResizeObserver !== 'function' || !container) return undefined;

    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  useEffect(() => {
    if (!viewRequest) return;
    map.setView([viewRequest.latitude, viewRequest.longitude], viewRequest.zoom, {
      animate: true,
    });
  }, [map, viewRequest]);

  return null;
}

export default function RescueLocationMap({
  location,
  geolocation,
  errors,
  onSelectMapCoordinates,
  onClearMapLocation,
  onConfirmAnimalLocation,
  onCaptureGpsReference,
  onSwitchToManual,
}) {
  const [isMapActivated, setIsMapActivated] = useState(false);
  const [tileStatus, setTileStatus] = useState('idle'); // 'idle' | 'loading' | 'loaded' | 'error'
  const [coordInputLat, setCoordInputLat] = useState(() =>
    typeof location.latitude === 'number' ? String(location.latitude) : '',
  );
  const [coordInputLng, setCoordInputLng] = useState(() =>
    typeof location.longitude === 'number' ? String(location.longitude) : '',
  );
  const [coordInputError, setCoordInputError] = useState('');
  const [viewRequest, setViewRequest] = useState(null);

  const hasSelectedAnimalCoords =
    isValidLatitude(location.latitude) && isValidLongitude(location.longitude);

  const hasGpsReading = Boolean(
    location.gpsReading &&
      isValidLatitude(location.gpsReading.latitude) &&
      isValidLongitude(location.gpsReading.longitude),
  );

  const initialMapView = hasSelectedAnimalCoords
    ? {
        center: [location.latitude, location.longitude],
        zoom: DEFAULT_MAP_VIEWPORT.focusedZoom,
      }
    : hasGpsReading
      ? {
          center: [location.gpsReading.latitude, location.gpsReading.longitude],
          zoom: DEFAULT_MAP_VIEWPORT.focusedZoom,
        }
      : {
          center: [DEFAULT_MAP_VIEWPORT.latitude, DEFAULT_MAP_VIEWPORT.longitude],
          zoom: DEFAULT_MAP_VIEWPORT.zoom,
        };

  function handleEnableMap() {
    setTileStatus('loading');
    setIsMapActivated(true);
  }

  function handleMapSelection(lat, lng) {
    setCoordInputError('');
    setCoordInputLat(String(lat));
    setCoordInputLng(String(lng));
    onSelectMapCoordinates(lat, lng);
  }

  function handleApplyManualCoords() {
    const trimmedLat = coordInputLat.trim();
    const trimmedLng = coordInputLng.trim();

    if (!trimmedLat || !trimmedLng) {
      setCoordInputError('Enter both latitude and longitude values.');
      return;
    }

    const parsedLat = Number(trimmedLat);
    const parsedLng = Number(trimmedLng);

    if (!isValidLatitude(parsedLat) || !isValidLongitude(parsedLng)) {
      setCoordInputError(
        'Latitude must be between -90 and 90, and longitude must be between -180 and 180.',
      );
      return;
    }

    setCoordInputError('');
    const roundedLat = roundCoord(parsedLat);
    const roundedLng = roundCoord(parsedLng);
    setCoordInputLat(String(roundedLat));
    setCoordInputLng(String(roundedLng));
    onSelectMapCoordinates(roundedLat, roundedLng);
    if (isMapActivated) {
      setViewRequest({
        latitude: roundedLat,
        longitude: roundedLng,
        zoom: DEFAULT_MAP_VIEWPORT.focusedZoom,
        token: Date.now(),
      });
    }
  }

  function handleRecenterOnGps() {
    if (!hasGpsReading) return;
    setViewRequest({
      latitude: location.gpsReading.latitude,
      longitude: location.gpsReading.longitude,
      zoom: DEFAULT_MAP_VIEWPORT.focusedZoom,
      token: Date.now(),
    });
  }

  function handleUseGpsAsPin() {
    if (!hasGpsReading) return;
    const lat = roundCoord(location.gpsReading.latitude);
    const lng = roundCoord(location.gpsReading.longitude);
    setCoordInputError('');
    setCoordInputLat(String(lat));
    setCoordInputLng(String(lng));
    onSelectMapCoordinates(lat, lng);
    if (isMapActivated) {
      setViewRequest({
        latitude: lat,
        longitude: lng,
        zoom: DEFAULT_MAP_VIEWPORT.focusedZoom,
        token: Date.now(),
      });
    }
  }

  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-xl border border-sage/30 bg-sage-tint/45 p-4 text-xs leading-relaxed text-ink">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
          <div className="space-y-1">
            <p>
              <strong>Map Privacy &amp; Tile Notice:</strong> The interactive map uses third-party{' '}
              <strong>OpenStreetMap</strong> tile services. Enabling the map requests map tiles for
              the viewed geographic area, which shares the viewed map region and standard network
              request information with the tile provider.
            </p>
            <p className="text-muted">
              Reporter contact details, animal descriptions, rescue IDs, and photos are{' '}
              <strong>never</strong> sent to OpenStreetMap. Production deployments may require a
              dedicated tile provider or self-hosted tile server.
            </p>
          </div>
        </div>
      </div>

      {!isMapActivated ? (
        <div className="rounded-xl border-2 border-dashed border-sage/45 bg-cream/55 p-6 text-center">
          <span className="mx-auto inline-flex h-11 w-11 items-center justify-center rounded-xl bg-sage-tint text-pine">
            <Eye className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 text-base font-bold text-pine">
            Interactive Map Ready to Load
          </h3>
          <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-muted">
            External OpenStreetMap tiles are not loaded until you click below. Starting viewport:{' '}
            {DEFAULT_MAP_VIEWPORT.label} unless you have already captured GPS coordinates.
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleEnableMap}
              className="inline-flex items-center gap-2 rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-2"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Enable &amp; Load Interactive Map</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-medium text-pine">
                <span className="h-3 w-3 rounded-full border border-white bg-pine shadow-xs" />
                Animal Location Pin (click map or drag)
              </span>
              {hasGpsReading && (
                <span className="inline-flex items-center gap-1.5 font-medium text-amber-dark">
                  <span className="h-3 w-3 rounded-full border border-white bg-amber-dark shadow-xs" />
                  Your Captured GPS Position &amp; Accuracy Circle
                </span>
              )}
            </div>

            {tileStatus === 'loading' && (
              <span className="font-medium text-muted">Loading map tiles...</span>
            )}
          </div>

          {tileStatus === 'error' && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-dark/50 bg-amber/15 px-4 py-3 text-xs text-ink"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-dark" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  OpenStreetMap tiles could not be loaded right now.
                </p>
                <p className="mt-0.5 text-muted">
                  You can still enter coordinates directly below or{' '}
                  <button
                    type="button"
                    onClick={onSwitchToManual}
                    className="font-semibold text-pine underline hover:text-pine-dark"
                  >
                    enter the location manually
                  </button>
                  .
                </p>
              </div>
            </div>
          )}

          <div className="relative h-72 w-full overflow-hidden rounded-xl border border-sage/35 bg-sage-tint/30 sm:h-80 md:h-96">
            <MapContainer
              center={initialMapView.center}
              zoom={initialMapView.zoom}
              scrollWheelZoom={false}
              zoomControl={true}
              attributionControl={true}
              className="h-full w-full"
            >
              <TileLayer
                url={OSM_TILE_CONFIG.url}
                attribution={OSM_TILE_CONFIG.attribution}
                maxZoom={OSM_TILE_CONFIG.maxZoom}
                eventHandlers={{
                  loading: () => setTileStatus((prev) => (prev === 'error' ? prev : 'loading')),
                  load: () => setTileStatus('loaded'),
                  tileerror: () => setTileStatus('error'),
                }}
              />

              <MapClickHandler onSelectCoordinates={handleMapSelection} />
              <MapViewportController viewRequest={viewRequest} />

              {hasGpsReading && (
                <>
                  {typeof location.gpsReading.accuracyMeters === 'number' &&
                    location.gpsReading.accuracyMeters > 0 && (
                      <Circle
                        center={[location.gpsReading.latitude, location.gpsReading.longitude]}
                        radius={location.gpsReading.accuracyMeters}
                        pathOptions={{
                          color: '#C98241',
                          fillColor: '#E39D5C',
                          fillOpacity: 0.18,
                          weight: 1.5,
                        }}
                      />
                    )}
                  <Marker
                    position={[location.gpsReading.latitude, location.gpsReading.longitude]}
                    icon={GPS_MARKER_ICON}
                  >
                    <Popup>
                      <div className="text-xs">
                        <p className="font-bold">Reporter GPS Position</p>
                        <p>
                          {location.gpsReading.latitude.toFixed(6)},{' '}
                          {location.gpsReading.longitude.toFixed(6)}
                        </p>
                        {typeof location.gpsReading.accuracyMeters === 'number' && (
                          <p>Estimated GPS accuracy: ±{location.gpsReading.accuracyMeters} m</p>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                </>
              )}

              {hasSelectedAnimalCoords && (
                <Marker
                  position={[location.latitude, location.longitude]}
                  icon={ANIMAL_MARKER_ICON}
                  draggable={true}
                  keyboard={true}
                  eventHandlers={{
                    dragend(event) {
                      const pos = event.target.getLatLng();
                      handleMapSelection(roundCoord(pos.lat), roundCoord(pos.lng));
                    },
                  }}
                >
                  <Popup>
                    <div className="text-xs">
                      <p className="font-bold">Selected Animal Location</p>
                      <p>
                        {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
                      </p>
                      <p>Drag marker or click map to adjust.</p>
                    </div>
                  </Popup>
                </Marker>
              )}
            </MapContainer>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        {!hasGpsReading ? (
          <button
            type="button"
            onClick={() =>
              onCaptureGpsReference((captured) => {
                if (isMapActivated) {
                  setViewRequest({
                    latitude: captured.latitude,
                    longitude: captured.longitude,
                    zoom: DEFAULT_MAP_VIEWPORT.focusedZoom,
                    token: Date.now(),
                  });
                }
              })
            }
            disabled={geolocation.isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-sage/45 bg-white px-3.5 py-2 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Crosshair className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {geolocation.isLoading
                ? 'Capturing GPS Reference...'
                : 'Capture Browser GPS Reference'}
            </span>
          </button>
        ) : (
          <>
            {isMapActivated && (
              <button
                type="button"
                onClick={handleRecenterOnGps}
                className="inline-flex items-center gap-1.5 rounded-xl border border-sage/45 bg-white px-3.5 py-2 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber"
              >
                <LocateFixed className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Recenter Map on GPS</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleUseGpsAsPin}
              className="inline-flex items-center gap-1.5 rounded-xl border border-sage/45 bg-white px-3.5 py-2 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Place Animal Pin at GPS</span>
            </button>
          </>
        )}

        {hasSelectedAnimalCoords && (
          <button
            type="button"
            onClick={() => {
              setCoordInputError('');
              setCoordInputLat('');
              setCoordInputLng('');
              onClearMapLocation();
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2 text-xs font-semibold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear Selected Location</span>
          </button>
        )}
      </div>

      {geolocation.error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800">
          {geolocation.error}
        </p>
      )}

      <div className="rounded-xl border border-sage/25 bg-cream/45 p-4">
        <p className="text-xs font-semibold text-ink">
          Keyboard-Accessible Coordinate Entry (Alternative to Map Clicking/Dragging)
        </p>
        <p className="mt-0.5 text-xs text-muted">
          Enter decimal latitude (-90 to 90) and longitude (-180 to 180) directly, then click
          Apply Coordinates.
        </p>

        <div className="mt-3 grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="rescue-map-lat-input" className="mb-1 block text-xs font-semibold text-ink">
              Latitude
            </label>
            <input
              id="rescue-map-lat-input"
              type="number"
              step="any"
              min="-90"
              max="90"
              value={coordInputLat}
              onChange={(event) => {
                setCoordInputLat(event.target.value);
                setCoordInputError('');
              }}
              placeholder="e.g., 12.345600"
              className={getFieldControlClasses(Boolean(coordInputError))}
            />
          </div>

          <div>
            <label htmlFor="rescue-map-lng-input" className="mb-1 block text-xs font-semibold text-ink">
              Longitude
            </label>
            <input
              id="rescue-map-lng-input"
              type="number"
              step="any"
              min="-180"
              max="180"
              value={coordInputLng}
              onChange={(event) => {
                setCoordInputLng(event.target.value);
                setCoordInputError('');
              }}
              placeholder="e.g., 76.543200"
              className={getFieldControlClasses(Boolean(coordInputError))}
            />
          </div>

          <button
            type="button"
            onClick={handleApplyManualCoords}
            className="inline-flex h-[42px] items-center justify-center rounded-xl border border-pine bg-white px-4 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber"
          >
            Apply Coordinates
          </button>
        </div>

        {coordInputError && (
          <p role="alert" className="mt-2 text-xs font-medium text-red-700">
            {coordInputError}
          </p>
        )}
      </div>

      {errors.mapCoordinates && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {errors.mapCoordinates}
        </p>
      )}

      {hasSelectedAnimalCoords && (
        <div className="space-y-4 rounded-xl border border-sage/35 bg-cream/55 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1 text-xs font-semibold text-pine">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Animal Map Location Selected</span>
            </span>
            <span className="text-xs text-muted">
              No GPS accuracy estimate applies to map-adjusted coordinates
            </span>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-2">
            <div className="rounded-lg border border-sage/20 bg-white p-3">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Selected Animal Latitude
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-pine">
                {location.latitude.toFixed(6)}
              </dd>
            </div>
            <div className="rounded-lg border border-sage/20 bg-white p-3">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Selected Animal Longitude
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-pine">
                {location.longitude.toFixed(6)}
              </dd>
            </div>
          </dl>

          <div>
            <label
              htmlFor="rescue-map-location-confirmed"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-sage/30 bg-white p-3.5 text-xs leading-relaxed text-ink"
            >
              <input
                id="rescue-map-location-confirmed"
                type="checkbox"
                checked={location.animalLocationConfirmed}
                onChange={(event) => onConfirmAnimalLocation(event.target.checked)}
                aria-invalid={Boolean(errors.animalLocationConfirmed)}
                aria-describedby={
                  errors.animalLocationConfirmed ? 'rescue-map-location-error' : undefined
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-pine"
              />
              <span>
                <strong>Confirm animal location:</strong> I confirm that the selected map
                coordinates accurately represent where the animal was spotted.
              </span>
            </label>

            {errors.animalLocationConfirmed && (
              <p
                id="rescue-map-location-error"
                role="alert"
                className="mt-2 text-xs font-medium text-red-700"
              >
                {errors.animalLocationConfirmed}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
