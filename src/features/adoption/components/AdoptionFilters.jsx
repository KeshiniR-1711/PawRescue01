import { RotateCcw, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  AGE_GROUP_OPTIONS,
  ANIMAL_GENDER,
  ANIMAL_GENDER_LABELS,
  CARE_REQUIREMENT_OPTIONS,
} from '../data/adoptionConstants';

const INPUT_CLASS =
  'w-full rounded-xl border border-sage/35 bg-white px-3.5 py-2.5 text-sm text-ink transition-colors placeholder:text-muted/70 focus:border-pine focus:outline-none focus:ring-2 focus:ring-pine/20';

const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold tracking-wide text-pine';

export default function AdoptionFilters({
  filters,
  filterOptions,
  activeFilterCount,
  onFilterChange,
  onResetFilters,
}) {
  return (
    <section
      aria-label="Search and filter adoptable animals"
      className="rounded-2xl border border-sage/25 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-sage/15 pb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-sage-tint text-pine">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-base font-bold text-pine">Search &amp; Filter Listings</h2>
            <p className="text-xs text-muted">
              Narrow down companions by species, age, location, shelter, or care needs.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center rounded-full bg-amber/20 px-3 py-1 text-xs font-semibold text-ink">
              {activeFilterCount} active filter{activeFilterCount === 1 ? '' : 's'}
            </span>
          )}
          <button
            type="button"
            onClick={onResetFilters}
            disabled={activeFilterCount === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-sage/35 bg-cream px-3.5 py-2 text-xs font-semibold text-pine transition-colors hover:bg-sage-tint disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset filters
          </button>
        </div>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="adoption-search" className={LABEL_CLASS}>
            Search by name, breed, temperament, or shelter
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              id="adoption-search"
              type="search"
              value={filters.search}
              onChange={(event) => onFilterChange('search', event.target.value)}
              placeholder="e.g. Milo, Golden Retriever, Bengaluru, quiet home..."
              className={`${INPUT_CLASS} pr-9 pl-10`}
            />
            {filters.search && (
              <button
                type="button"
                onClick={() => onFilterChange('search', '')}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-sage-tint hover:text-pine"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label htmlFor="filter-species" className={LABEL_CLASS}>
            Species
          </label>
          <select
            id="filter-species"
            value={filters.species}
            onChange={(event) => onFilterChange('species', event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">All Species</option>
            {filterOptions.species.map((species) => (
              <option key={species} value={species}>
                {species}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-breed" className={LABEL_CLASS}>
            Breed
          </label>
          <select
            id="filter-breed"
            value={filters.breed}
            onChange={(event) => onFilterChange('breed', event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">All Breeds</option>
            {filterOptions.breeds.map((breed) => (
              <option key={breed} value={breed}>
                {breed}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-age-group" className={LABEL_CLASS}>
            Age Group
          </label>
          <select
            id="filter-age-group"
            value={filters.ageGroup}
            onChange={(event) => onFilterChange('ageGroup', event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">Any Age</option>
            {AGE_GROUP_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-gender" className={LABEL_CLASS}>
            Gender
          </label>
          <select
            id="filter-gender"
            value={filters.gender}
            onChange={(event) => onFilterChange('gender', event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">Any Gender</option>
            {Object.values(ANIMAL_GENDER).map((gender) => (
              <option key={gender} value={gender}>
                {ANIMAL_GENDER_LABELS[gender]}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-location" className={LABEL_CLASS}>
            Location (City)
          </label>
          <select
            id="filter-location"
            value={filters.location}
            onChange={(event) => onFilterChange('location', event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">All Cities</option>
            {filterOptions.locations.map((city) => (
              <option key={city} value={city}>
                {city}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="filter-ngo" className={LABEL_CLASS}>
            NGO / Shelter
          </label>
          <select
            id="filter-ngo"
            value={filters.ngoId}
            onChange={(event) => onFilterChange('ngoId', event.target.value)}
            className={INPUT_CLASS}
          >
            <option value="">All Shelters</option>
            {filterOptions.ngos.map((ngo) => (
              <option key={ngo.ngoId} value={ngo.ngoId}>
                {ngo.name} ({ngo.city})
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2 lg:col-span-2">
          <label htmlFor="filter-care" className={LABEL_CLASS}>
            Care Requirements
          </label>
          <select
            id="filter-care"
            value={filters.careRequirement}
            onChange={(event) => onFilterChange('careRequirement', event.target.value)}
            className={INPUT_CLASS}
          >
            {CARE_REQUIREMENT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
}
