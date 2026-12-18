import { MOCK_NGOS } from '../data/mockNgos';
import {
  CONDITION_OPTIONS,
  CONDITION_TO_RESCUE_TYPE,
  DEFAULT_SEARCH_RADIUS_KM,
  DISCOVERY_RESULT_STATUSES,
  LOCATION_MODES,
  MAX_SEARCH_RADIUS_KM,
  NGO_AVAILABILITY_STATUSES,
  SPECIES_OPTIONS,
  URGENCY_OPTIONS,
} from '../data/rescueConstants';
import { calculateDistanceKm } from './geoUtils';
import { isValidLatitude, isValidLongitude } from './rescueValidation';

const VALID_URGENCY_VALUES = new Set(URGENCY_OPTIONS.map((option) => option.value));
const URGENT_LEVELS = new Set(['High', 'Critical']);

function describeSimulatedAvailability(status) {
  switch (status) {
    case NGO_AVAILABILITY_STATUSES.AVAILABLE:
      return {
        isUncertain: false,
        note: 'Simulated status: Available (demo data only, not live operational availability).',
      };
    case NGO_AVAILABILITY_STATUSES.LIMITED:
      return {
        isUncertain: false,
        note: 'Simulated status: Limited capacity (demo data only, not live operational availability).',
      };
    case NGO_AVAILABILITY_STATUSES.UNKNOWN:
      return {
        isUncertain: true,
        note: 'Simulated status: Availability unknown — contact confirmation would be required in production.',
      };
    default:
      return {
        isUncertain: true,
        note: 'Simulated status: Availability unverified.',
      };
  }
}

export function isValidSearchRadiusKm(radiusKm) {
  return (
    typeof radiusKm === 'number' &&
    Number.isFinite(radiusKm) &&
    radiusKm > 0 &&
    radiusKm <= MAX_SEARCH_RADIUS_KM
  );
}

/**
 * Resolves the confirmed animal location for coordinate-based discovery.
 * Intentionally ignores reporter gpsReading, address text, and any personal details.
 *
 * @param {object} animalLocation
 * @returns {{ ok: boolean, status?: string, message?: string, latitude?: number, longitude?: number }}
 */
export function resolveAnimalDiscoveryLocation(animalLocation) {
  if (!animalLocation || typeof animalLocation !== 'object') {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.COORDINATES_REQUIRED,
      message:
        'Confirmed animal coordinates are required for radius-based NGO discovery.',
    };
  }

  const mode = animalLocation.mode;

  if (mode === LOCATION_MODES.MANUAL) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.COORDINATES_REQUIRED,
      message:
        'Manual location entries do not include coordinates for straight-line radius matching. Capture GPS or select a point on the map to search by distance.',
    };
  }

  if (mode !== LOCATION_MODES.GPS && mode !== LOCATION_MODES.MAP) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: 'Unsupported location mode provided for NGO discovery.',
    };
  }

  const { latitude, longitude, animalLocationConfirmed } = animalLocation;

  if (
    latitude === null ||
    latitude === undefined ||
    longitude === null ||
    longitude === undefined
  ) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.COORDINATES_REQUIRED,
      message:
        'Confirmed animal coordinates are required before searching nearby NGOs.',
    };
  }

  if (!isValidLatitude(latitude) || !isValidLongitude(longitude)) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: 'Animal coordinates must be valid finite latitude and longitude numbers.',
    };
  }

  if (animalLocationConfirmed !== true) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.LOCATION_UNCONFIRMED,
      message:
        'Please confirm that the selected GPS or map coordinates represent the animal’s location before searching nearby NGOs.',
    };
  }

  return {
    ok: true,
    latitude,
    longitude,
  };
}

/**
 * Deterministic NGO matching and sorting engine.
 * Never mutates the input NGO collection.
 *
 * @param {object} params
 * @param {object} params.animalLocation
 * @param {string} params.species
 * @param {string} params.condition
 * @param {string} params.urgency
 * @param {number} [params.radiusKm=10]
 * @param {readonly object[]} [params.ngos=MOCK_NGOS]
 */
