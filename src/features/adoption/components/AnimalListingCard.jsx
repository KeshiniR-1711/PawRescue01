import { useState } from 'react';
import {
  Building2,
  Heart,
  MapPin,
  PawPrint,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { truncateText } from '../../../utils/formatters';
import {
  ADOPTION_LISTING_STATUS_LABELS,
  ANIMAL_GENDER_LABELS,
  HEALTH_STATUS_LABELS,
  STERILIZATION_STATUS_LABELS,
  VACCINATION_STATUS_LABELS,
  formatAnimalAge,
  formatAnimalBreed,
  getStatusLabel,
} from '../data/adoptionConstants';

export default function AnimalListingCard({ listing, onViewProfile }) {
  const { animal, ngo } = listing;
  const primaryPhoto = Array.isArray(animal.photos) && animal.photos.length > 0 ? animal.photos[0] : null;
  const [hasImageError, setHasImageError] = useState(false);

  const showPhoto = Boolean(primaryPhoto) && !hasImageError;
  const isRescued = Boolean(animal.rescueId);
  const hasSpecialCare = Boolean(listing.specialCareRequirements?.trim());

  const availabilityLabel = getStatusLabel(ADOPTION_LISTING_STATUS_LABELS, listing.status, 'Available');
  const genderLabel = getStatusLabel(ANIMAL_GENDER_LABELS, animal.gender);
  const healthLabel = getStatusLabel(HEALTH_STATUS_LABELS, animal.healthStatus);
  const vaccinationLabel = getStatusLabel(VACCINATION_STATUS_LABELS, animal.vaccinationStatus);
  const sterilizationLabel = getStatusLabel(STERILIZATION_STATUS_LABELS, animal.sterilizationStatus);

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-sage/25 bg-white shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="relative aspect-[16/10] w-full overflow-hidden bg-sage-tint">
        {showPhoto ? (
          <img
            src={primaryPhoto}
            alt={`${animal.name}, ${animal.species}`}
            onError={() => setHasImageError(true)}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-sage-tint to-cream px-4 text-center">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-pine shadow-xs">
              <PawPrint className="h-6 w-6" aria-hidden="true" />
            </span>
            <span className="text-xs font-semibold text-pine">Photo Coming Soon</span>
            <span className="text-[11px] text-muted">{animal.species} profile photo pending</span>
          </div>
        )}

        <div className="absolute inset-x-3 top-3 flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center rounded-full bg-pine px-3 py-1 text-xs font-semibold text-white shadow-xs">
            {availabilityLabel}
          </span>

          <span
            className={
              isRescued
                ? 'inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-xs font-semibold text-pine shadow-xs'
                : 'inline-flex items-center gap-1 rounded-full bg-cream/95 px-2.5 py-1 text-xs font-semibold text-ink shadow-xs'
            }
          >
            <Heart className="h-3 w-3 text-amber-dark" aria-hidden="true" />
            {isRescued ? 'Rescued via PawRescue' : 'Under NGO Care'}
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="text-xl font-bold text-pine">{animal.name}</h3>
            <p className="mt-0.5 text-sm font-medium text-muted">
              {animal.species} &bull; {formatAnimalBreed(animal.breed)}
            </p>
          </div>
        </div>

        <dl className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-cream/80 p-3 text-xs">
          <div>
            <dt className="font-medium text-muted">Age</dt>
            <dd className="mt-0.5 font-semibold text-ink">
              {formatAnimalAge(animal.age, animal.ageUnit)}
            </dd>
          </div>
          <div>
            <dt className="font-medium text-muted">Gender</dt>
            <dd className="mt-0.5 font-semibold text-ink">{genderLabel}</dd>
          </div>
        </dl>

        <p className="mt-3 text-sm leading-relaxed text-ink">
          {truncateText(listing.description || animal.description, 115)}
        </p>

        <div className="mt-4 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center rounded-lg bg-sage-tint px-2.5 py-1 text-xs font-medium text-pine">
            Health: {healthLabel}
          </span>
          <span className="inline-flex items-center rounded-lg bg-sage-tint px-2.5 py-1 text-xs font-medium text-pine">
            Vaccines: {vaccinationLabel}
          </span>
          <span className="inline-flex items-center rounded-lg bg-cream px-2.5 py-1 text-xs font-medium text-muted">
            Sterilization: {sterilizationLabel}
          </span>
        </div>

        {hasSpecialCare && (
          <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber/40 bg-amber/15 px-3 py-2 text-xs text-ink">
            <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-dark" aria-hidden="true" />
            <span>
              <strong className="font-semibold">Special care:</strong>{' '}
              {truncateText(listing.specialCareRequirements, 72)}
            </span>
          </div>
        )}

        <div className="mt-auto pt-4">
          <div className="border-t border-sage/15 pt-3 text-xs text-muted">
            <div className="flex items-center gap-1.5 font-semibold text-ink">
              <Building2 className="h-3.5 w-3.5 shrink-0 text-pine" aria-hidden="true" />
              <span className="truncate">{ngo.name}</span>
              {ngo.verified && (
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0 text-pine"
                  aria-label="Verified NGO"
                />
              )}
            </div>
            <div className="mt-1 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-sage" aria-hidden="true" />
              <span>
                {ngo.city}, {ngo.state}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onViewProfile(listing)}
            className="mt-4 inline-flex w-full items-center justify-center rounded-xl bg-pine px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
          >
            View Profile
          </button>
        </div>
      </div>
    </article>
  );
}
