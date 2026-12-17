import {
  ADOPTION_ELIGIBILITY_STATUS,
  ADOPTION_LISTING_STATUS,
  AGE_UNIT,
} from '../data/adoptionConstants';
import { MOCK_ADOPTION_LISTINGS } from '../data/mockAdoptionListings';
import { MOCK_ANIMALS } from '../data/mockAnimals';
import { MOCK_NGOS } from '../data/mockNgos';

const SIMULATED_DELAY_MS = 160;

const ANIMAL_BY_ID = new Map(MOCK_ANIMALS.map((animal) => [animal.animalId, animal]));
const NGO_BY_ID = new Map(MOCK_NGOS.map((ngo) => [ngo.ngoId, ngo]));

function wait(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function getAgeInYears(age, ageUnit) {
  if (typeof age !== 'number' || Number.isNaN(age) || age < 0) return null;
  return ageUnit === AGE_UNIT.MONTHS ? age / 12 : age;
}

function matchesAgeGroup(animal, ageGroup) {
  if (!ageGroup) return true;
  const ageYears = getAgeInYears(animal.age, animal.ageUnit);
  if (ageYears === null) return false;

  switch (ageGroup) {
    case 'under_1':
      return ageYears < 1;
    case '1_to_3':
      return ageYears >= 1 && ageYears < 3;
    case '3_to_7':
      return ageYears >= 3 && ageYears < 7;
    case '7_plus':
      return ageYears >= 7;
    default:
      return true;
  }
}

function matchesCareRequirement(listing, careRequirement) {
  if (!careRequirement || careRequirement === 'all') return true;
  const hasSpecialCare = Boolean(listing.specialCareRequirements?.trim());
  if (careRequirement === 'special') return hasSpecialCare;
  if (careRequirement === 'standard') return !hasSpecialCare;
  return true;
}

function matchesSearchQuery(item, query) {
  if (!query) return true;
  const normalized = query.trim().toLowerCase();
  if (!normalized) return true;

  const { animal, ngo } = item;
  const searchableFields = [
    item.title,
    item.description,
    item.temperament,
    item.specialCareRequirements,
    animal.name,
    animal.species,
    animal.breed ?? 'Not specified',
    ngo.name,
    ngo.city,
    ngo.state,
  ];

  return searchableFields.some(
    (field) => typeof field === 'string' && field.toLowerCase().includes(normalized),
  );
}

/**
 * Joins AdoptionListing records with referenced Animal and NGO records and
 * enforces public visibility rules (available listing + eligible animal).
 */
function getPublicJoinedListings() {
  return MOCK_ADOPTION_LISTINGS.reduce((acc, listing) => {
    const animal = ANIMAL_BY_ID.get(listing.animalId);
    const ngo = NGO_BY_ID.get(listing.ngoId ?? animal?.ngoId);

    const isPubliclyAvailable =
      listing.status === ADOPTION_LISTING_STATUS.AVAILABLE &&
      animal?.adoptionEligibilityStatus === ADOPTION_ELIGIBILITY_STATUS.ELIGIBLE &&
      Boolean(ngo);

    if (isPubliclyAvailable) {
      acc.push({
        ...listing,
        animal,
        ngo,
      });
    }

    return acc;
  }, []);
}

/**
 * Fetches publicly available adoption listings matching optional filters.
 * @param {Object} [filters]
 * @returns {Promise<Array>}
 */
export async function getAdoptionListings(filters = {}) {
  await wait(SIMULATED_DELAY_MS);

  const {
    search = '',
    species = '',
    breed = '',
    ageGroup = '',
    gender = '',
    location = '',
    ngoId = '',
    careRequirement = 'all',
  } = filters;

  const publicListings = getPublicJoinedListings();

  return publicListings.filter((item) => {
    const { animal, ngo } = item;

    if (!matchesSearchQuery(item, search)) return false;

    if (species && animal.species.toLowerCase() !== species.toLowerCase()) {
      return false;
    }

    if (breed) {
      const normalizedBreed = animal.breed?.trim() || 'Not specified';
      if (normalizedBreed.toLowerCase() !== breed.toLowerCase()) {
        return false;
      }
    }

    if (!matchesAgeGroup(animal, ageGroup)) return false;

    if (gender && animal.gender !== gender) return false;

    if (location && ngo.city.toLowerCase() !== location.toLowerCase()) {
      return false;
    }

    if (ngoId && ngo.ngoId !== ngoId) return false;

    if (!matchesCareRequirement(item, careRequirement)) return false;

    return true;
  });
}

/**
 * Returns filter dropdown options derived exclusively from publicly available listings.
 * @returns {Promise<{species: string[], breeds: string[], locations: string[], ngos: Array<{ngoId: string, name: string, city: string}>}>}
 */
export async function getAdoptionFilterOptions() {
  await wait(60);

  const publicListings = getPublicJoinedListings();
  const speciesSet = new Set();
  const breedSet = new Set();
  const locationSet = new Set();
  const ngoMap = new Map();

  for (const item of publicListings) {
    speciesSet.add(item.animal.species);
    breedSet.add(item.animal.breed?.trim() || 'Not specified');
    locationSet.add(item.ngo.city);
    if (!ngoMap.has(item.ngo.ngoId)) {
      ngoMap.set(item.ngo.ngoId, {
        ngoId: item.ngo.ngoId,
        name: item.ngo.name,
        city: item.ngo.city,
      });
    }
  }

  return {
    species: Array.from(speciesSet).sort((a, b) => a.localeCompare(b)),
    breeds: Array.from(breedSet).sort((a, b) => a.localeCompare(b)),
    locations: Array.from(locationSet).sort((a, b) => a.localeCompare(b)),
    ngos: Array.from(ngoMap.values()).sort((a, b) => a.name.localeCompare(b.name)),
  };
}
