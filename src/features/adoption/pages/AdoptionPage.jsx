import { useState } from 'react';
import PageContainer from '../../../components/common/PageContainer';
import AdoptionFilters from '../components/AdoptionFilters';
import AdoptionHero from '../components/AdoptionHero';
import AdoptionListingGrid from '../components/AdoptionListingGrid';
import ListingPreviewModal from '../components/ListingPreviewModal';
import { useAdoptionListings } from '../hooks/useAdoptionListings';

export default function AdoptionPage() {
  const {
    listings,
    filterOptions,
    filters,
    isLoading,
    error,
    activeFilterCount,
    updateFilter,
    resetFilters,
    refetch,
  } = useAdoptionListings();

  const [selectedListing, setSelectedListing] = useState(null);

  return (
    <div className="pb-14">
      <AdoptionHero totalAvailableCount={isLoading || activeFilterCount > 0 ? undefined : listings.length} />

      <PageContainer className="mt-8 space-y-8">
        <AdoptionFilters
          filters={filters}
          filterOptions={filterOptions}
          activeFilterCount={activeFilterCount}
          onFilterChange={updateFilter}
          onResetFilters={resetFilters}
        />

        <AdoptionListingGrid
          listings={listings}
          isLoading={isLoading}
          error={error}
          activeFilterCount={activeFilterCount}
          onRetry={refetch}
          onResetFilters={resetFilters}
          onViewProfile={setSelectedListing}
        />
      </PageContainer>

      <ListingPreviewModal
        listing={selectedListing}
        onClose={() => setSelectedListing(null)}
      />
    </div>
  );
}
