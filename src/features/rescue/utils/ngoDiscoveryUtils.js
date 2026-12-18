import {
  CONDITION_OPTIONS,
  DEFAULT_SEARCH_RADIUS_KM,
  LOCATION_MODES,
  NGO_AVAILABILITY_STATUSES,
  SPECIES_OPTIONS,
  URGENCY_OPTIONS,
} from '../data/rescueConstants';
import { isValidSearchRadiusKm } from './ngoMatching';
import { isValidLatitude, isValidLongitude } from './rescueValidation';

const VALID_URGENCY_VALUES = new Set(URGENCY_OPTIONS.map((option) => option.value));

export const DISCOVERY_SORT_OPTIONS = {
  RECOMMENDED: 'recommended',
  NEAREST: 'nearest',
};

export const DISCOVERY_AVAILABILITY_FILTERS = {
  ALL: 'all',
  AVAILABLE_ONLY: 'available_only',
  AVAILABLE_OR_LIMITED: 'available_or_limited',
};

export const DISCOVERY_VIEW_MODES = {
  LIST: 'list',
  MAP: 'map',
  BOTH: 'both',
};

/**
 * Evaluates whether the current rescue form state satisfies M3B NGO discovery prerequisites.
 * Never invents coordinates or reads reporter personal details.
 */
export function evaluateDiscoveryEligibility({
  animalLocation,
  species,
  condition,
  urgency,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
} = {}) {
  const mode = animalLocation?.mode;

  if (mode === LOCATION_MODES.MANUAL) {
    return {
      isEligible: false,
      reasonCode: 'manual_no_coordinates',
      missingFields: [],
      message:
        'Radius-based NGO discovery requires confirmed coordinates. Switch Section D to GPS or Map selection to discover nearby organizations, or continue submitting your manual report directly.',
    };
  }

  if (mode !== LOCATION_MODES.GPS && mode !== LOCATION_MODES.MAP) {
    return {
      isEligible: false,
      reasonCode: 'coordinates_missing',
      missingFields: [],
      message: 'Select GPS or Interactive Map in Section D to provide coordinates for discovery.',
    };
  }

  const lat = animalLocation?.latitude;
  const lng = animalLocation?.longitude;

  if (!isValidLatitude(lat) || !isValidLongitude(lng)) {
    return {
      isEligible: false,
      reasonCode: 'coordinates_missing',
      missingFields: [],
      message:
        mode === LOCATION_MODES.GPS
          ? 'Capture GPS coordinates in Section D to enable nearby NGO discovery.'
          : 'Select a point on the map or enter valid coordinates in Section D to enable nearby NGO discovery.',
    };
  }

  if (animalLocation?.animalLocationConfirmed !== true) {
    return {
      isEligible: false,
      reasonCode: 'location_unconfirmed',
      missingFields: [],
      message:
        'Confirm that the captured or selected coordinates represent the animal’s location in Section D before searching nearby NGOs.',
    };
  }

  const missingFields = [];
  if (!SPECIES_OPTIONS.includes(species)) missingFields.push('species');
  if (!CONDITION_OPTIONS.includes(condition)) missingFields.push('condition');
  if (!VALID_URGENCY_VALUES.has(urgency)) missingFields.push('urgency');

  if (missingFields.length > 0) {
    return {
      isEligible: false,
      reasonCode: 'missing_report_fields',
      missingFields,
      message: `Select the animal ${missingFields.join(', ')} above before searching nearby NGOs.`,
    };
  }

  if (!isValidSearchRadiusKm(radiusKm)) {
    return {
      isEligible: false,
      reasonCode: 'invalid_radius',
      missingFields: [],
      message: 'Choose a valid search radius between 1 km and 50 km.',
    };
  }

  return {
    isEligible: true,
    reasonCode: 'eligible',
    missingFields: [],
    message: '',
  };
}

/**
 * Deterministic key representing all discovery-affecting inputs.
 * Any change in this key invalidates previous NGO discovery results.
 */
