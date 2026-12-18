import { CheckCircle2, Clock, HelpCircle, MapPin, ShieldAlert } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { NGO_AVAILABILITY_STATUSES } from '../data/rescueConstants';
import { formatApproximateDistanceKm } from '../utils/geoUtils';
import { getAvailabilityDisplayInfo } from '../utils/ngoDiscoveryUtils';

const RESCUE_TYPE_LABELS = {
  injury_trauma: 'Injury & trauma care',
  medical_care: 'Medical treatment',
  abandoned_care: 'Abandoned animal care',
  trap_extraction: 'Trapped animal extraction',
  distress_behavioral: 'Distress & calming support',
  general_rescue: 'General rescue response',
};

function AvailabilityStatusIcon({ status }) {
  if (status === NGO_AVAILABILITY_STATUSES.AVAILABLE) {
    return <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  if (status === NGO_AVAILABILITY_STATUSES.LIMITED) {
    return <Clock className="h-3.5 w-3.5" aria-hidden="true" />;
  }
  return <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />;
}

export default function NgoResultCard({ ngo, isHighlighted, onToggleHighlight }) {
  const availability = getAvailabilityDisplayInfo(ngo.availabilityStatus);
  const distanceLabel = formatApproximateDistanceKm(ngo.distanceKm, 1);
  const rescueTypeLabel =
    RESCUE_TYPE_LABELS[ngo.matchedCapabilities?.requiredRescueType] || 'Rescue support';

  return (
    <article
      className={cn(
        'rounded-2xl border bg-white p-5 shadow-xs transition-all',
        isHighlighted
          ? 'border-pine ring-2 ring-pine bg-sage-tint/25'
          : 'border-sage/30 hover:border-sage',
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-cream px-2.5 py-0.5 text-[11px] font-semibold text-muted">
              Simulated NGO · Demo Data
            </span>
            {ngo.emergencySupport && (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-dark/40 bg-amber/20 px-2.5 py-0.5 text-[11px] font-semibold text-ink">
                <ShieldAlert className="h-3 w-3 text-amber-dark" aria-hidden="true" />
                <span>Emergency-capable</span>
              </span>
            )}
          </div>

          <h3 className="mt-2 text-base font-bold text-pine">{ngo.name}</h3>
          <p className="mt-0.5 flex items-center gap-1 text-xs font-medium text-muted">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
            <span>
              {ngo.locality}, {ngo.city}
            </span>
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="font-mono text-sm font-bold text-pine">~{distanceLabel}</p>
          <p className="text-[11px] text-muted">straight-line approx.</p>
        </div>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-muted">{ngo.description}</p>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold',
            availability.badgeClass,
          )}
        >
          <AvailabilityStatusIcon status={ngo.availabilityStatus} />
          <span>{availability.label}</span>
        </span>

        <span className="rounded-full border border-sage/30 bg-cream/70 px-2.5 py-0.5 text-xs font-medium text-ink">
          Capability: {rescueTypeLabel}
        </span>

        <span className="rounded-full border border-sage/25 bg-white px-2.5 py-0.5 text-xs text-muted">
          Service area: up to {ngo.serviceRadiusKm} km
        </span>
      </div>

      <p className="mt-2.5 text-[11px] text-muted">
        <strong className="text-ink">Supported species:</strong>{' '}
        {Array.isArray(ngo.supportedSpecies) ? ngo.supportedSpecies.join(', ') : ''}
      </p>

      {ngo.availabilityIsUncertain && (
        <p className="mt-1.5 text-[11px] font-medium text-slate-700">
          Note: Availability is currently unknown in this simulation and is not confirmed.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-sage/15 pt-3">
        <span className="text-[11px] text-muted">
          Presentation preview only — does not assign or notify NGO
        </span>
        <button
          type="button"
          onClick={() => onToggleHighlight(isHighlighted ? null : ngo.ngoId)}
          aria-pressed={isHighlighted}
          className={cn(
            'inline-flex items-center rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-amber',
            isHighlighted
              ? 'bg-pine text-white hover:bg-pine-dark'
              : 'border border-sage/45 bg-white text-pine hover:bg-sage-tint',
          )}
        >
          {isHighlighted ? 'Highlighted on Map' : 'Highlight on Map'}
        </button>
      </div>
    </article>
  );
}
