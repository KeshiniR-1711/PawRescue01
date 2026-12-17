import { MapPin } from 'lucide-react';
import { TEXT_LIMITS } from '../data/rescueConstants';
import { getFieldControlClasses } from '../utils/rescueValidation';
import FormField from './FormField';

export default function ManualLocationSection({ location, errors, onLocationChange }) {
  return (
    <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
      <legend className="px-2 text-lg font-bold text-pine">
        Section D · Basic Location Details
      </legend>

      <div className="mt-1 flex items-start gap-2 rounded-xl bg-sage-tint/60 px-3.5 py-2.5 text-xs text-pine">
        <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
        <span>
          Manual text entry is used for Milestone 1. GPS capture and interactive maps will be
          introduced in a future milestone.
        </span>
      </div>

      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        <FormField id="rescue-locality" label="Area or Locality" required error={errors.locality}>
          <input
            id="rescue-locality"
            type="text"
            name="locality"
            maxLength={TEXT_LIMITS.locationFieldMax}
            value={location.locality}
            onChange={(event) => onLocationChange('locality', event.target.value)}
            placeholder="e.g., Green Park East"
            aria-invalid={Boolean(errors.locality)}
            aria-describedby={errors.locality ? 'rescue-locality-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.locality))}
          />
        </FormField>

        <FormField id="rescue-city" label="City" required error={errors.city}>
          <input
            id="rescue-city"
            type="text"
            name="city"
            maxLength={TEXT_LIMITS.locationFieldMax}
            value={location.city}
            onChange={(event) => onLocationChange('city', event.target.value)}
            placeholder="e.g., Chennai"
            aria-invalid={Boolean(errors.city)}
            aria-describedby={errors.city ? 'rescue-city-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.city))}
          />
        </FormField>

        <FormField id="rescue-address" label="Street or Address" required error={errors.address}>
          <input
            id="rescue-address"
            type="text"
            name="address"
            maxLength={TEXT_LIMITS.locationFieldMax}
            value={location.address}
            onChange={(event) => onLocationChange('address', event.target.value)}
            placeholder="e.g., 14 Maple Avenue, near Gate 2"
            aria-invalid={Boolean(errors.address)}
            aria-describedby={errors.address ? 'rescue-address-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.address))}
          />
        </FormField>

        <FormField id="rescue-landmark" label="Nearby Landmark" error={errors.landmark}>
          <input
            id="rescue-landmark"
            type="text"
            name="landmark"
            maxLength={TEXT_LIMITS.locationFieldMax}
            value={location.landmark}
            onChange={(event) => onLocationChange('landmark', event.target.value)}
            placeholder="e.g., Opposite Community Library"
            className={getFieldControlClasses(Boolean(errors.landmark))}
          />
        </FormField>
      </div>
    </fieldset>
  );
}
