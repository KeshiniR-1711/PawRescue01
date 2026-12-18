import {
  DEFAULT_SEARCH_RADIUS_KM,
  DISCOVERY_RESULT_STATUSES,
} from '../data/rescueConstants';
import { matchNearbyNgos } from '../utils/ngoMatching';

const MOCK_DISCOVERY_DELAY_MS = 250;

/**
 * Strips any non-discovery properties (such as reporter gpsReading, address strings,
 * contact details, photos, or descriptions) before matching.
 */
function pickDiscoveryLocation(animalLocation) {
  if (!animalLocation || typeof animalLocation !== 'object') {
    return null;
  }

  return {
    mode: animalLocation.mode,
    latitude: animalLocation.latitude,
    longitude: animalLocation.longitude,
    animalLocationConfirmed: animalLocation.animalLocationConfirmed,
  };
}

/**
 * Asynchronously discovers simulated NGOs near a confirmed animal location.
 * Designed so a real backend API client can replace this implementation in later milestones.
 *
 * Result contract:
 * {
 *   status: 'matches_found' | 'no_matches' | 'coordinates_required' | 'location_unconfirmed' | 'invalid_parameters',
 *   matches: Array<object>,
 *   searchRadiusKm: number,
 *   distanceType: 'approximate_straight_line',
 *   isMock: true,
 *   message: string
 * }
 *
 * @param {object} params
 * @param {object} params.animalLocation
 * @param {string} params.species
 * @param {string} params.condition
 * @param {string} params.urgency
 * @param {number} [params.radiusKm=10]
 * @returns {Promise<object>}
 */
export async function discoverNearbyNgos({
  animalLocation,
  species,
  condition,
  urgency,
  radiusKm = DEFAULT_SEARCH_RADIUS_KM,
} = {}) {
  const sanitizedLocation = pickDiscoveryLocation(animalLocation);

  await new Promise((resolve) => {
    setTimeout(resolve, MOCK_DISCOVERY_DELAY_MS);
  });

  const evaluation = matchNearbyNgos({
    animalLocation: sanitizedLocation,
    species,
    condition,
    urgency,
    radiusKm,
  });

  return {
    status: evaluation.status || DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS,
    matches: evaluation.matches || [],
    searchRadiusKm: evaluation.searchRadiusKm,
    distanceType: 'approximate_straight_line',
    isMock: true,
    message: evaluation.message,
  };
}
