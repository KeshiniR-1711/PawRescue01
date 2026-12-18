import { CheckCircle2, ShieldCheck, Stethoscope } from 'lucide-react';
import { formatShortDate } from '../../../utils/formatters';
import {
  ADOPTION_ELIGIBILITY_LABELS,
  HEALTH_STATUS_LABELS,
  STERILIZATION_STATUS_LABELS,
  VACCINATION_STATUS_LABELS,
  getStatusLabel,
} from '../data/adoptionConstants';

export default function ProfileMedicalSummary({ animal }) {
  const verifiedAtFormatted = animal.eligibilityVerifiedAt
    ? formatShortDate(animal.eligibilityVerifiedAt)
    : '';

  const medicalItems = [
    {
      label: 'Health Status',
      value: getStatusLabel(HEALTH_STATUS_LABELS, animal.healthStatus),
    },
    {
      label: 'Vaccination Status',
      value: getStatusLabel(VACCINATION_STATUS_LABELS, animal.vaccinationStatus),
    },
    {
      label: 'Sterilization Status',
      value: getStatusLabel(STERILIZATION_STATUS_LABELS, animal.sterilizationStatus),
    },
    {
      label: 'Adoption Eligibility',
      value: getStatusLabel(
        ADOPTION_ELIGIBILITY_LABELS,
        animal.adoptionEligibilityStatus,
        'Not Assessed',
      ),
    },
  ];

  return (
    <section
      aria-labelledby="medical-summary-heading"
      className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
    >
      <div className="flex items-center gap-2.5">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-tint text-pine">
          <Stethoscope className="h-4.5 w-4.5" aria-hidden="true" />
        </span>
        <div>
          <h2 id="medical-summary-heading" className="text-lg font-bold text-pine">
            Medical &amp; Eligibility Verification
          </h2>
          <p className="text-xs text-muted">
            Recorded veterinary and shelter clearance details shown transparently.
          </p>
        </div>
      </div>

      <dl className="mt-5 grid gap-3 sm:grid-cols-2">
        {medicalItems.map((item) => (
          <div key={item.label} className="rounded-xl bg-cream/90 px-4 py-3">
            <dt className="text-xs font-medium text-muted">{item.label}</dt>
            <dd className="mt-1 text-sm font-semibold text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-sage/20 bg-sage-tint/45 px-4 py-3 text-xs text-ink">
        <span className="inline-flex items-center gap-1.5 font-semibold text-pine">
          {animal.eligibilityVerifiedBy ? (
            <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
          )}
          Verified By: {animal.eligibilityVerifiedBy || 'Not specified'}
        </span>
        <span className="text-muted">
          Verified Date: {verifiedAtFormatted || 'Not specified'}
        </span>
      </div>
    </section>
  );
}