export function matchNearbyNgos({
  animalLocation,
  species,
  condition,
  urgency,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
  ngos = MOCK_NGOS,
} = {}) {
  const locationCheck = resolveAnimalDiscoveryLocation(animalLocation);
  if (!locationCheck.ok) {
    return {
      ok: false,
      status: locationCheck.status,
      message: locationCheck.message,
      matches: [],
      searchRadiusKm: isValidSearchRadiusKm(radiusKm) ? radiusKm : DEFAULT_SEARCH_RADIUS_KM,
    };
  }

  if (!isValidSearchRadiusKm(radiusKm)) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: `Search radius must be a positive number up to ${MAX_SEARCH_RADIUS_KM} km.`,
      matches: [],
      searchRadiusKm: radiusKm,
    };
  }

  if (!SPECIES_OPTIONS.includes(species)) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: 'A valid animal species is required for NGO matching.',
      matches: [],
      searchRadiusKm: radiusKm,
    };
  }

  if (!CONDITION_OPTIONS.includes(condition) || !CONDITION_TO_RESCUE_TYPE[condition]) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: 'A valid animal condition is required for NGO matching.',
      matches: [],
      searchRadiusKm: radiusKm,
    };
  }

  if (!VALID_URGENCY_VALUES.has(urgency)) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: 'A valid urgency level is required for NGO matching.',
      matches: [],
      searchRadiusKm: radiusKm,
    };
  }

  if (!Array.isArray(ngos)) {
    return {
      ok: false,
      status: DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
      message: 'Invalid NGO dataset provided.',
      matches: [],
      searchRadiusKm: radiusKm,
    };
  }

  const requiredRescueType = CONDITION_TO_RESCUE_TYPE[condition];
  const prioritizeEmergency = URGENT_LEVELS.has(urgency);
  const { latitude: animalLat, longitude: animalLng } = locationCheck;

  const matched = [];

  for (const ngo of ngos) {
    if (!ngo || ngo.isActive !== true) continue;
    if (ngo.availabilityStatus === NGO_AVAILABILITY_STATUSES.UNAVAILABLE) continue;
    if (!Array.isArray(ngo.supportedSpecies) || !ngo.supportedSpecies.includes(species)) continue;
    if (
      !Array.isArray(ngo.supportedRescueTypes) ||
      !ngo.supportedRescueTypes.includes(requiredRescueType)
    ) {
      continue;
    }
    if (
      typeof ngo.serviceRadiusKm !== 'number' ||
      !Number.isFinite(ngo.serviceRadiusKm) ||
      ngo.serviceRadiusKm <= 0
    ) {
      continue;
    }
    if (!isValidLatitude(ngo.latitude) || !isValidLongitude(ngo.longitude)) continue;

    const distanceKm = calculateDistanceKm(animalLat, animalLng, ngo.latitude, ngo.longitude);

    if (distanceKm > radiusKm || distanceKm > ngo.serviceRadiusKm) {
      continue;
    }

    const availability = describeSimulatedAvailability(ngo.availabilityStatus);

    matched.push({
      ngoId: ngo.ngoId,
      name: ngo.name,
      description: ngo.description,
      locality: ngo.locality,
      city: ngo.city,
      latitude: ngo.latitude,
      longitude: ngo.longitude,
      serviceRadiusKm: ngo.serviceRadiusKm,
      distanceKm,
      distanceType: 'approximate_straight_line',
      availabilityStatus: ngo.availabilityStatus,
      availabilityIsUncertain: availability.isUncertain,
      availabilityNote: availability.note,
      emergencySupport: Boolean(ngo.emergencySupport),
      supportedSpecies: [...ngo.supportedSpecies],
      supportedRescueTypes: [...ngo.supportedRescueTypes],
      matchedCapabilities: {
        species,
        condition,
        requiredRescueType,
        emergencyPrioritized: prioritizeEmergency && Boolean(ngo.emergencySupport),
      },
      isMock: Boolean(ngo.isMock),
    });
  }

  matched.sort((a, b) => {
    if (prioritizeEmergency && a.emergencySupport !== b.emergencySupport) {
      return a.emergencySupport ? -1 : 1;
    }
    if (a.distanceKm !== b.distanceKm) {
      return a.distanceKm - b.distanceKm;
    }
    return String(a.ngoId).localeCompare(String(b.ngoId));
  });

  if (matched.length === 0) {
    return {
      ok: true,
      status: DISCOVERY_RESULT_STATUSES.NO_MATCHES,
      message: `No simulated NGOs matched ${species} (${condition}) within ${radiusKm} km straight-line distance.`,
      matches: [],
      searchRadiusKm: radiusKm,
    };
  }

  return {
    ok: true,
    status: DISCOVERY_RESULT_STATUSES.MATCHES_FOUND,
    message: `Found ${matched.length} simulated NGO${matched.length === 1 ? '' : 's'} within ${radiusKm} km straight-line distance.`,
    matches: matched,
    searchRadiusKm: radiusKm,
  };
}
