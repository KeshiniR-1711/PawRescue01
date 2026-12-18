import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Heart,
  PawPrint,
  RefreshCw,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import PageContainer from '../../../components/common/PageContainer';
import { ROUTES } from '../../../routes/routePaths';
import { formatShortDate } from '../../../utils/formatters';
import ApplyComingSoonNotice from '../components/ApplyComingSoonNotice';
import ProfileGallery from '../components/ProfileGallery';
import ProfileMedicalSummary from '../components/ProfileMedicalSummary';
import ProfileNgoCard from '../components/ProfileNgoCard';
import {
  ADOPTION_LISTING_STATUS,
  ADOPTION_LISTING_STATUS_LABELS,
  ANIMAL_GENDER_LABELS,
  formatAnimalAge,
  formatAnimalBreed,
  getStatusLabel,
} from '../data/adoptionConstants';
import { useAdoptionListing } from '../hooks/useAdoptionListing';

function ProfileLoadingSkeleton() {
  return (
    <div role="status" aria-label="Loading animal profile" className="space-y-6">
      <div className="h-5 w-44 animate-pulse rounded bg-sage-tint" />
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="aspect-[16/10] w-full animate-pulse rounded-2xl bg-sage-tint" />
          <div className="h-44 animate-pulse rounded-2xl bg-white" />
          <div className="h-48 animate-pulse rounded-2xl bg-white" />
        </div>
        <div className="space-y-6 lg:col-span-5">
          <div className="h-64 animate-pulse rounded-2xl bg-white" />
          <div className="h-56 animate-pulse rounded-2xl bg-white" />
        </div>
      </div>
    </div>
  );
}

