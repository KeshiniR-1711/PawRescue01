import { Crosshair, MapPin } from 'lucide-react';
import { cn } from '../../../utils/cn';
import { LOCATION_MODES, TEXT_LIMITS } from '../data/rescueConstants';
import { getFieldControlClasses } from '../utils/rescueValidation';
import FormField from './FormField';
import GpsLocationSection from './GpsLocationSection';

export default function ManualLocationSection({
  location,
  geolocation,
  errors,
  onModeChange,
  onLocationChange,
  onCaptureGps,
  onClearGps,
  onConfirmAnimalLocation,
}) {
  const isGpsMode = location.mode === LOCATION_MODES.GPS;

  return (
    <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
      <legend className="px-2 text-lg font-bold text-pine">
        Section D · Animal Location
      </legend>
      <p className="mt-1 text-sm text-muted">
        Choose how to report where the animal was spotted. You can switch between GPS capture and
        manual entry at any time.
      </p>

      <div
        role="group"
        aria-label="Location reporting method"
        className="mt-4 grid gap-3 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => onModeChange(LOCATION_MODES.GPS)}
          aria-pressed={isGpsMode}
          className={cn(
            'flex items-center gap-3 rounded-xl border p-4 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-amber',
            isGpsMode
              ? 'border-pine bg-sage-tint/80 ring-2 ring-pine'
              : 'border-sage/35 bg-cream/40 hover:border-sage hover:bg-sage-tint/30',
          )}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-pine shadow-xs">
            <Crosshair className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-pine">Use Current GPS Location</p>
            <p className="text-xs text-muted">Capture coordinates with your browser</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onModeChange(LOCATION_MODES.MANUAL)}
          aria-pressed={!isGpsMode}
          className={cn(
            'flex items-center gap-3 rounded-xl border p-4 text-left transition-colors focus:outline-none focus:ring-2 focus:ring-amber',
            !isGpsMode
              ? 'border-pine bg-sage-tint/80 ring-2 ring-pine'
              : 'border-sage/35 bg-cream/40 hover:border-sage hover:bg-sage-tint/30',
          )}
        >
          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-pine shadow-xs">
            <MapPin className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold text-pine">Enter Location Manually</p>
            <p className="text-xs text-muted">Type locality, street, landmark, and city</p>
          </div>
        </button>
      </div>

      {isGpsMode && (
        <GpsLocationSection
          location={location}
          geolocation={geolocation}
          errors={errors}
          onCaptureClick={onCaptureGps}
          onClearLocation={onClearGps}
          onConfirmAnimalLocation={onConfirmAnimalLocation}
          onSwitchToManual={() => onModeChange(LOCATION_MODES.MANUAL)}
        />
      )}

      <div className="mt-6 border-t border-sage/15 pt-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted">
          {isGpsMode
            ? 'Additional Address & Landmark Details (Optional in GPS mode)'
            : 'Manual Address Details'}
        </p>

        <div className="mt-4 grid gap-5 sm:grid-cols-2">
          <FormField
            id="rescue-locality"
            label="Area or Locality"
            required={!isGpsMode}
            error={errors.locality}
          >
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

          <FormField
            id="rescue-city"
            label="City"
            required={!isGpsMode}
            error={errors.city}
          >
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

          <FormField
            id="rescue-address"
            label="Street or Address"
            required={!isGpsMode}
            error={errors.address}
          >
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
      </div>
    </fieldset>
  );
}
