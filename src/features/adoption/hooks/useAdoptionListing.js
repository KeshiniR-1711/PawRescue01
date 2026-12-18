import { useCallback, useEffect, useRef, useState } from 'react';
import { getAdoptionListing } from '../services/adoptionService';

/**
 * Loads a single publicly viewable adoption listing by listingId, managing
 * loading, not-found, error, and safe refetch/cleanup behavior.
 * @param {string|undefined} listingId
 */
export function useAdoptionListing(listingId) {
  const [listing, setListing] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [reloadToken, setReloadToken] = useState(0);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    const requestSeq = ++requestSeqRef.current;

    async function loadListing() {
      setIsLoading(true);
      setError(null);
      setNotFound(false);
      setListing(null);

      try {
        const result = await getAdoptionListing(listingId);
        if (!active || requestSeq !== requestSeqRef.current) return;

        if (!result) {
          setNotFound(true);
        } else {
          setListing(result);
        }
      } catch (err) {
        if (!active || requestSeq !== requestSeqRef.current) return;
        setError(
          err instanceof Error
            ? err.message
            : 'Unable to load this adoption profile right now.',
        );
      } finally {
        if (active && requestSeq === requestSeqRef.current) {
          setIsLoading(false);
        }
      }
    }

    loadListing();
    return () => {
      active = false;
    };
  }, [listingId, reloadToken]);

  const refetch = useCallback(() => {
    setReloadToken((prev) => prev + 1);
  }, []);

  return {
    listing,
    isLoading,
    error,
    notFound,
    refetch,
  };
}
