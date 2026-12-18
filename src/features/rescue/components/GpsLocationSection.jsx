import {
  AlertTriangle,
  CheckCircle2,
  Crosshair,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { formatShortDate } from '../../../utils/formatters';
import { GPS_POOR_ACCURACY_THRESHOLD_METERS } from '../data/rescueConstants';

function formatCaptureTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const formattedDate = formatShortDate(date);
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
  }).format(date);

  return `${formattedDate} at ${formattedTime}`;
}

export default function GpsLocationSection({
  location,
  geolocation,
  errors,
  onCaptureClick,
  onClearLocation,
  onConfirmAnimalLocation,
  onSwitchToManual,
}) {
  const { isLoading, error: geoError } = geolocation;
  const hasCoordinates =
    typeof location.latitude === 'number' &&
    Number.isFinite(location.latitude) &&
    typeof location.longitude === 'number' &&
    Number.isFinite(location.longitude);

  const isPoorAccuracy =
    typeof location.accuracyMeters === 'number' &&
    location.accuracyMeters > GPS_POOR_ACCURACY_THRESHOLD_METERS;

  return (
    <div className="mt-5 space-y-4">
      <div className="rounded-xl border border-sage/30 bg-sage-tint/45 p-4 text-xs leading-relaxed text-ink">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
          <div className="space-y-1">
            <p>
              <strong>Why location access is requested:</strong> Clicking{' '}
              <em>Capture Current GPS Location</em> asks your browser once for your current
              coordinates so responders have a starting point.
            </p>
            <p className="text-muted">
              Requires a secure context (HTTPS or localhost). PawRescue does not track you
              continuously, does not send coordinates to external servers, and clears data on page
              reload.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-amber-dark/35 bg-amber/10 px-4 py-3 text-xs leading-relaxed text-ink">
        <p>
          <strong>Important:</strong> Your device&apos;s current GPS location may differ from the
          animal&apos;s actual location (for example, if you moved to safety before reporting).
          Only confirm below if these coordinates match where the animal needs help.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onCaptureClick}
          disabled={isLoading}
          className="inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Capturing GPS Location...</span>
            </>
          ) : hasCoordinates || geoError ? (
            <>
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry GPS Location</span>
            </>
          ) : (
            <>
              <Crosshair className="h-4 w-4" aria-hidden="true" />
              <span>Capture Current GPS Location</span>
            </>
          )}
        </button>

        {hasCoordinates && (
          <button
            type="button"
            onClick={onClearLocation}
            disabled={isLoading}
            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-sm font-semibold text-red-700 transition-colors hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-amber disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            <span>Clear Location</span>
          </button>
        )}
      </div>

      {geoError && (
        <div
          role="alert"
          className="rounded-xl border border-red-300 bg-red-50 p-4 text-xs leading-relaxed text-red-900"
        >
          <p className="font-semibold">{geoError}</p>
          <div className="mt-2.5 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onCaptureClick}
              disabled={isLoading}
              className="font-semibold text-pine underline hover:text-pine-dark"
            >
              Try again
            </button>
            <button
              type="button"
              onClick={onSwitchToManual}
              className="font-semibold text-pine underline hover:text-pine-dark"
            >
              Enter location manually instead
            </button>
          </div>
        </div>
      )}

      {errors.gpsCoordinates && !geoError && (
        <p role="alert" className="text-xs font-medium text-red-700">
          {errors.gpsCoordinates}
        </p>
      )}

      {hasCoordinates && (
        <div className="space-y-4 rounded-xl border border-sage/35 bg-cream/55 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-tint px-3 py-1 text-xs font-semibold text-pine">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Status: {isPoorAccuracy ? 'Captured (Low Accuracy Estimate)' : 'GPS Captured'}
              </span>
            </span>
            <span className="text-xs text-muted">
              Captured: {formatCaptureTime(location.capturedAt)}
            </span>
          </div>

          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            <div className="rounded-lg bg-white p-3 border border-sage/20">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Latitude</dt>
              <dd className="mt-1 font-mono text-sm font-bold text-pine">
                {location.latitude.toFixed(6)}
              </dd>
            </div>
            <div className="rounded-lg bg-white p-3 border border-sage/20">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">Longitude</dt>
              <dd className="mt-1 font-mono text-sm font-bold text-pine">
                {location.longitude.toFixed(6)}
              </dd>
            </div>
            <div className="rounded-lg bg-white p-3 border border-sage/20">
              <dt className="text-xs font-medium uppercase tracking-wide text-muted">
                Estimated Accuracy
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-ink">
                {location.accuracyMeters !== null ? `±${location.accuracyMeters} m` : 'Unavailable'}
              </dd>
            </div>
          </dl>

          <p className="text-xs text-muted">
            Reported accuracy is a browser/device estimate only and has not been independently
            verified on a map.
          </p>

          {isPoorAccuracy && (
            <div
              role="status"
              className="flex items-start gap-2.5 rounded-xl border border-amber-dark/45 bg-amber/15 px-4 py-3 text-xs text-ink"
            >
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-dark" aria-hidden="true" />
              <div>
                <p className="font-semibold">
                  Low GPS accuracy estimate (&gt; {GPS_POOR_ACCURACY_THRESHOLD_METERS} m).
                </p>
                <p className="mt-0.5 text-muted">
                  You can retry in an open area, add street/landmark details below, or switch to
                  manual location entry.
                </p>
              </div>
            </div>
          )}

          <div>
            <label
              htmlFor="rescue-animal-location-confirmed"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-sage/30 bg-white p-3.5 text-xs leading-relaxed text-ink"
            >
              <input
                id="rescue-animal-location-confirmed"
                type="checkbox"
                checked={location.animalLocationConfirmed}
                onChange={(event) => onConfirmAnimalLocation(event.target.checked)}
                aria-invalid={Boolean(errors.animalLocationConfirmed)}
                aria-describedby={
                  errors.animalLocationConfirmed ? 'rescue-animal-location-error' : undefined
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-pine"
              />
              <span>
                <strong>Confirm animal location:</strong> I confirm that these captured GPS
                coordinates accurately represent where the animal needs assistance.
              </span>
            </label>

            {errors.animalLocationConfirmed && (
              <p
                id="rescue-animal-location-error"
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
