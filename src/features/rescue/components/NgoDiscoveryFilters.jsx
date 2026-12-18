import { List, Map as MapIcon, Columns2, RotateCcw } from 'lucide-react';
import { cn } from '../../../utils/cn';
import {
  DISCOVERY_AVAILABILITY_FILTERS,
  DISCOVERY_SORT_OPTIONS,
  DISCOVERY_VIEW_MODES,
} from '../utils/ngoDiscoveryUtils';

export default function NgoDiscoveryFilters({
  emergencyOnly,
  availabilityFilter,
  sortBy,
  viewMode,
  totalMatches,
  visibleMatches,
  onEmergencyOnlyChange,
  onAvailabilityFilterChange,
  onSortByChange,
  onViewModeChange,
  onResetFilters,
}) {
  const hasActiveFilters =
    emergencyOnly || availabilityFilter !== DISCOVERY_AVAILABILITY_FILTERS.ALL;

  return (
    <div className="space-y-3 rounded-xl border border-sage/25 bg-cream/55 p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold text-pine">
          Showing {visibleMatches} of {totalMatches} simulated match
          {totalMatches === 1 ? '' : 'es'}
        </p>

        <div
          role="group"
          aria-label="Discovery view layout"
          className="inline-flex rounded-xl border border-sage/35 bg-white p-1"
        >
          {[
            { id: DISCOVERY_VIEW_MODES.LIST, label: 'List', icon: List },
            { id: DISCOVERY_VIEW_MODES.MAP, label: 'Map', icon: MapIcon },
            { id: DISCOVERY_VIEW_MODES.BOTH, label: 'Both', icon: Columns2 },
          ].map((viewOption) => {
            const ViewIcon = viewOption.icon;
            const isActive = viewMode === viewOption.id;
            return (
              <button
                key={viewOption.id}
                type="button"
                onClick={() => onViewModeChange(viewOption.id)}
                aria-pressed={isActive}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-amber',
                  isActive
                    ? 'bg-pine text-white'
                    : 'text-muted hover:bg-sage-tint/60 hover:text-pine',
                )}
              >
                <ViewIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{viewOption.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_auto] lg:items-end">
        <label
          htmlFor="ngo-filter-emergency"
          className="flex cursor-pointer items-center gap-2 rounded-xl border border-sage/30 bg-white px-3.5 py-2.5 text-xs font-semibold text-ink"
        >
          <input
            id="ngo-filter-emergency"
            type="checkbox"
            checked={emergencyOnly}
            onChange={(event) => onEmergencyOnlyChange(event.target.checked)}
            className="h-4 w-4 accent-pine"
          />
          <span>Emergency-capable only</span>
        </label>

        <div>
          <label
            htmlFor="ngo-filter-availability"
            className="mb-1 block text-xs font-semibold text-ink"
          >
            Simulated Availability
          </label>
          <select
            id="ngo-filter-availability"
            value={availabilityFilter}
            onChange={(event) => onAvailabilityFilterChange(event.target.value)}
            className="w-full rounded-xl border border-sage/35 bg-white px-3 py-2 text-xs font-medium text-ink focus:border-pine focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <option value={DISCOVERY_AVAILABILITY_FILTERS.ALL}>All statuses</option>
            <option value={DISCOVERY_AVAILABILITY_FILTERS.AVAILABLE_ONLY}>
              Simulated available only
            </option>
            <option value={DISCOVERY_AVAILABILITY_FILTERS.AVAILABLE_OR_LIMITED}>
              Available or limited
            </option>
          </select>
        </div>

        <div>
          <label htmlFor="ngo-sort-by" className="mb-1 block text-xs font-semibold text-ink">
            Sort Results
          </label>
          <select
            id="ngo-sort-by"
            value={sortBy}
            onChange={(event) => onSortByChange(event.target.value)}
            className="w-full rounded-xl border border-sage/35 bg-white px-3 py-2 text-xs font-medium text-ink focus:border-pine focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <option value={DISCOVERY_SORT_OPTIONS.RECOMMENDED}>Recommended priority</option>
            <option value={DISCOVERY_SORT_OPTIONS.NEAREST}>Nearest distance</option>
          </select>
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex h-[38px] items-center justify-center gap-1.5 rounded-xl border border-sage/40 bg-white px-3.5 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint focus:outline-none focus:ring-2 focus:ring-amber"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}
