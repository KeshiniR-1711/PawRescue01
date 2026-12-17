import { AlertTriangle, Clock, Info, ShieldAlert } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { URGENCY_OPTIONS } from '../data/rescueConstants';

const URGENCY_VISUALS = {
  Low: {
    icon: Info,
    selectedCard: 'border-pine bg-sage-tint/80 ring-2 ring-pine',
    badgeClass: 'bg-sage-tint text-pine border border-sage/40',
  },
  Medium: {
    icon: Clock,
    selectedCard: 'border-amber-dark bg-amber/15 ring-2 ring-amber-dark',
    badgeClass: 'bg-amber/20 text-ink border border-amber-dark/40',
  },
  High: {
    icon: AlertTriangle,
    selectedCard: 'border-orange-700 bg-orange-50 ring-2 ring-orange-700',
    badgeClass: 'bg-orange-100 text-orange-900 border border-orange-300',
  },
  Critical: {
    icon: ShieldAlert,
    selectedCard: 'border-red-700 bg-red-50 ring-2 ring-red-700',
    badgeClass: 'bg-red-100 text-red-900 border border-red-300',
  },
};

export default function UrgencySelector({ value, error, onChange }) {
  return (
    <fieldset
      className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8"
      aria-describedby={error ? 'rescue-urgency-error' : 'rescue-urgency-note'}
    >
      <legend className="px-2 text-lg font-bold text-pine">
        Section B · Urgency Level <span className="text-red-700">*</span>
      </legend>
      <p className="mt-1 text-sm text-muted">
        Choose the option that best matches the immediate situation.
      </p>

      <div
        role="radiogroup"
        aria-label="Animal urgency level"
        className="mt-5 grid gap-3 sm:grid-cols-2"
      >
        {URGENCY_OPTIONS.map((option) => {
          const isSelected = value === option.value;
          const visual = URGENCY_VISUALS[option.value];
          const UrgencyIcon = visual.icon;
          const inputId = `urgency-${option.value.toLowerCase()}`;

          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={cn(
                'flex cursor-pointer flex-col gap-2 rounded-xl border p-4 transition-all',
                'focus-within:ring-2 focus-within:ring-amber focus-within:ring-offset-1',
                isSelected
                  ? visual.selectedCard
                  : 'border-sage/30 bg-cream/40 hover:border-sage hover:bg-sage-tint/30',
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <input
                    id={inputId}
                    type="radio"
                    name="urgency"
                    value={option.value}
                    checked={isSelected}
                    onChange={() => onChange('urgency', option.value)}
                    className="h-4 w-4 accent-pine"
                  />
                  <span className="text-sm font-bold text-ink">{option.value}</span>
                </div>

                <span
                  className={cn(
                    'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold',
                    visual.badgeClass,
                  )}
                >
                  <UrgencyIcon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{option.badge}</span>
                </span>
              </div>

              <p className="pl-6 text-xs leading-relaxed text-muted">{option.description}</p>
            </label>
          );
        })}
      </div>

      {error && (
        <p id="rescue-urgency-error" role="alert" className="mt-3 text-xs font-medium text-red-700">
          {error}
        </p>
      )}

      <p
        id="rescue-urgency-note"
        className="mt-4 rounded-xl border border-sage/25 bg-cream/70 px-4 py-2.5 text-xs text-muted"
      >
        Note: Urgency selection reflects initial reporter observations for triage prioritization
        only and is <strong>not</strong> a professional veterinary assessment.
      </p>
    </fieldset>
  );
}
