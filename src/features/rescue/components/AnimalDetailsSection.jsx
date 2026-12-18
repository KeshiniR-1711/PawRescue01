import {
  CONDITION_OPTIONS,
  SPECIES_OPTIONS,
  TEXT_LIMITS,
} from '../data/rescueConstants';
import { getFieldControlClasses } from '../utils/rescueValidation';
import FormField from './FormField';

export default function AnimalDetailsSection({
  species,
  condition,
  injuryDescription,
  additionalObservations,
  errors,
  onFieldChange,
}) {
  const descriptionLength = injuryDescription.length;
  const observationsLength = additionalObservations.length;

  return (
    <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
      <legend className="px-2 text-lg font-bold text-pine">
        Section A · Animal Information
      </legend>
      <p className="mt-1 text-sm text-muted">
        Provide clear details about the animal and what you observed from a safe distance.
      </p>

      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <FormField id="rescue-species" label="Animal Species" required error={errors.species}>
          <select
            id="rescue-species"
            name="species"
            value={species}
            onChange={(event) => onFieldChange('species', event.target.value)}
            aria-invalid={Boolean(errors.species)}
            aria-describedby={errors.species ? 'rescue-species-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.species))}
          >
            <option value="">Select species</option>
            {SPECIES_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>

        <FormField id="rescue-condition" label="Animal Condition" required error={errors.condition}>
          <select
            id="rescue-condition"
            name="condition"
            value={condition}
            onChange={(event) => onFieldChange('condition', event.target.value)}
            aria-invalid={Boolean(errors.condition)}
            aria-describedby={errors.condition ? 'rescue-condition-error' : undefined}
            className={getFieldControlClasses(Boolean(errors.condition))}
          >
            <option value="">Select condition</option>
            {CONDITION_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </FormField>
      </div>

      <div className="mt-5 space-y-5">
        <FormField
          id="rescue-injury-description"
          label="Injury or Condition Description"
          required
          error={errors.injuryDescription}
        >
          <textarea
            id="rescue-injury-description"
            name="injuryDescription"
            rows={4}
            maxLength={TEXT_LIMITS.injuryDescriptionMax}
            value={injuryDescription}
            onChange={(event) => onFieldChange('injuryDescription', event.target.value)}
            placeholder="Describe visible injuries, mobility, posture, bleeding, or immediate hazards around the animal..."
            aria-invalid={Boolean(errors.injuryDescription)}
            aria-describedby="rescue-injury-description-counter rescue-injury-description-error"
            className={getFieldControlClasses(Boolean(errors.injuryDescription))}
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
            <span>Minimum {TEXT_LIMITS.injuryDescriptionMin} characters required.</span>
            <span id="rescue-injury-description-counter" className="font-medium tabular-nums">
              {descriptionLength} / {TEXT_LIMITS.injuryDescriptionMax}
            </span>
          </div>
        </FormField>

        <FormField
          id="rescue-observations"
          label="Additional Observations"
          error={errors.additionalObservations}
        >
          <textarea
            id="rescue-observations"
            name="additionalObservations"
            rows={3}
            maxLength={TEXT_LIMITS.additionalObservationsMax}
            value={additionalObservations}
            onChange={(event) => onFieldChange('additionalObservations', event.target.value)}
            placeholder="Optional notes: collar/tag presence, approximate size, temperament, or whether the animal is moving."
            aria-invalid={Boolean(errors.additionalObservations)}
            aria-describedby="rescue-observations-counter"
            className={getFieldControlClasses(Boolean(errors.additionalObservations))}
          />
          <div className="mt-1.5 flex justify-end text-xs text-muted">
            <span id="rescue-observations-counter" className="font-medium tabular-nums">
              {observationsLength} / {TEXT_LIMITS.additionalObservationsMax}
            </span>
          </div>
        </FormField>
      </div>
    </fieldset>
  );
}
