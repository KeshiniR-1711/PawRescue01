import { AlertCircle, PawPrint, RefreshCw, RotateCcw } from 'lucide-react';
import AnimalListingCard from './AnimalListingCard';

function LoadingSkeletonGrid() {
  return (
    <div
      role="status"
      aria-label="Loading adoption listings"
      className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
    >
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-sage/20 bg-white p-5 shadow-xs"
        >
          <div className="aspect-[16/10] w-full animate-pulse rounded-xl bg-sage-tint" />
          <div className="mt-4 h-5 w-2/3 animate-pulse rounded bg-sage-tint" />
          <div className="mt-2 h-4 w-1/2 animate-pulse rounded bg-cream" />
          <div className="mt-4 h-16 w-full animate-pulse rounded-xl bg-cream" />
          <div className="mt-4 h-10 w-full animate-pulse rounded-xl bg-sage-tint" />
        </div>
      ))}
    </div>
  );
}

export default function AdoptionListingGrid({
  listings,
  isLoading,
  error,
  activeFilterCount,
  onRetry,
  onResetFilters,
  onViewProfile,
}) {
  return (
    <section id="adoption-listings" aria-label="Adoptable animals">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="text-sm font-semibold text-pine">
          {isLoading
            ? 'Loading available companions...'
            : `Showing ${listings.length} available companion${listings.length === 1 ? '' : 's'}`}
        </p>
      </div>

      {isLoading ? (
        <LoadingSkeletonGrid />
      ) : error ? (
        <div
          role="alert"
          className="rounded-2xl border border-amber/50 bg-white p-8 text-center shadow-sm"
        >
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-amber/20 text-amber-dark">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-pine">Could not load adoption listings</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">{error}</p>
          <button
            type="button"
            onClick={onRetry}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      ) : listings.length === 0 ? (
        <div className="rounded-2xl border border-sage/25 bg-white p-10 text-center shadow-sm">
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-tint text-pine">
            <PawPrint className="h-6 w-6" aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-lg font-bold text-pine">No matching companions found</h3>
          <p className="mx-auto mt-2 max-w-md text-sm text-muted">
            {activeFilterCount > 0
              ? 'Try widening your search query or resetting one or more active filters.'
              : 'There are currently no publicly available eligible listings.'}
          </p>
          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-pine px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-pine-dark"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Reset filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {listings.map((listing) => (
            <AnimalListingCard
              key={listing.listingId}
              listing={listing}
              onViewProfile={onViewProfile}
            />
          ))}
        </div>
      )}
    </section>
  );
}
