import { EARTH_RADIUS_KM } from '../data/rescueConstants';
import { isValidLatitude, isValidLongitude } from './rescueValidation';

function toRadians(degrees) {
  return (degrees * Math.PI) / 180;
}

/**
 * Calculates the approximate straight-line (great-circle) Haversine distance in kilometres
 * between two WGS84 coordinate pairs. Not a road route, driving distance, or travel-time estimate.
 *
 * Throws RangeError if any coordinate is null, undefined, non-numeric, NaN, Infinity,
 * or outside [-90, 90] latitude / [-180, 180] longitude. Numeric 0 is valid.
 *
 * @param {number} latitude1
 * @param {number} longitude1
 * @param {number} latitude2
 * @param {number} longitude2
 * @returns {number} Distance in kilometres (full precision for filtering and sorting)
 */
export function calculateDistanceKm(latitude1, longitude1, latitude2, longitude2) {
  if (!isValidLatitude(latitude1) || !isValidLatitude(latitude2)) {
    throw new RangeError('Latitude values must be finite numbers between -90 and 90.');
  }

  if (!isValidLongitude(longitude1) || !isValidLongitude(longitude2)) {
    throw new RangeError('Longitude values must be finite numbers between -180 and 180.');
  }

  if (latitude1 === latitude2 && longitude1 === longitude2) {
    return 0;
  }

  const deltaLat = toRadians(latitude2 - latitude1);
  const deltaLon = toRadians(longitude2 - longitude1);
  const lat1Rad = toRadians(latitude1);
  const lat2Rad = toRadians(latitude2);

  const haversine =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(deltaLon / 2) ** 2;
  const clampedHaversine = Math.min(1, Math.max(0, haversine));

  const centralAngle =
    2 * Math.atan2(Math.sqrt(clampedHaversine), Math.sqrt(1 - clampedHaversine));
  return EARTH_RADIUS_KM * centralAngle;
}

/**
 * Rounds an approximate straight-line distance for UI display only.
 * @param {number} distanceKm
 * @param {number} [decimals=1]
 * @returns {string}
 */
export function formatApproximateDistanceKm(distanceKm, decimals = 1) {
  if (typeof distanceKm !== 'number' || !Number.isFinite(distanceKm) || distanceKm < 0) {
    return '';
  }
  return `${distanceKm.toFixed(decimals)} km`;
}
