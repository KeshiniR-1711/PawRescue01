import { CheckCircle2, Info, PlusCircle, RotateCcw } from 'lucide-react';
import { formatShortDate } from '../../../utils/formatters';
import { LOCATION_MODES } from '../data/rescueConstants';

function formatSubmissionDateTime(isoString) {
  if (!isoString) return '';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const formattedDate = formatShortDate(date);
  const formattedTime = new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);

  return `${formattedDate} at ${formattedTime}`;
}

function buildManualLocationSummary(location) {
  if (!location) return 'Not provided';
  const parts = [location.address, location.locality, location.city].filter(Boolean);
  const summary = parts.join(', ');
  if (location.landmark) {
    return summary ? `${summary} (Landmark: ${location.landmark})` : location.landmark;
  }
  return summary || 'Not provided';
}

export default function RescueConfirmation({
  submission,
  onReturnToRescue,
  onSubmitAnother,
}) {
  if (!submission) return null;

  const location = submission.location || {};
  const isGpsLocation = location.mode === LOCATION_MODES.GPS;
  const isMapLocation = location.mode === LOCATION_MODES.MAP;
  const hasManualNotes = Boolean(
    location.address || location.locality || location.city || location.landmark,
  );
  const locationMethodLabel = isGpsLocation
    ? 'GPS-assisted location'
    : isMapLocation
      ? 'Map-selected location'
      : 'Manual location';

  return (
    <div className="mx-auto max-w-2xl rounded-2xl border border-sage/30 bg-white p-6 shadow-sm sm:p-10">
      <div className="flex items-center gap-3">
        <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-tint text-pine">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </span>
        <div>
          <span className="inline-flex items-center rounded-full bg-sage-tint px-3 py-0.5 text-xs font-semibold text-pine">
            Initial Status: Reported
          </span>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-pine sm:text-3xl">
            Demo Rescue Request Submitted
          </h1>
        </div>
      </div>

      <div
        role="status"
        className="mt-6 flex items-start gap-3 rounded-xl border border-amber/50 bg-amber/15 px-4 py-3.5 text-sm text-ink"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-pine" aria-hidden="true" />
        <p className="leading-relaxed">
          <strong>Demonstration notice:</strong> No real NGO, shelter, or emergency service has
          been notified, and no rescue team has been assigned or dispatched.
        </p>
      </div>

      <dl className="mt-6 grid gap-4 rounded-xl border border-sage/20 bg-cream/60 p-5 text-sm sm:grid-cols-2">
        <div className="sm:col-span-2">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
            Rescue Reference ID
          </dt>
          <dd className="mt-1 break-all font-mono text-sm font-bold text-pine">
            {submission.rescueId}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
            Animal Species
          </dt>
          <dd className="mt-1 font-semibold text-ink">{submission.species}</dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
            Selected Urgency
          </dt>
          <dd className="mt-1 font-semibold text-ink">{submission.urgency}</dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
            Submission Date &amp; Time
          </dt>
          <dd className="mt-1 font-semibold text-ink">
            {formatSubmissionDateTime(submission.createdAt)}
          </dd>
        </div>

        <div>
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
            Initial Status
          </dt>
          <dd className="mt-1 font-semibold text-pine">Reported</dd>
        </div>

        <div className="sm:col-span-2 border-t border-sage/15 pt-3">
          <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
            Location Reporting Method
          </dt>
          <dd className="mt-1 font-semibold text-ink">{locationMethodLabel}</dd>
        </div>

        {isGpsLocation ? (
          <>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                Submitted Coordinates
              </dt>
              <dd className="mt-1 font-mono text-xs font-bold text-pine">
                {typeof location.latitude === 'number' && typeof location.longitude === 'number'
                  ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
                  : 'Not available'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                Estimated Accuracy
              </dt>
              <dd className="mt-1 font-mono text-xs font-bold text-ink">
                {typeof location.accuracyMeters === 'number'
                  ? `±${location.accuracyMeters} m`
                  : 'Unavailable'}
              </dd>
            </div>
            {hasManualNotes && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Additional Address Notes
                </dt>
                <dd className="mt-1 text-ink">{buildManualLocationSummary(location)}</dd>
              </div>
            )}
          </>
        ) : isMapLocation ? (
          <>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                Selected Animal Coordinates
              </dt>
              <dd className="mt-1 font-mono text-xs font-bold text-pine">
                {typeof location.latitude === 'number' && typeof location.longitude === 'number'
                  ? `${location.latitude.toFixed(6)}, ${location.longitude.toFixed(6)}`
                  : 'Not available'}
              </dd>
            </div>
            {hasManualNotes && (
              <div className="sm:col-span-2">
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Additional Address Notes
                </dt>
                <dd className="mt-1 text-ink">{buildManualLocationSummary(location)}</dd>
              </div>
            )}
          </>
        ) : (
          <div className="sm:col-span-2">
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">
              Location Summary
            </dt>
            <dd className="mt-1 font-medium text-ink">
              {buildManualLocationSummary(location)}
            </dd>
          </div>
        )}
      </dl>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onReturnToRescue}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-sage/40 bg-white px-5 py-3 text-sm font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Return to Rescue Page</span>
        </button>

        <button
          type="button"
          onClick={onSubmitAnother}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-pine px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber"
        >
          <PlusCircle className="h-4 w-4" aria-hidden="true" />
          <span>Submit Another Report</span>
        </button>
      </div>
    </div>
  );
}
