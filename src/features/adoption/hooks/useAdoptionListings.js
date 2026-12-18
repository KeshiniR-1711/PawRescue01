import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { INITIAL_ADOPTION_FILTERS } from '../data/adoptionConstants';
import {
  getAdoptionFilterOptions,
  getAdoptionListings,
} from '../services/adoptionService';

const EMPTY_FILTER_OPTIONS = {
  species: [],
  breeds: [],
  locations: [],
  ngos: [],
};

/**
 * Manages adoption listing queries, filter state, loading/error states, and filter options.
 */
export function useAdoptionListings() {
  const [filters, setFilters] = useState(INITIAL_ADOPTION_FILTERS);
  const [listings, setListings] = useState([]);
  const [filterOptions, setFilterOptions] = useState(EMPTY_FILTER_OPTIONS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadToken, setReloadToken] = useState(0);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    let active = true;

    async function loadOptions() {
      try {
        const options = await getAdoptionFilterOptions();
        if (active) {
          setFilterOptions(options);
        }
      } catch {
        // Listing fetch handles surfaced error feedback cleanly.
      }
    }

    loadOptions();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const requestSeq = ++requestSeqRef.current;

    async function loadListings() {
      setIsLoading(true);
      setError(null);

      try {
        const data = await getAdoptionListings(filters);
        if (active && requestSeq === requestSeqRef.current) {
          setListings(data);
        }
      } catch (err) {
        if (active && requestSeq === requestSeqRef.current) {
          setError(
            err instanceof Error
              ? err.message
              : 'Unable to load adoption listings right now.',
          );
        }
      } finally {
        if (active && requestSeq === requestSeqRef.current) {
          setIsLoading(false);
        }
      }
    }

    loadListings();
    return () => {
      active = false;
    };
  }, [filters, reloadToken]);

  const updateFilter = useCallback((key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
    }));
  }, []);

  const resetFilters = useCallback(() => {
    setFilters(INITIAL_ADOPTION_FILTERS);
  }, []);

  const refetch = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.search.trim()) count += 1;
    if (filters.species) count += 1;
    if (filters.breed) count += 1;
    if (filters.ageGroup) count += 1;
    if (filters.gender) count += 1;
    if (filters.location) count += 1;
    if (filters.ngoId) count += 1;
    if (filters.careRequirement && filters.careRequirement !== 'all') count += 1;
    return count;
  }, [filters]);

  return {
    listings,
    filterOptions,
    filters,
    isLoading,
    error,
    activeFilterCount,
    updateFilter,
    resetFilters,
    refetch,
  };
}
