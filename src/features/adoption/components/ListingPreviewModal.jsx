import { useEffect } from 'react';
import { Building2, Info, MapPin, ShieldCheck, X } from 'lucide-react';
import {
  ANIMAL_GENDER_LABELS,
  HEALTH_STATUS_LABELS,
  STERILIZATION_STATUS_LABELS,
  VACCINATION_STATUS_LABELS,
  formatAnimalAge,
  formatAnimalBreed,
  getStatusLabel,
} from '../data/adoptionConstants';

export default function ListingPreviewModal({ listing, onClose }) {
  useEffect(() => {
    if (!listing) return undefined;

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [listing, onClose]);

  if (!listing) return null;

  const { animal, ngo } = listing;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="listing-preview-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-sage/30 bg-white p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-sage/15 pb-4">
          <div>
            <span className="inline-flex items-center rounded-full bg-sage-tint px-3 py-1 text-xs font-semibold text-pine">
              M1 Listing Summary Preview
            </span>
            <h2 id="listing-preview-title" className="mt-2 text-2xl font-bold text-pine">
              {animal.name}
            </h2>
            <p className="text-sm text-muted">
              {animal.species} &bull; {formatAnimalBreed(animal.breed)} &bull;{' '}
              {formatAnimalAge(animal.age, animal.ageUnit)} &bull;{' '}
              {getStatusLabel(ANIMAL_GENDER_LABELS, animal.gender)}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close listing preview"
            className="rounded-xl p-2 text-muted transition-colors hover:bg-sage-tint hover:text-pine"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-sm text-ink">
          <div>
            <h3 className="font-semibold text-pine">{listing.title}</h3>
            <p className="mt-1 leading-relaxed text-muted">{listing.description}</p>
          </div>

          <dl className="grid grid-cols-2 gap-3 rounded-xl bg-cream p-3.5 text-xs">
            <div>
              <dt className="font-medium text-muted">Health Status</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {getStatusLabel(HEALTH_STATUS_LABELS, animal.healthStatus)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted">Vaccination</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {getStatusLabel(VACCINATION_STATUS_LABELS, animal.vaccinationStatus)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted">Sterilization</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {getStatusLabel(STERILIZATION_STATUS_LABELS, animal.sterilizationStatus)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-muted">Temperament</dt>
              <dd className="mt-0.5 font-semibold text-ink">
                {listing.temperament || 'Not specified'}
              </dd>
            </div>
          </dl>

          {listing.specialCareRequirements && (
            <div className="rounded-xl border border-amber/40 bg-amber/15 p-3.5 text-xs">
              <p className="font-semibold text-ink">Special Care Requirements</p>
              <p className="mt-1 text-ink/90">{listing.specialCareRequirements}</p>
            </div>
          )}

          <div className="rounded-xl border border-sage/20 bg-sage-tint/40 p-3.5 text-xs">
            <div className="flex items-center gap-1.5 font-semibold text-pine">
              <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{ngo.name}</span>
              {ngo.verified && <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />}
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-muted">
              <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                {ngo.city}, {ngo.state}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-sage/25 bg-cream p-3.5 text-xs text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-pine" aria-hidden="true" />
            <p>
              Full individual animal profile pages and online adoption applications will be enabled
              in Milestone M2.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-pine px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
          >
            Close Preview
          </button>
        </div>
      </div>
    </div>
  );
}