export function buildDiscoveryInputKey({
  animalLocation,
  species,
  condition,
  urgency,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
} = {}) {
  const mode = animalLocation?.mode ?? '';
  const lat = isValidLatitude(animalLocation?.latitude) ? animalLocation.latitude : null;
  const lng = isValidLongitude(animalLocation?.longitude) ? animalLocation.longitude : null;
  const confirmed = animalLocation?.animalLocationConfirmed === true;

  return JSON.stringify([
    mode,
    lat,
    lng,
    confirmed,
    species || '',
    condition || '',
    urgency || '',
    radiusKm,
  ]);
}

/**
 * Strips all non-discovery properties before passing inputs to the discovery service.
 */
export function buildSafeDiscoveryPayload({
  animalLocation,
  species,
  condition,
  urgency,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
} = {}) {
  return {
    animalLocation: {
      mode: animalLocation?.mode ?? LOCATION_MODES.MANUAL,
      latitude: isValidLatitude(animalLocation?.latitude) ? animalLocation.latitude : null,
      longitude: isValidLongitude(animalLocation?.longitude) ? animalLocation.longitude : null,
      animalLocationConfirmed: animalLocation?.animalLocationConfirmed === true,
    },
    species,
    condition,
    urgency,
    radiusKm,
  };
}

/**
 * Applies presentation-only filters and sorting without mutating the source matches array.
 */
export function filterAndSortNgoMatches(
  matches,
  {
    emergencyOnly = false,
    availabilityFilter = DISCOVERY_AVAILABILITY_FILTERS.ALL,
    sortBy = DISCOVERY_SORT_OPTIONS.RECOMMENDED,
  } = {},
) {
  if (!Array.isArray(matches)) return [];

  const filtered = matches.filter((ngo) => {
    if (!ngo) return false;
    if (emergencyOnly && ngo.emergencySupport !== true) return false;

    if (
      availabilityFilter === DISCOVERY_AVAILABILITY_FILTERS.AVAILABLE_ONLY &&
      ngo.availabilityStatus !== NGO_AVAILABILITY_STATUSES.AVAILABLE
    ) {
      return false;
    }

    if (
      availabilityFilter === DISCOVERY_AVAILABILITY_FILTERS.AVAILABLE_OR_LIMITED &&
      ngo.availabilityStatus !== NGO_AVAILABILITY_STATUSES.AVAILABLE &&
      ngo.availabilityStatus !== NGO_AVAILABILITY_STATUSES.LIMITED
    ) {
      return false;
    }

    return true;
  });

  if (sortBy === DISCOVERY_SORT_OPTIONS.NEAREST) {
    return [...filtered].sort((a, b) => {
      if (a.distanceKm !== b.distanceKm) {
        return a.distanceKm - b.distanceKm;
      }
      return String(a.ngoId).localeCompare(String(b.ngoId));
    });
  }

  return filtered;
}

export function getAvailabilityDisplayInfo(status) {
  switch (status) {
    case NGO_AVAILABILITY_STATUSES.AVAILABLE:
      return {
        label: 'Simulated available',
        isUncertain: false,
        badgeClass: 'border-sage/45 bg-sage-tint text-pine',
      };
    case NGO_AVAILABILITY_STATUSES.LIMITED:
      return {
        label: 'Simulated limited availability',
        isUncertain: false,
        badgeClass: 'border-amber-dark/45 bg-amber/20 text-ink',
      };
    case NGO_AVAILABILITY_STATUSES.UNKNOWN:
      return {
        label: 'Availability unknown',
        isUncertain: true,
        badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
      };
    default:
      return {
        label: 'Availability unverified',
        isUncertain: true,
        badgeClass: 'border-slate-300 bg-slate-100 text-slate-800',
      };
  }
}

/**
 * Pure controllable async discovery state controller for deterministic Node.js lifecycle tests
 * (mirrors the exact request-ID, input-key, A->B->A, and unmount guards in useNgoDiscovery).
 */
