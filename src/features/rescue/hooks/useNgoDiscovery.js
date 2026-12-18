import { useCallback, useEffect, useRef, useState } from 'react';
import {
  DEFAULT_SEARCH_RADIUS_KM,
  DISCOVERY_RESULT_STATUSES,
} from '../data/rescueConstants';
import { discoverNearbyNgos } from '../services/ngoDiscoveryService';
import {
  buildDiscoveryInputKey,
  buildSafeDiscoveryPayload,
  evaluateDiscoveryEligibility,
} from '../utils/ngoDiscoveryUtils';

const INITIAL_DISCOVERY_STATE = {
  status: 'idle', // 'idle' | 'loading' | 'success' | 'empty' | 'error'
  matches: [],
  searchRadiusKm: DEFAULT_SEARCH_RADIUS_KM,
  distanceType: 'approximate_straight_line',
  message: '',
  errorMessage: '',
  searchedInputKey: null,
  wasInvalidated: false,
};

/**
 * Manages asynchronous nearby NGO discovery for the rescue reporting workflow.
 * Protects against stale callbacks, duplicate concurrent requests, A->B->A revival,
 * and unmount/StrictMode leaks.
 */
export function useNgoDiscovery(
  { animalLocation, species, condition, urgency, radiusKm = DEFAULT_SEARCH_RADIUS_KM },
  discoveryService = discoverNearbyNgos,
) {
  const [state, setState] = useState(INITIAL_DISCOVERY_STATE);
  const [highlightedNgoId, setHighlightedNgoId] = useState(null);

  const currentInputKey = buildDiscoveryInputKey({
    animalLocation,
    species,
    condition,
    urgency,
    radiusKm,
  });

  const [prevInputKey, setPrevInputKey] = useState(currentInputKey);

  // Immediately drop previous search state on input change (prevents A -> B -> A revival).
  if (prevInputKey !== currentInputKey) {
    setPrevInputKey(currentInputKey);
    if (
      state.searchedInputKey !== null ||
      state.status !== 'idle' ||
      state.matches.length > 0 ||
      highlightedNgoId !== null
    ) {
      setState({
        ...INITIAL_DISCOVERY_STATE,
        wasInvalidated: state.searchedInputKey !== null,
      });
      setHighlightedNgoId(null);
    }
  }

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const isLoadingRef = useRef(false);
  const activeRequestKeyRef = useRef(null);
  const currentInputKeyRef = useRef(currentInputKey);

  useEffect(() => {
    currentInputKeyRef.current = currentInputKey;
    // Invalidate any in-flight request from an earlier input key.
    if (activeRequestKeyRef.current !== null && activeRequestKeyRef.current !== currentInputKey) {
      requestIdRef.current += 1;
      isLoadingRef.current = false;
      activeRequestKeyRef.current = null;
    }
  }, [currentInputKey]);

  useEffect(() => {
    isMountedRef.current = true;
    const activeRequestIdRef = requestIdRef;
    return () => {
      isMountedRef.current = false;
      activeRequestIdRef.current += 1;
      isLoadingRef.current = false;
      activeRequestKeyRef.current = null;
    };
  }, []);

  const eligibility = evaluateDiscoveryEligibility({
    animalLocation,
    species,
    condition,
    urgency,
    radiusKm,
  });

  const isInvalidated = state.wasInvalidated && state.status === 'idle';

  const resetDiscovery = useCallback(() => {
    requestIdRef.current += 1;
    isLoadingRef.current = false;
    activeRequestKeyRef.current = null;
    setHighlightedNgoId(null);
    setState(INITIAL_DISCOVERY_STATE);
  }, []);

  const searchNearbyNgos = useCallback(async () => {
    if (!eligibility.isEligible) {
      return;
    }

    if (isLoadingRef.current && activeRequestKeyRef.current === currentInputKey) {
      return;
    }

    requestIdRef.current += 1;
    const requestId = requestIdRef.current;
    const requestKey = currentInputKey;

    isLoadingRef.current = true;
    activeRequestKeyRef.current = requestKey;
    setHighlightedNgoId(null);
    setState({
      status: 'loading',
      matches: [],
      searchRadiusKm: radiusKm,
      distanceType: 'approximate_straight_line',
      message: 'Searching simulated rescue organizations near confirmed animal location...',
      errorMessage: '',
      searchedInputKey: requestKey,
      wasInvalidated: false,
    });

    try {
      const payload = buildSafeDiscoveryPayload({
        animalLocation,
        species,
        condition,
        urgency,
        radiusKm,
      });

      const response = await discoveryService(payload);

      if (
        !isMountedRef.current ||
        requestId !== requestIdRef.current ||
        currentInputKeyRef.current !== requestKey
      ) {
        return;
      }

      isLoadingRef.current = false;
      activeRequestKeyRef.current = null;

      if (response?.status === DISCOVERY_RESULT_STATUSES.MATCHES_FOUND) {
        setState({
          status: 'success',
          matches: Array.isArray(response.matches) ? response.matches : [],
          searchRadiusKm: response.searchRadiusKm ?? radiusKm,
          distanceType: response.distanceType || 'approximate_straight_line',
          message: response.message || '',
          errorMessage: '',
          searchedInputKey: requestKey,
          wasInvalidated: false,
        });
        return;
      }

      if (response?.status === DISCOVERY_RESULT_STATUSES.NO_MATCHES) {
        setState({
          status: 'empty',
          matches: [],
          searchRadiusKm: response.searchRadiusKm ?? radiusKm,
          distanceType: response.distanceType || 'approximate_straight_line',
          message: response.message || 'No simulated NGOs matched within this radius.',
          errorMessage: '',
          searchedInputKey: requestKey,
          wasInvalidated: false,
        });
        return;
      }

      setState({
        status: 'error',
        matches: [],
        searchRadiusKm: radiusKm,
        distanceType: 'approximate_straight_line',
        message: '',
        errorMessage:
          response?.message || 'Unable to complete nearby NGO discovery for the current inputs.',
        searchedInputKey: requestKey,
        wasInvalidated: false,
      });
    } catch (error) {
      if (
        !isMountedRef.current ||
        requestId !== requestIdRef.current ||
        currentInputKeyRef.current !== requestKey
      ) {
        return;
      }

      isLoadingRef.current = false;
      activeRequestKeyRef.current = null;
      setState({
        status: 'error',
        matches: [],
        searchRadiusKm: radiusKm,
        distanceType: 'approximate_straight_line',
        message: '',
        errorMessage:
          error?.message || 'An unexpected error occurred while searching simulated NGOs.',
        searchedInputKey: requestKey,
        wasInvalidated: false,
      });
    }
  }, [
    animalLocation,
    condition,
    currentInputKey,
    discoveryService,
    eligibility.isEligible,
    radiusKm,
    species,
    urgency,
  ]);

  return {
    status: state.status,
    isLoading: state.status === 'loading',
    matches: state.matches,
    searchRadiusKm: state.searchRadiusKm,
    distanceType: state.distanceType,
    message: state.message,
    errorMessage: state.errorMessage,
    isInvalidated,
    eligibility,
    highlightedNgoId,
    setHighlightedNgoId,
    searchNearbyNgos,
    resetDiscovery,
  };
}
