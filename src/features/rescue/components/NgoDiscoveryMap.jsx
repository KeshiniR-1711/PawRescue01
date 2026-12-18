import 'leaflet/dist/leaflet.css';
import { useEffect, useRef, useState } from 'react';
import L from 'leaflet';
import { AlertTriangle, Eye, Map as MapIcon, ShieldCheck } from 'lucide-react';
import {
  Circle,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import { OSM_TILE_CONFIG } from '../data/rescueConstants';
import { formatApproximateDistanceKm } from '../utils/geoUtils';
import { getAvailabilityDisplayInfo } from '../utils/ngoDiscoveryUtils';
import { isValidLatitude, isValidLongitude } from '../utils/rescueValidation';

const ANIMAL_DISCOVERY_PIN = L.divIcon({
  className: 'pawrescue-discovery-animal-pin',
  html: `<div style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px 9999px 9999px 0;transform:rotate(-45deg);background:#1E4D3B;border:2.5px solid #FFFFFF;box-shadow:0 3px 8px rgba(0,0,0,0.3);"><span style="width:9px;height:9px;border-radius:9999px;background:#F8F5EE;transform:rotate(45deg);"></span></div>`,
  iconSize: [30, 30],
  iconAnchor: [15, 30],
  popupAnchor: [0, -30],
});

function createNgoMarkerIcon(isHighlighted) {
  const bg = isHighlighted ? '#C98241' : '#355E4B';
  const size = isHighlighted ? 30 : 24;
  const ring = isHighlighted ? '0 0 0 4px rgba(30,77,59,0.28), 0 3px 8px rgba(0,0,0,0.35)' : '0 2px 6px rgba(0,0,0,0.28)';

  return L.divIcon({
    className: isHighlighted
      ? 'pawrescue-ngo-marker pawrescue-ngo-marker-highlighted'
      : 'pawrescue-ngo-marker',
    html: `<div style="display:flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;border-radius:9999px;background:${bg};border:2.5px solid #FFFFFF;color:#FFFFFF;font-weight:700;font-size:11px;box-shadow:${ring};">N</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 2)],
  });
}

function getBoundsPointsKey(animalLat, animalLng, visibleNgos, searchRadiusKm) {
  const ngoKey = visibleNgos.map((n) => `${n.ngoId}:${n.latitude},${n.longitude}`).join('|');
  return `${animalLat},${animalLng};r=${searchRadiusKm};${ngoKey}`;
}

function DiscoveryMapController({
  animalLat,
  animalLng,
  visibleNgos,
  searchRadiusKm,
  viewMode,
}) {
  const map = useMap();
  const containerRef = useRef(map.getContainer());
  const boundsKey = getBoundsPointsKey(animalLat, animalLng, visibleNgos, searchRadiusKm);

  useEffect(() => {
    const container = containerRef.current;
    map.invalidateSize();

    if (typeof ResizeObserver !== 'function' || !container) return undefined;
    const observer = new ResizeObserver(() => {
      map.invalidateSize();
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map, viewMode]);

  useEffect(() => {
    map.invalidateSize();
    const points = [[animalLat, animalLng]];
    for (const ngo of visibleNgos) {
      if (isValidLatitude(ngo.latitude) && isValidLongitude(ngo.longitude)) {
        points.push([ngo.latitude, ngo.longitude]);
      }
    }

    if (points.length <= 1) {
      map.setView([animalLat, animalLng], 12, { animate: false });
      return;
    }

    const bounds = L.latLngBounds(points);
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14, animate: false });
    }
    // boundsKey deterministically tracks coordinates + NGO list changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, boundsKey]);

  return null;
}

export default function NgoDiscoveryMap({
  animalLocation,
  visibleNgos,
  searchRadiusKm,
  highlightedNgoId,
  viewMode,
  isMapEnabled,
  onEnableMap,
  onSelectHighlight,
  onSwitchToList,
}) {
  const [tileStatus, setTileStatus] = useState('idle');

  const animalLat = animalLocation?.latitude;
  const animalLng = animalLocation?.longitude;
  const hasValidAnimalCoords = isValidLatitude(animalLat) && isValidLongitude(animalLng);

  if (!hasValidAnimalCoords) {
    return null;
  }

  return (
    <div className="space-y-3">
      <div className="rounded-xl border border-sage/30 bg-sage-tint/45 p-3.5 text-xs leading-relaxed text-ink">
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
          <p>
            <strong>NGO Map Privacy Notice:</strong> Enabling this map loads third-party{' '}
            <strong>OpenStreetMap</strong> tiles, which may share the viewed geographic area and
            network information with the tile provider. Reporter contacts, descriptions, photos,
            and original reporter GPS readings are never sent.
          </p>
        </div>
      </div>

      {!isMapEnabled ? (
        <div className="rounded-xl border-2 border-dashed border-sage/45 bg-cream/55 p-6 text-center">
          <span className="mx-auto inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sage-tint text-pine">
            <Eye className="h-5 w-5" aria-hidden="true" />
          </span>
          <h3 className="mt-3 text-sm font-bold text-pine">NGO Discovery Map Ready</h3>
          <p className="mx-auto mt-1 max-w-md text-xs text-muted">
            Map tiles are not loaded automatically. Click below to display the confirmed animal
            marker, search radius, and {visibleNgos.length} matching simulated NGO
            {visibleNgos.length === 1 ? '' : 's'} on the map.
          </p>
          <button
            type="button"
            onClick={() => {
              setTileStatus('loading');
              onEnableMap();
            }}
            className="mt-4 inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <MapIcon className="h-4 w-4" aria-hidden="true" />
            <span>Enable NGO Map</span>
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 font-medium text-pine">
                <span className="h-3 w-3 rounded-full border border-white bg-pine shadow-xs" />
                Confirmed Animal
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                <span className="h-3 w-3 rounded-full border border-white bg-[#355E4B] shadow-xs" />
                Matching NGO
              </span>
              <span className="inline-flex items-center gap-1.5 font-medium text-amber-dark">
                <span className="h-3 w-3 rounded-full border border-white bg-amber-dark shadow-xs" />
                Highlighted NGO
              </span>
              <span className="inline-flex items-center gap-1.5 text-muted">
                <span className="h-3 w-3 rounded-full border border-sage bg-sage-tint" />
                {searchRadiusKm} km radius
              </span>
            </div>

            {tileStatus === 'loading' && (
              <span className="font-medium text-muted">Loading map tiles...</span>
            )}
          </div>

          {tileStatus === 'error' && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-amber-dark/45 bg-amber/15 px-4 py-3 text-xs text-ink"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-dark" aria-hidden="true" />
              <div>
                <p className="font-semibold">OpenStreetMap tiles failed to load.</p>
                <p className="mt-0.5 text-muted">
                  All matching simulated NGOs remain accessible in the list view.{' '}
                  {onSwitchToList && (
                    <button
                      type="button"
                      onClick={onSwitchToList}
                      className="font-semibold text-pine underline hover:text-pine-dark"
                    >
                      Switch to List view
                    </button>
                  )}
                </p>
              </div>
            </div>
          )}

          <div className="relative h-72 w-full overflow-hidden rounded-xl border border-sage/35 bg-sage-tint/30 sm:h-80 md:h-96">
            <MapContainer
              center={[animalLat, animalLng]}
              zoom={12}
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

              <DiscoveryMapController
                animalLat={animalLat}
                animalLng={animalLng}
                visibleNgos={visibleNgos}
                searchRadiusKm={searchRadiusKm}
                viewMode={viewMode}
              />

              <Circle
                center={[animalLat, animalLng]}
                radius={searchRadiusKm * 1000}
                pathOptions={{
                  color: '#6E9478',
                  fillColor: '#789B78',
                  fillOpacity: 0.1,
                  weight: 1.5,
                  dashArray: '4 4',
                }}
              />

              <Marker position={[animalLat, animalLng]} icon={ANIMAL_DISCOVERY_PIN}>
                <Popup>
                  <div className="text-xs">
                    <p className="font-bold text-pine">Confirmed Animal Location</p>
                    <p>
                      {animalLat.toFixed(6)}, {animalLng.toFixed(6)}
                    </p>
                  </div>
                </Popup>
              </Marker>

              {visibleNgos.map((ngo) => {
                if (!isValidLatitude(ngo.latitude) || !isValidLongitude(ngo.longitude)) {
                  return null;
                }

                const isHighlighted = ngo.ngoId === highlightedNgoId;
                const availability = getAvailabilityDisplayInfo(ngo.availabilityStatus);

                return (
                  <Marker
                    key={ngo.ngoId}
                    position={[ngo.latitude, ngo.longitude]}
                    icon={createNgoMarkerIcon(isHighlighted)}
                    zIndexOffset={isHighlighted ? 500 : 0}
                    eventHandlers={{
                      click: () => onSelectHighlight(isHighlighted ? null : ngo.ngoId),
                    }}
                  >
                    <Popup>
                      <div className="space-y-1 text-xs">
                        <p className="font-bold text-pine">{ngo.name}</p>
                        <p className="text-muted">
                          {ngo.locality}, {ngo.city}
                        </p>
                        <p className="font-mono font-semibold text-ink">
                          ~{formatApproximateDistanceKm(ngo.distanceKm, 1)} (straight-line)
                        </p>
                        <p>{availability.label}</p>
                        {ngo.emergencySupport && (
                          <p className="font-semibold text-amber-dark">Emergency-capable</p>
                        )}
                        <button
                          type="button"
                          onClick={() => onSelectHighlight(isHighlighted ? null : ngo.ngoId)}
                          className="mt-1 rounded-lg border border-pine px-2.5 py-1 text-[11px] font-semibold text-pine hover:bg-sage-tint"
                        >
                          {isHighlighted ? 'Clear Highlight' : 'Highlight Card'}
                        </button>
                      </div>
                    </Popup>
                  </Marker>
                );
              })}
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
}
