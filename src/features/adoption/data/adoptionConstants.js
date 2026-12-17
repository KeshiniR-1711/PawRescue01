export const HEALTH_STATUS = {
  UNKNOWN: 'unknown',
  INJURED: 'injured',
  UNDER_TREATMENT: 'under_treatment',
  RECOVERING: 'recovering',
  RECOVERED: 'recovered',
  STABLE: 'stable',
};

export const VACCINATION_STATUS = {
  UNKNOWN: 'unknown',
  NOT_VACCINATED: 'not_vaccinated',
  PARTIALLY_VACCINATED: 'partially_vaccinated',
  VACCINATED: 'vaccinated',
};

export const STERILIZATION_STATUS = {
  UNKNOWN: 'unknown',
  NOT_STERILIZED: 'not_sterilized',
  STERILIZED: 'sterilized',
};

export const ADOPTION_ELIGIBILITY_STATUS = {
  NOT_ASSESSED: 'not_assessed',
  NOT_ELIGIBLE: 'not_eligible',
  ELIGIBLE: 'eligible',
};

export const ANIMAL_GENDER = {
  MALE: 'male',
  FEMALE: 'female',
  UNKNOWN: 'unknown',
};

export const AGE_UNIT = {
  MONTHS: 'months',
  YEARS: 'years',
};

export const ADOPTION_LISTING_STATUS = {
  DRAFT: 'draft',
  AVAILABLE: 'available',
  RESERVED: 'reserved',
  ADOPTED: 'adopted',
  WITHDRAWN: 'withdrawn',
};

export const HEALTH_STATUS_LABELS = {
  [HEALTH_STATUS.UNKNOWN]: 'Unknown',
  [HEALTH_STATUS.INJURED]: 'Injured',
  [HEALTH_STATUS.UNDER_TREATMENT]: 'Under Treatment',
  [HEALTH_STATUS.RECOVERING]: 'Recovering',
  [HEALTH_STATUS.RECOVERED]: 'Recovered',
  [HEALTH_STATUS.STABLE]: 'Stable',
};

export const VACCINATION_STATUS_LABELS = {
  [VACCINATION_STATUS.UNKNOWN]: 'Unknown',
  [VACCINATION_STATUS.NOT_VACCINATED]: 'Not Vaccinated',
  [VACCINATION_STATUS.PARTIALLY_VACCINATED]: 'Partially Vaccinated',
  [VACCINATION_STATUS.VACCINATED]: 'Vaccinated',
};

export const STERILIZATION_STATUS_LABELS = {
  [STERILIZATION_STATUS.UNKNOWN]: 'Unknown',
  [STERILIZATION_STATUS.NOT_STERILIZED]: 'Not Sterilized',
  [STERILIZATION_STATUS.STERILIZED]: 'Sterilized',
};

export const ADOPTION_ELIGIBILITY_LABELS = {
  [ADOPTION_ELIGIBILITY_STATUS.NOT_ASSESSED]: 'Not Assessed',
  [ADOPTION_ELIGIBILITY_STATUS.NOT_ELIGIBLE]: 'Not Eligible',
  [ADOPTION_ELIGIBILITY_STATUS.ELIGIBLE]: 'Eligible',
};

export const ANIMAL_GENDER_LABELS = {
  [ANIMAL_GENDER.MALE]: 'Male',
  [ANIMAL_GENDER.FEMALE]: 'Female',
  [ANIMAL_GENDER.UNKNOWN]: 'Unknown',
};

export const ADOPTION_LISTING_STATUS_LABELS = {
  [ADOPTION_LISTING_STATUS.DRAFT]: 'Draft',
  [ADOPTION_LISTING_STATUS.AVAILABLE]: 'Available',
  [ADOPTION_LISTING_STATUS.RESERVED]: 'Reserved',
  [ADOPTION_LISTING_STATUS.ADOPTED]: 'Adopted',
  [ADOPTION_LISTING_STATUS.WITHDRAWN]: 'Withdrawn',
};

export const AGE_GROUP_OPTIONS = [
  { value: 'under_1', label: 'Under 1 year' },
  { value: '1_to_3', label: '1–3 years' },
  { value: '3_to_7', label: '3–7 years' },
  { value: '7_plus', label: '7+ years' },
];

export const CARE_REQUIREMENT_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'standard', label: 'Standard Care' },
  { value: 'special', label: 'Special Care Needs' },
];

export const INITIAL_ADOPTION_FILTERS = {
  search: '',
  species: '',
  breed: '',
  ageGroup: '',
  gender: '',
  location: '',
  ngoId: '',
  careRequirement: 'all',
};

/**
 * Resolves an enum value against a label map without fabricating missing states.
 * @param {Record<string, string>} labelMap
 * @param {string|null|undefined} value
 * @param {string} [fallback='Unknown']
 * @returns {string}
 */
export function getStatusLabel(labelMap, value, fallback = 'Unknown') {
  if (!value || typeof value !== 'string') return fallback;
  return labelMap[value] ?? fallback;
}

/**
 * Formats an animal breed honestly, returning "Not specified" when missing.
 * @param {string|null|undefined} breed
 * @returns {string}
 */
export function formatAnimalBreed(breed) {
  if (!breed || typeof breed !== 'string' || !breed.trim()) {
    return 'Not specified';
  }
  return breed.trim();
}

/**
 * Formats an animal age and unit cleanly.
 * @param {number|null|undefined} age
 * @param {string|null|undefined} ageUnit
 * @returns {string}
 */
export function formatAnimalAge(age, ageUnit) {
  if (typeof age !== 'number' || Number.isNaN(age) || age < 0 || !ageUnit) {
    return 'Unknown';
  }
  const normalizedUnit = ageUnit === AGE_UNIT.MONTHS ? 'month' : 'year';
  return `${age} ${normalizedUnit}${age === 1 ? '' : 's'}`;
}
