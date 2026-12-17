import { LOCATION_MODES } from '../data/rescueConstants';
import { validateRescueForm } from '../utils/rescueValidation';

const MOCK_SUBMISSION_DELAY_MS = 650;

// Feature-local memory store only. Intentionally cleared on page reload and never written to browser storage.
const inMemoryRescueRequests = [];

function generateRescueId() {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }

  return `rescue-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/**
 * Simulates submitting an animal rescue request asynchronously.
 * Designed with an async contract so a real HTTP client can replace this later.
 *
 * @param {object} data
 * @returns {Promise<object>}
 */
export async function createRescueRequest(data) {
  const validationErrors = validateRescueForm(data);
  if (Object.keys(validationErrors).length > 0) {
    const error = new Error('Please review the highlighted rescue form fields.');
    error.validationErrors = validationErrors;
    throw error;
  }

  await new Promise((resolve) => {
    setTimeout(resolve, MOCK_SUBMISSION_DELAY_MS);
  });

  const timestamp = new Date().toISOString();
  const safePhotos = Array.isArray(data.photos)
    ? data.photos.map((photo) => ({
        id: photo.id,
        name: sanitizeText(photo.name),
        type: sanitizeText(photo.type),
        size: Number(photo.size) || 0,
      }))
    : [];

  const locationMode = data.location?.mode || LOCATION_MODES.MANUAL;
  const isGpsMode = locationMode === LOCATION_MODES.GPS;

  const rescueRecord = {
    rescueId: generateRescueId(),
    reporterUserId: null,
    animalId: null,
    assignedNgoId: null,
    species: sanitizeText(data.species),
    condition: sanitizeText(data.condition),
    injuryDescription: sanitizeText(data.injuryDescription),
    additionalObservations: sanitizeText(data.additionalObservations),
    urgency: sanitizeText(data.urgency),
    photos: safePhotos,
    location: {
      mode: locationMode,
      latitude: isGpsMode ? data.location.latitude : null,
      longitude: isGpsMode ? data.location.longitude : null,
      accuracyMeters: isGpsMode ? (data.location.accuracyMeters ?? null) : null,
      capturedAt: isGpsMode ? data.location.capturedAt : null,
      locality: sanitizeText(data.location?.locality),
      address: sanitizeText(data.location?.address),
      landmark: sanitizeText(data.location?.landmark),
      city: sanitizeText(data.location?.city),
      animalLocationConfirmed: isGpsMode ? Boolean(data.location?.animalLocationConfirmed) : false,
    },
    reporterContact: {
      name: sanitizeText(data.reporterContact?.name),
      phone: sanitizeText(data.reporterContact?.phone),
      email: sanitizeText(data.reporterContact?.email),
    },
    status: 'reported',
    createdAt: timestamp,
    updatedAt: timestamp,
  };

  inMemoryRescueRequests.push(rescueRecord);

  return {
    ...rescueRecord,
    isDemoSubmission: true,
  };
}
