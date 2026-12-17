import {
  CONDITION_OPTIONS,
  COORDINATE_BOUNDS,
  LOCATION_MODES,
  PHOTO_CONSTRAINTS,
  SPECIES_OPTIONS,
  TEXT_LIMITS,
  URGENCY_OPTIONS,
} from '../data/rescueConstants';

const VALID_URGENCY_VALUES = new Set(URGENCY_OPTIONS.map((option) => option.value));
const VALID_LOCATION_MODES = new Set(Object.values(LOCATION_MODES));
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_CHARS_PATTERN = /^[0-9+\-()\s]+$/;

export function isValidLatitude(value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= COORDINATE_BOUNDS.minLatitude &&
    value <= COORDINATE_BOUNDS.maxLatitude
  );
}

export function isValidLongitude(value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    value >= COORDINATE_BOUNDS.minLongitude &&
    value <= COORDINATE_BOUNDS.maxLongitude
  );
}

export function isValidAccuracy(value) {
  return (
    value === null ||
    value === undefined ||
    (typeof value === 'number' && Number.isFinite(value) && value >= 0)
  );
}

export function isValidIsoTimestamp(value) {
  return typeof value === 'string' && value.trim().length > 0 && !Number.isNaN(Date.parse(value));
}

export function isValidGpsReading(reading) {
  if (!reading || typeof reading !== 'object') return false;
  return (
    isValidLatitude(reading.latitude) &&
    isValidLongitude(reading.longitude) &&
    isValidAccuracy(reading.accuracyMeters) &&
    isValidIsoTimestamp(reading.capturedAt)
  );
}

/**
 * Validates a single selected image file against format and size constraints.
 * @param {File} file
 * @returns {string} Error message, or empty string when valid.
 */
export function validatePhotoFile(file) {
  if (!file) return 'Invalid file selection.';

  if (!PHOTO_CONSTRAINTS.acceptedMimeTypes.includes(file.type)) {
    return `"${file.name}" is not a supported format. Please choose ${PHOTO_CONSTRAINTS.acceptedExtensionsLabel} images only.`;
  }

  if (file.size > PHOTO_CONSTRAINTS.maxSizeBytes) {
    return `"${file.name}" exceeds the ${PHOTO_CONSTRAINTS.maxSizeLabel} per-image size limit.`;
  }

  return '';
}

/**
 * Returns consistent Tailwind classes for form inputs, selects, and textareas.
 * @param {boolean} hasError
 * @returns {string}
 */
export function getFieldControlClasses(hasError) {
  return [
    'w-full rounded-xl border bg-white px-4 py-2.5 text-sm text-ink placeholder:text-muted/70 transition-colors',
    'focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-1',
    hasError
      ? 'border-red-600 focus:border-red-600'
      : 'border-sage/40 hover:border-sage focus:border-pine',
  ].join(' ');
}

/**
 * Formats byte sizes into a concise readable string.
 * @param {number} bytes
 * @returns {string}
 */
export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates the full rescue reporting form state.
 * Returns an object keyed by field name with human-readable error strings.
 * @param {object} values
 * @returns {Record<string, string>}
 */
