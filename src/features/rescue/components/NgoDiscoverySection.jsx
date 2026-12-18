import { lazy, useState } from 'react';
import { Compass, Loader2, Search } from 'lucide-react';
import { cn } from '../../../utils/cn';
import {
  DEFAULT_SEARCH_RADIUS_KM,
  LOCATION_MODES,
  SEARCH_RADIUS_OPTIONS_KM,
} from '../data/rescueConstants';
import {
  DISCOVERY_AVAILABILITY_FILTERS,
  DISCOVERY_SORT_OPTIONS,
  DISCOVERY_VIEW_MODES,
  filterAndSortNgoMatches,
} from '../utils/ngoDiscoveryUtils';
import NgoDiscoveryFilters from './NgoDiscoveryFilters';
import NgoDiscoveryState, { LazyMapBoundary } from './NgoDiscoveryState';
import NgoResultCard from './NgoResultCard';

const NgoDiscoveryMap = lazy(() => import('./NgoDiscoveryMap'));

export default function NgoDiscoverySection({
  animalLocation,
  species,
  condition,
  urgency,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
  onRadiusChange,
  discovery,
}) {
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [availabilityFilter, setAvailabilityFilter] = useState(
    DISCOVERY_AVAILABILITY_FILTERS.ALL,
  );
  const [sortBy, setSortBy] = useState(DISCOVERY_SORT_OPTIONS.RECOMMENDED);
  const [viewMode, setViewMode] = useState(DISCOVERY_VIEW_MODES.BOTH);
  const [isMapEnabled, setIsMapEnabled] = useState(false);

  const {
    status,
    isLoading,
    matches,
    searchRadiusKm,
    message,
    errorMessage,
    isInvalidated,
    eligibility,
    highlightedNgoId,
    setHighlightedNgoId,
    searchNearbyNgos,
  } = discovery;

  const visibleMatches = filterAndSortNgoMatches(matches, {
    emergencyOnly,
    availabilityFilter,
    sortBy,
  });

  // Prevent hidden or filtered-out NGOs from keeping a misleading map/card highlight.
  const effectiveHighlightedNgoId = visibleMatches.some(
    (ngo) => ngo.ngoId === highlightedNgoId,
  )
    ? highlightedNgoId
    : null;

  const hasActiveFilters =
    emergencyOnly || availabilityFilter !== DISCOVERY_AVAILABILITY_FILTERS.ALL;

  const showResults = status === 'success' && matches.length > 0;
  const showList =
    viewMode === DISCOVERY_VIEW_MODES.LIST || viewMode === DISCOVERY_VIEW_MODES.BOTH;
  const showMap =
    viewMode === DISCOVERY_VIEW_MODES.MAP || viewMode === DISCOVERY_VIEW_MODES.BOTH;

  function clearHiddenHighlight(nextEmergencyOnly, nextAvailabilityFilter) {
    if (!highlightedNgoId) return;
    const nextVisible = filterAndSortNgoMatches(matches, {
      emergencyOnly: nextEmergencyOnly,
      availabilityFilter: nextAvailabilityFilter,
      sortBy,
    });
    if (!nextVisible.some((ngo) => ngo.ngoId === highlightedNgoId)) {
      setHighlightedNgoId(null);
    }
  }

  function handleEmergencyOnlyChange(nextValue) {
    setEmergencyOnly(nextValue);
    clearHiddenHighlight(nextValue, availabilityFilter);
  }

  function handleAvailabilityFilterChange(nextValue) {
    setAvailabilityFilter(nextValue);
    clearHiddenHighlight(emergencyOnly, nextValue);
  }

  function handleResetFilters() {
    setEmergencyOnly(false);
    setAvailabilityFilter(DISCOVERY_AVAILABILITY_FILTERS.ALL);
    clearHiddenHighlight(false, DISCOVERY_AVAILABILITY_FILTERS.ALL);
  }

  return (
    <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
      <legend className="px-2 text-lg font-bold text-pine">
        Nearby Rescue Organizations (Optional Demo)
      </legend>
      <p className="mt-1 text-sm text-muted">
        Optionally preview simulated animal rescue organizations near the confirmed animal
        location. You can submit a rescue report without searching or highlighting an organization.
      </p>

      {eligibility.isEligible && (
        <div className="mt-4 rounded-xl border border-sage/25 bg-sage-tint/45 px-4 py-3 text-xs text-ink">
          <p className="font-semibold text-pine">
            Confirmed Animal Location (
            {animalLocation.mode === LOCATION_MODES.GPS ? 'GPS-assisted' : 'Map-selected'}):
          </p>
          <p className="mt-0.5 font-mono text-ink">
            {animalLocation.latitude.toFixed(6)}, {animalLocation.longitude.toFixed(6)} · Species:{' '}
            {species} · Condition: {condition} · Urgency: {urgency}
          </p>
        </div>
      )}

      <div className="mt-5 flex flex-col gap-3 rounded-xl border border-sage/25 bg-cream/45 p-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-xs">
          <label htmlFor="ngo-search-radius" className="mb-1.5 block text-xs font-semibold text-ink">
            Search Radius (Selected: {radiusKm} km)
          </label>
          <select
            id="ngo-search-radius"
            value={radiusKm}
            onChange={(event) => onRadiusChange(Number(event.target.value))}
            disabled={isLoading}
            className="w-full rounded-xl border border-sage/40 bg-white px-3.5 py-2.5 text-sm font-medium text-ink focus:border-pine focus:outline-none focus:ring-2 focus:ring-amber disabled:cursor-not-allowed disabled:opacity-60"
          >
            {SEARCH_RADIUS_OPTIONS_KM.map((km) => (
              <option key={km} value={km}>
                Within {km} km (straight-line approx.)
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={searchNearbyNgos}
          disabled={!eligibility.isEligible || isLoading}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pine px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-55 sm:w-auto"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Searching...</span>
            </>
          ) : (
            <>
              <Search className="h-4 w-4" aria-hidden="true" />
              <span>Find Nearby NGOs</span>
            </>
          )}
        </button>
      </div>

      <div className="mt-5 space-y-4">
        {!showResults && (
          <NgoDiscoveryState
            status={status}
            eligibility={eligibility}
            isInvalidated={isInvalidated}
            searchRadiusKm={searchRadiusKm}
            errorMessage={errorMessage}
            hasActiveFilters={false}
            onRetry={searchNearbyNgos}
            onResetFilters={handleResetFilters}
          />
        )}

        {showResults && (
          <>
            <div
              role="status"
              aria-live="polite"
              className="flex items-start gap-2 rounded-xl border border-sage/30 bg-sage-tint/45 px-4 py-3 text-xs text-pine"
            >
              <Compass className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <div>
                <p className="font-semibold">{message}</p>
                <p className="mt-0.5 text-muted">
                  Simulated demonstration results only — straight-line distance estimates do not
                  represent driving routes, travel time, or guaranteed dispatch availability.
                </p>
              </div>
            </div>

            <NgoDiscoveryFilters
              emergencyOnly={emergencyOnly}
              availabilityFilter={availabilityFilter}
              sortBy={sortBy}
              viewMode={viewMode}
              totalMatches={matches.length}
              visibleMatches={visibleMatches.length}
              onEmergencyOnlyChange={handleEmergencyOnlyChange}
              onAvailabilityFilterChange={handleAvailabilityFilterChange}
              onSortByChange={setSortBy}
              onViewModeChange={setViewMode}
              onResetFilters={handleResetFilters}
            />

            {visibleMatches.length === 0 ? (
              <NgoDiscoveryState
                status={status}
                eligibility={eligibility}
                isInvalidated={isInvalidated}
                searchRadiusKm={searchRadiusKm}
                errorMessage={errorMessage}
                hasActiveFilters={hasActiveFilters}
                onRetry={searchNearbyNgos}
                onResetFilters={handleResetFilters}
              />
            ) : (
              <div
                className={cn(
                  'grid gap-5',
                  viewMode === DISCOVERY_VIEW_MODES.BOTH && 'lg:grid-cols-[1.15fr_1fr] lg:items-start',
                )}
              >
                {showList && (
                  <div className="space-y-3" aria-label="Matching rescue organizations">
                    {visibleMatches.map((ngo) => (
                      <NgoResultCard
                        key={ngo.ngoId}
                        ngo={ngo}
                        isHighlighted={ngo.ngoId === effectiveHighlightedNgoId}
                        onToggleHighlight={setHighlightedNgoId}
                      />
                    ))}
                  </div>
                )}

                {showMap && (
                  <LazyMapBoundary
                    errorTitle="NGO discovery map failed to load."
                    errorMessage="All matching simulated NGOs remain accessible in the list view."
                    fallbackLabel="Switch to List view"
                    onFallback={() => setViewMode(DISCOVERY_VIEW_MODES.LIST)}
                    fallback={
                      <div className="rounded-xl border border-sage/25 bg-cream/50 p-6 text-center text-xs text-muted">
                        Loading NGO discovery map controls...
                      </div>
                    }
                  >
                    <NgoDiscoveryMap
                      animalLocation={animalLocation}
                      visibleNgos={visibleMatches}
                      searchRadiusKm={searchRadiusKm}
                      highlightedNgoId={effectiveHighlightedNgoId}
                      viewMode={viewMode}
                      isMapEnabled={isMapEnabled}
                      onEnableMap={() => setIsMapEnabled(true)}
                      onSelectHighlight={setHighlightedNgoId}
                      onSwitchToList={() => setViewMode(DISCOVERY_VIEW_MODES.LIST)}
                    />
                  </LazyMapBoundary>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </fieldset>
  );
}