function parseRequirementLines(requirements) {
  if (!requirements || typeof requirements !== 'string') return [];
  return requirements
    .split(/;|\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function getUnavailableReason(status) {
  if (status === ADOPTION_LISTING_STATUS.RESERVED) {
    return 'Applications are currently paused because this companion is reserved pending an adopter home check.';
  }
  if (status === ADOPTION_LISTING_STATUS.ADOPTED) {
    return 'This companion has already found a forever home, so adoption applications are closed.';
  }
  return 'Adoption applications are not currently open for this listing.';
}

export default function AnimalProfilePage() {
  const { listingId } = useParams();
  const { listing, isLoading, error, notFound, refetch } = useAdoptionListing(listingId);
  const [isApplyModalOpen, setIsApplyModalOpen] = useState(false);

  return (
    <div className="py-8 sm:py-12">
      <PageContainer>
        <nav aria-label="Breadcrumb" className="mb-6">
          <Link
            to={ROUTES.ADOPTION}
            className="inline-flex items-center gap-2 text-sm font-semibold text-pine transition-colors hover:text-amber-dark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Back to Adoption Listings
          </Link>
        </nav>

        {isLoading ? (
          <ProfileLoadingSkeleton />
        ) : error ? (
          <div
            role="alert"
            className="mx-auto max-w-xl rounded-2xl border border-amber/50 bg-white p-8 text-center shadow-sm"
          >
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber/20 text-amber-dark">
              <AlertCircle className="h-6 w-6" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-xl font-bold text-pine">Unable to load animal profile</h1>
            <p className="mt-2 text-sm text-muted">{error}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={refetch}
                className="inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
              >
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                Retry
              </button>
              <Link
                to={ROUTES.ADOPTION}
                className="inline-flex items-center rounded-xl border border-sage/35 bg-cream px-4 py-2.5 text-sm font-semibold text-pine transition-colors hover:bg-sage-tint"
              >
                Back to Adoption Listings
              </Link>
            </div>
          </div>
        ) : notFound || !listing ? (
          <div className="mx-auto max-w-xl rounded-2xl border border-sage/25 bg-white p-10 text-center shadow-sm">
            <span className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-sage-tint text-pine">
              <PawPrint className="h-7 w-7" aria-hidden="true" />
            </span>
            <h1 className="mt-4 text-2xl font-bold text-pine">Listing Not Found</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This adoption profile is unavailable, unpublished, or has not yet been cleared for
              public adoption browsing.
            </p>
            <Link
              to={ROUTES.ADOPTION}
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Adoption Listings
            </Link>
          </div>
        ) : (
          <AnimalProfileContent
            listing={listing}
            isApplyModalOpen={isApplyModalOpen}
            onOpenApply={() => setIsApplyModalOpen(true)}
            onCloseApply={() => setIsApplyModalOpen(false)}
          />
        )}
      </PageContainer>
    </div>
  );
}

function AnimalProfileContent({
  listing,
  isApplyModalOpen,
  onOpenApply,
  onCloseApply,
}) {
  const { animal, ngo, rescueSummary } = listing;
  const isAvailable = listing.status === ADOPTION_LISTING_STATUS.AVAILABLE;
  const isRescued = Boolean(animal.rescueId);
  const hasSpecialCare = Boolean(listing.specialCareRequirements?.trim());
  const requirementLines = parseRequirementLines(listing.adoptionRequirements);

  const statusLabel = getStatusLabel(ADOPTION_LISTING_STATUS_LABELS, listing.status);
  const genderLabel = getStatusLabel(ANIMAL_GENDER_LABELS, animal.gender);
  const formattedAge = formatAnimalAge(animal.age, animal.ageUnit);
  const formattedBreed = formatAnimalBreed(animal.breed);

  return (
    <>
      <div className="grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <ProfileGallery
            photos={animal.photos}
            animalName={animal.name}
            species={animal.species}
          />

          <section
            aria-labelledby="about-companion-heading"
            className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
          >
            <h2 id="about-companion-heading" className="text-lg font-bold text-pine">
              About {animal.name}
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-ink">
              {listing.description || animal.description || 'No description provided.'}
            </p>
            {animal.description && listing.description !== animal.description && (
              <p className="mt-3 text-sm leading-relaxed text-muted">{animal.description}</p>
            )}

            <div className="mt-5 grid gap-4 border-t border-sage/15 pt-5 sm:grid-cols-2">
              <div className="rounded-xl bg-cream/90 p-4">
                <h3 className="text-xs font-semibold tracking-wide text-muted uppercase">
                  Personality &amp; Temperament
                </h3>
                <p className="mt-1.5 text-sm font-medium text-ink">
                  {listing.temperament || 'Not specified'}
                </p>
              </div>

              <div
                className={
                  hasSpecialCare
                    ? 'rounded-xl border border-amber/40 bg-amber/15 p-4'
                    : 'rounded-xl bg-sage-tint/50 p-4'
                }
              >
                <h3 className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-pine uppercase">
                  <Sparkles className="h-3.5 w-3.5 text-amber-dark" aria-hidden="true" />
                  Care Requirements
                </h3>
                <p className="mt-1.5 text-sm font-medium text-ink">
                  {hasSpecialCare
                    ? listing.specialCareRequirements
                    : 'Standard daily care — no special medical or dietary accommodations noted.'}
                </p>
              </div>
            </div>
          </section>

          <ProfileMedicalSummary animal={animal} />

          <section
            aria-labelledby="origin-history-heading"
            className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-tint text-pine">
                <Heart className="h-4.5 w-4.5 text-amber-dark" aria-hidden="true" />
              </span>
              <div>
                <h2 id="origin-history-heading" className="text-lg font-bold text-pine">
                  Rescue History &amp; Origin
                </h2>
                <p className="text-xs text-muted">
                  {isRescued
                    ? 'Rehabilitated through the PawRescue intake workflow.'
                    : 'Admitted directly into partner NGO shelter care.'}
                </p>
              </div>
            </div>

            {isRescued ? (
              <div className="mt-4 space-y-3 rounded-xl bg-cream/90 p-4 text-sm text-ink">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-pine">Origin: Rescued via PawRescue</span>
                  <code className="rounded bg-white px-2 py-0.5 text-[11px] text-muted">
                    Rescue ID: {animal.rescueId}
                  </code>
                </div>
                {rescueSummary?.intakeNote && (
                  <p className="leading-relaxed text-ink">{rescueSummary.intakeNote}</p>
                )}
                {(rescueSummary?.rescueLocation || rescueSummary?.rescuedAt) && (
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
                    {rescueSummary.rescueLocation && (
                      <span>Rescue location: {rescueSummary.rescueLocation}</span>
                    )}
                    {rescueSummary.rescuedAt && (
                      <span>Intake date: {formatShortDate(rescueSummary.rescuedAt)}</span>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="mt-4 rounded-xl bg-cream/90 p-4 text-sm text-ink">
                <p className="font-semibold text-pine">Direct NGO / Shelter Care</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  This animal entered care directly through {ngo.name} without a separate
                  street-rescue dispatch record.
                </p>
              </div>
            )}
          </section>
        </div>

        <aside className="space-y-6 lg:col-span-5">
          <section
            aria-labelledby="profile-identity-heading"
            className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={
                  isAvailable
                    ? 'inline-flex items-center rounded-full bg-pine px-3 py-1 text-xs font-semibold text-white'
                    : 'inline-flex items-center rounded-full bg-amber/25 px-3 py-1 text-xs font-semibold text-ink'
                }
              >
                {statusLabel}
              </span>

              <span className="inline-flex items-center gap-1 rounded-full bg-sage-tint px-3 py-1 text-xs font-semibold text-pine">
                <Heart className="h-3 w-3 text-amber-dark" aria-hidden="true" />
                {isRescued ? 'Rescued via PawRescue' : 'Under NGO Care'}
              </span>
            </div>

            <h1 id="profile-identity-heading" className="mt-4 text-3xl font-bold text-pine">
              {animal.name}
            </h1>
            <p className="mt-1 text-sm font-medium text-muted">{listing.title}</p>

            <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-cream p-4 text-xs">
              <div>
                <dt className="font-medium text-muted">Species</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{animal.species}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted">Breed</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{formattedBreed}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted">Age</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{formattedAge}</dd>
              </div>
              <div>
                <dt className="font-medium text-muted">Gender</dt>
                <dd className="mt-1 text-sm font-semibold text-ink">{genderLabel}</dd>
              </div>
            </dl>

            <div className="mt-6">
              {isAvailable ? (
                <button
                  type="button"
                  onClick={onOpenApply}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-pine px-5 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pine"
                >
                  Apply for Adoption
                </button>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    disabled
                    className="inline-flex w-full cursor-not-allowed items-center justify-center rounded-xl bg-sage/35 px-5 py-3 text-sm font-semibold text-ink/70"
                  >
                    Applications Closed ({statusLabel})
                  </button>
                  <div className="flex items-start gap-2 rounded-xl border border-amber/40 bg-amber/15 p-3 text-xs text-ink">
                    <ShieldAlert
                      className="mt-0.5 h-4 w-4 shrink-0 text-amber-dark"
                      aria-hidden="true"
                    />
                    <p>{getUnavailableReason(listing.status)}</p>
                  </div>
                </div>
              )}
            </div>
          </section>

          <section
            aria-labelledby="adoption-requirements-heading"
            className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm"
          >
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-sage-tint text-pine">
                <ClipboardList className="h-4.5 w-4.5" aria-hidden="true" />
              </span>
              <h2 id="adoption-requirements-heading" className="text-lg font-bold text-pine">
                Adoption Requirements
              </h2>
            </div>

            {requirementLines.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm text-ink">
                {requirementLines.map((line, index) => (
                  <li key={`${line}-${index}`} className="flex items-start gap-2.5">
                    <CheckCircle2
                      className="mt-0.5 h-4 w-4 shrink-0 text-pine"
                      aria-hidden="true"
                    />
                    <span>{line}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">
                Standard shelter orientation and home-readiness verification apply.
              </p>
            )}
          </section>

          <ProfileNgoCard ngo={ngo} />
        </aside>
      </div>

      <ApplyComingSoonNotice
        isOpen={isApplyModalOpen}
        animalName={animal.name}
        ngoName={ngo.name}
        onClose={onCloseApply}
      />
    </>
  );
}
