export const SPECIES_OPTIONS = ['Dog', 'Cat', 'Bird', 'Cow', 'Other'];

export const CONDITION_OPTIONS = [
  'Injured',
  'Sick',
  'Abandoned',
  'Trapped',
  'Distressed',
  'Other',
];

export const URGENCY_OPTIONS = [
  {
    value: 'Low',
    badge: 'Level 1 · Low',
    description:
      'Animal appears stable, alert, and away from immediate traffic or environmental hazards.',
  },
  {
    value: 'Medium',
    badge: 'Level 2 · Medium',
    description:
      'Visible limp, mild distress, or abandonment needing timely attention without acute danger.',
  },
  {
    value: 'High',
    badge: 'Level 3 · High',
    description:
      'Significant injury, trapped animal, or unsafe surroundings requiring prompt intervention.',
  },
  {
    value: 'Critical',
    badge: 'Level 4 · Critical',
    description:
      'Life-threatening emergency such as heavy bleeding, collapse, or immediate traffic danger.',
  },
];

export const PHOTO_CONSTRAINTS = {
  maxCount: 3,
  maxSizeBytes: 5 * 1024 * 1024,
  maxSizeLabel: '5 MB',
  acceptedMimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
  acceptedExtensionsLabel: 'JPEG, PNG, or WebP',
};

export const TEXT_LIMITS = {
  injuryDescriptionMin: 10,
  injuryDescriptionMax: 500,
  additionalObservationsMax: 300,
  locationFieldMax: 120,
  reporterNameMax: 80,
};

export const LOCATION_MODES = {
  MANUAL: 'manual',
  GPS: 'gps',
  MAP: 'map',
};

export const DEFAULT_MAP_VIEWPORT = {
  latitude: 0,
  longitude: 0,
  zoom: 2,
  focusedZoom: 15,
  label: 'Default demonstration viewport (0.0000, 0.0000)',
};

export const OSM_TILE_CONFIG = {
  url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a> contributors',
  maxZoom: 19,
};

export const GPS_CAPTURE_OPTIONS = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 0,
};

export const GPS_POOR_ACCURACY_THRESHOLD_METERS = 100;

export const COORDINATE_BOUNDS = {
  minLatitude: -90,
  maxLatitude: 90,
  minLongitude: -180,
  maxLongitude: 180,
};

export const EARTH_RADIUS_KM = 6371;

export const SEARCH_RADIUS_OPTIONS_KM = [5, 10, 25, 50];

export const DEFAULT_SEARCH_RADIUS_KM = 10;

export const MAX_SEARCH_RADIUS_KM = 50;

export const NGO_AVAILABILITY_STATUSES = {
  AVAILABLE: 'available',
  LIMITED: 'limited',
  UNAVAILABLE: 'unavailable',
  UNKNOWN: 'unknown',
};

export const RESCUE_TYPE_CODES = {
  INJURY_TRAUMA: 'injury_trauma',
  MEDICAL_CARE: 'medical_care',
  ABANDONED_CARE: 'abandoned_care',
  TRAP_EXTRACTION: 'trap_extraction',
  DISTRESS_BEHAVIORAL: 'distress_behavioral',
  GENERAL_RESCUE: 'general_rescue',
};

export const CONDITION_TO_RESCUE_TYPE = {
  Injured: RESCUE_TYPE_CODES.INJURY_TRAUMA,
  Sick: RESCUE_TYPE_CODES.MEDICAL_CARE,
  Abandoned: RESCUE_TYPE_CODES.ABANDONED_CARE,
  Trapped: RESCUE_TYPE_CODES.TRAP_EXTRACTION,
  Distressed: RESCUE_TYPE_CODES.DISTRESS_BEHAVIORAL,
  Other: RESCUE_TYPE_CODES.GENERAL_RESCUE,
};

export const DISCOVERY_RESULT_STATUSES = {
  MATCHES_FOUND: 'matches_found',
  NO_MATCHES: 'no_matches',
  COORDINATES_REQUIRED: 'coordinates_required',
  LOCATION_UNCONFIRMED: 'location_unconfirmed',
  INVALID_PARAMETERS: 'invalid_parameters',
};

export const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Describe the Animal',
    description:
      'Select the species, observed condition, and urgency level so responders understand the situation.',
  },
  {
    step: '02',
    title: 'Attach Photos & Location',
    description:
      'Add up to 3 clear photos (previewed locally only) and report the animal location via GPS, interactive map, or manual entry.',
  },
  {
    step: '03',
    title: 'Demo Submission Summary',
    description:
      'Receive a simulated reference ID and confirmation screen while backend NGO dispatch is in development.',
  },
];

export const SAFETY_GUIDELINES = [
  'Keep a safe distance—frightened, injured, or cornered animals may bite or scratch unpredictably.',
  'Do not attempt to handle aggressive animals, large livestock, or wildlife without trained responders.',
  'Stay clear of active roadways when observing or photographing an animal in traffic.',
  'If an animal poses an immediate danger to people or itself, contact local authorities directly.',
];