export function createNgoDiscoverySession(discoveryService) {
  let state = {
    status: 'idle',
    isLoading: false,
    matches: [],
    errorMessage: '',
    highlightedNgoId: null,
    wasInvalidated: false,
    searchedInputKey: null,
    searchRadiusKm: DEFAULT_SEARCH_RADIUS_KM,
  };

  let mounted = true;
  let requestId = 0;
  let isLoadingRef = false;
  let activeRequestKey = null;
  let currentInputs = {
    animalLocation: null,
    species: '',
    condition: '',
    urgency: '',
    radiusKm: DEFAULT_SEARCH_RADIUS_KM,
  };
  let currentInputKey = buildDiscoveryInputKey(currentInputs);

  function setInputs(nextInputs) {
    currentInputs = nextInputs;
    const nextKey = buildDiscoveryInputKey(nextInputs);
    if (nextKey !== currentInputKey) {
      currentInputKey = nextKey;
      requestId += 1;
      isLoadingRef = false;
      activeRequestKey = null;
      if (state.searchedInputKey !== null || state.status !== 'idle' || state.matches.length > 0) {
        state = {
          ...state,
          status: 'idle',
          isLoading: false,
          matches: [],
          errorMessage: '',
          highlightedNgoId: null,
          wasInvalidated: state.searchedInputKey !== null,
          searchedInputKey: null,
        };
      }
    }
  }

  function reset() {
    requestId += 1;
    isLoadingRef = false;
    activeRequestKey = null;
    state = {
      status: 'idle',
      isLoading: false,
      matches: [],
      errorMessage: '',
      highlightedNgoId: null,
      wasInvalidated: false,
      searchedInputKey: null,
      searchRadiusKm: DEFAULT_SEARCH_RADIUS_KM,
    };
  }

  function destroy() {
    mounted = false;
    requestId += 1;
    isLoadingRef = false;
    activeRequestKey = null;
  }

  async function search() {
    const eligibility = evaluateDiscoveryEligibility(currentInputs);
    if (!eligibility.isEligible) return;
    if (isLoadingRef && activeRequestKey === currentInputKey) return;

    requestId += 1;
    const myRequestId = requestId;
    const myRequestKey = currentInputKey;

    isLoadingRef = true;
    activeRequestKey = myRequestKey;
    state = {
      ...state,
      status: 'loading',
      isLoading: true,
      matches: [],
      errorMessage: '',
      highlightedNgoId: null,
      wasInvalidated: false,
      searchedInputKey: myRequestKey,
      searchRadiusKm: currentInputs.radiusKm ?? DEFAULT_SEARCH_RADIUS_KM,
    };

    try {
      const response = await discoveryService(buildSafeDiscoveryPayload(currentInputs));
      if (!mounted || myRequestId !== requestId || currentInputKey !== myRequestKey) {
        return;
      }

      isLoadingRef = false;
      activeRequestKey = null;

      if (response?.status === 'matches_found') {
        state = {
          ...state,
          status: 'success',
          isLoading: false,
          matches: Array.isArray(response.matches) ? response.matches : [],
          errorMessage: '',
        };
      } else if (response?.status === 'no_matches') {
        state = {
          ...state,
          status: 'empty',
          isLoading: false,
          matches: [],
          errorMessage: '',
        };
      } else {
        state = {
          ...state,
          status: 'error',
          isLoading: false,
          matches: [],
          errorMessage: response?.message || 'Discovery failed.',
        };
      }
    } catch (error) {
      if (!mounted || myRequestId !== requestId || currentInputKey !== myRequestKey) {
        return;
      }
      isLoadingRef = false;
      activeRequestKey = null;
      state = {
        ...state,
        status: 'error',
        isLoading: false,
        matches: [],
        errorMessage: error?.message || 'Discovery failed.',
      };
    }
  }

  return {
    setInputs,
    search,
    reset,
    destroy,
    getSnapshot: () => ({ ...state }),
  };
}