export function validateRescueForm(values) {
  const safeValues = values && typeof values === 'object' ? values : {};
  const errors = {};

  if (!SPECIES_OPTIONS.includes(safeValues.species)) {
    errors.species = 'Please select the animal species.';
  }

  if (!CONDITION_OPTIONS.includes(safeValues.condition)) {
    errors.condition = 'Please select the animal condition.';
  }

  const description = (safeValues.injuryDescription || '').trim();
  if (!description) {
    errors.injuryDescription = 'Please describe the animal injury or condition.';
  } else if (description.length < TEXT_LIMITS.injuryDescriptionMin) {
    errors.injuryDescription = `Please provide at least ${TEXT_LIMITS.injuryDescriptionMin} characters so responders have useful context.`;
  } else if (description.length > TEXT_LIMITS.injuryDescriptionMax) {
    errors.injuryDescription = `Description must not exceed ${TEXT_LIMITS.injuryDescriptionMax} characters.`;
  }

  const observations = (safeValues.additionalObservations || '').trim();
  if (observations.length > TEXT_LIMITS.additionalObservationsMax) {
    errors.additionalObservations = `Observations must not exceed ${TEXT_LIMITS.additionalObservationsMax} characters.`;
  }

  if (!VALID_URGENCY_VALUES.has(safeValues.urgency)) {
    errors.urgency = 'Please select an urgency level.';
  }

  const photos = Array.isArray(safeValues.photos) ? safeValues.photos : [];
  if (photos.length > PHOTO_CONSTRAINTS.maxCount) {
    errors.photos = `You can attach up to ${PHOTO_CONSTRAINTS.maxCount} images.`;
  } else {
    const invalidPhoto = photos.find(
      (photo) =>
        !photo ||
        !PHOTO_CONSTRAINTS.acceptedMimeTypes.includes(photo.type) ||
        !Number.isFinite(Number(photo.size)) ||
        Number(photo.size) > PHOTO_CONSTRAINTS.maxSizeBytes,
    );
    if (invalidPhoto) {
      errors.photos = `All attached images must be ${PHOTO_CONSTRAINTS.acceptedExtensionsLabel} and at most ${PHOTO_CONSTRAINTS.maxSizeLabel} each.`;
    }
  }

  const location = safeValues.location && typeof safeValues.location === 'object'
    ? safeValues.location
    : {};
  const locationMode = location.mode || LOCATION_MODES.MANUAL;

  const locality = (location.locality || '').trim();
  const address = (location.address || '').trim();
  const landmark = (location.landmark || '').trim();
  const city = (location.city || '').trim();

  if (!VALID_LOCATION_MODES.has(locationMode)) {
    errors.locationMode = 'Please select a valid location reporting method.';
  } else if (locationMode === LOCATION_MODES.GPS) {
    if (!isValidLatitude(location.latitude) || !isValidLongitude(location.longitude)) {
      errors.gpsCoordinates =
        'Please capture valid GPS coordinates or choose another location method.';
    } else if (!isValidAccuracy(location.accuracyMeters)) {
      errors.gpsCoordinates =
        'Captured GPS accuracy must be a valid non-negative number.';
    } else if (!isValidIsoTimestamp(location.capturedAt)) {
      errors.gpsCoordinates =
        'Captured GPS timestamp is invalid. Please capture location again.';
    } else if (
      !isValidGpsReading(location.gpsReading) ||
      location.gpsReading.latitude !== location.latitude ||
      location.gpsReading.longitude !== location.longitude ||
      (location.gpsReading.accuracyMeters ?? null) !== (location.accuracyMeters ?? null) ||
      location.gpsReading.capturedAt !== location.capturedAt
    ) {
      errors.gpsCoordinates =
        'GPS coordinates must match the captured browser GPS reading.';
    }

    if (!location.animalLocationConfirmed) {
      errors.animalLocationConfirmed =
        "Please confirm that the captured GPS coordinates represent the animal's location.";
    }
  } else if (locationMode === LOCATION_MODES.MAP) {
    if (!isValidLatitude(location.latitude) || !isValidLongitude(location.longitude)) {
      errors.mapCoordinates =
        'Please select a valid animal location on the map or enter valid coordinates.';
    } else if (location.accuracyMeters !== null && location.accuracyMeters !== undefined) {
      errors.mapCoordinates =
        'Manually selected map coordinates must not carry a GPS accuracy estimate.';
    } else if (location.capturedAt !== null && location.capturedAt !== undefined) {
      errors.mapCoordinates =
        'Manually selected map coordinates must not carry a GPS capture timestamp.';
    }

    if (location.gpsReading !== null && location.gpsReading !== undefined) {
      if (!isValidGpsReading(location.gpsReading)) {
        errors.mapCoordinates = 'Stored GPS reference reading is invalid.';
      }
    }

    if (!location.animalLocationConfirmed) {
      errors.animalLocationConfirmed =
        "Please confirm that the selected map coordinates represent the animal's location.";
    }
  } else {
    const hasStaleCoordinateData = [
      location.latitude,
      location.longitude,
      location.accuracyMeters,
      location.capturedAt,
      location.gpsReading,
    ].some((val) => val !== null && val !== undefined);

    if (hasStaleCoordinateData) {
      errors.gpsCoordinates =
        'Manual location mode must not retain GPS or map coordinate data.';
    }

    if (!locality) {
      errors.locality = 'Please enter the area or locality.';
    }
    if (!address) {
      errors.address = 'Please enter a street or approximate address.';
    }
    if (!city) {
      errors.city = 'Please enter the city.';
    }
  }

  if (locality.length > TEXT_LIMITS.locationFieldMax) {
    errors.locality = `Area or locality must not exceed ${TEXT_LIMITS.locationFieldMax} characters.`;
  }
  if (address.length > TEXT_LIMITS.locationFieldMax) {
    errors.address = `Address must not exceed ${TEXT_LIMITS.locationFieldMax} characters.`;
  }
  if (landmark.length > TEXT_LIMITS.locationFieldMax) {
    errors.landmark = `Landmark must not exceed ${TEXT_LIMITS.locationFieldMax} characters.`;
  }
  if (city.length > TEXT_LIMITS.locationFieldMax) {
    errors.city = `City must not exceed ${TEXT_LIMITS.locationFieldMax} characters.`;
  }

  const reporterName = (safeValues.reporterContact?.name || '').trim();
  if (!reporterName) {
    errors.reporterName = 'Please enter a contact name (use a fictional name for demo testing).';
  } else if (reporterName.length < 2) {
    errors.reporterName = 'Name must be at least 2 characters.';
  } else if (reporterName.length > TEXT_LIMITS.reporterNameMax) {
    errors.reporterName = `Name must not exceed ${TEXT_LIMITS.reporterNameMax} characters.`;
  }

  const rawPhone = (safeValues.reporterContact?.phone || '').trim();
  const digitsOnly = rawPhone.replace(/\D/g, '');
  if (!rawPhone) {
    errors.reporterPhone = 'Please enter a contact number (use a fictional number for demo testing).';
  } else if (
    !PHONE_ALLOWED_CHARS_PATTERN.test(rawPhone) ||
    digitsOnly.length < 7 ||
    digitsOnly.length > 15
  ) {
    errors.reporterPhone = 'Enter a valid phone number containing 7 to 15 digits.';
  }

  const email = (safeValues.reporterContact?.email || '').trim();
  if (email && !EMAIL_PATTERN.test(email)) {
    errors.reporterEmail = 'Enter a valid email address or leave this field blank.';
  }

  if (!safeValues.accuracyConfirmed) {
    errors.accuracyConfirmed =
      'Please confirm that the information provided is accurate to your knowledge.';
  }

  return errors;
}
