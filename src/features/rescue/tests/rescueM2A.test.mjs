import assert from 'node:assert/strict';
import { createServer } from 'vite';

/**
 * Reproducible feature-local verification suite for M2A GPS Location Capture.
 * Run from repository root: node src/features/rescue/tests/rescueM2A.test.mjs
 */
async function runRescueM2ATests() {
  const server = await createServer({
    root: '.',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const {
      isValidAccuracy,
      isValidIsoTimestamp,
      isValidLatitude,
      isValidLongitude,
      validateRescueForm,
    } = await server.ssrLoadModule('/src/features/rescue/utils/rescueValidation.js');

    const { createRescueRequest } = await server.ssrLoadModule(
      '/src/features/rescue/services/rescueService.js',
    );

    const { mapGeolocationError, normalizeCapturedPosition } = await server.ssrLoadModule(
      '/src/features/rescue/hooks/useGeolocation.js',
    );

    function createBasePayload(locationOverrides = {}) {
      return {
        species: 'Dog',
        condition: 'Injured',
        injuryDescription: 'Stray dog with injured front paw near crossing.',
        additionalObservations: 'Calm temperament.',
        urgency: 'High',
        photos: [],
        location: {
          mode: 'manual',
          latitude: null,
          longitude: null,
          accuracyMeters: null,
          capturedAt: null,
          gpsReading: null,
          locality: 'Demo District',
          address: '100 Sample Lane',
          landmark: 'Near Central Park',
          city: 'Sampleville',
          animalLocationConfirmed: false,
          ...locationOverrides,
        },
        reporterContact: {
          name: 'Alex Morgan',
          phone: '555-0199-000',
          email: 'alex.demo@example.test',
        },
        accuracyConfirmed: true,
      };
    }

    // 1. Zero-valued and boundary coordinates
    assert.equal(isValidLatitude(0), true);
    assert.equal(isValidLongitude(0), true);
    assert.equal(isValidLatitude(-90), true);
    assert.equal(isValidLatitude(90), true);
    assert.equal(isValidLongitude(-180), true);
    assert.equal(isValidLongitude(180), true);

    // 2. Invalid coordinates, accuracy, and timestamps
    assert.equal(isValidLatitude(90.1), false);
    assert.equal(isValidLatitude(-90.1), false);
    assert.equal(isValidLatitude(Number.NaN), false);
    assert.equal(isValidLatitude('0'), false);
    assert.equal(isValidLongitude(180.1), false);
    assert.equal(isValidLongitude(-180.1), false);
    assert.equal(isValidAccuracy(-1), false);
    assert.equal(isValidAccuracy(0), true);
    assert.equal(isValidAccuracy(null), true);
    assert.equal(isValidIsoTimestamp('not-a-date'), false);
    assert.equal(isValidIsoTimestamp('2026-12-18T00:10:00.000Z'), true);

    // 3. Geolocation error mapping & position normalization
    assert.equal(mapGeolocationError({ code: 1 }).code, 'permission_denied');
    assert.equal(mapGeolocationError({ code: 2 }).code, 'position_unavailable');
    assert.equal(mapGeolocationError({ code: 3 }).code, 'timeout');
    assert.equal(mapGeolocationError({ code: 99 }).code, 'unknown');

    const normalizedZero = normalizeCapturedPosition({
      coords: { latitude: 0, longitude: 0, accuracy: 12.34 },
      timestamp: 1797533400000,
    });
    assert.equal(normalizedZero?.latitude, 0);
    assert.equal(normalizedZero?.longitude, 0);
    assert.equal(normalizedZero?.accuracyMeters, 12.3);

    assert.equal(
      normalizeCapturedPosition({
        coords: { latitude: 95, longitude: 10, accuracy: 10 },
        timestamp: Date.now(),
      }),
      null,
    );

    // 4. Valid zero-valued GPS submission
    const zeroGpsPayload = createBasePayload({
      mode: 'gps',
      latitude: 0,
      longitude: 0,
      accuracyMeters: 0,
      capturedAt: '2026-12-18T00:10:00.000Z',
      gpsReading: {
        latitude: 0,
        longitude: 0,
        accuracyMeters: 0,
        capturedAt: '2026-12-18T00:10:00.000Z',
      },
      locality: '',
      address: '',
      city: '',
      landmark: '',
      animalLocationConfirmed: true,
    });
    assert.deepEqual(validateRescueForm(zeroGpsPayload), {});
    const zeroGpsResult = await createRescueRequest(zeroGpsPayload);
    assert.equal(zeroGpsResult.status, 'reported');
    assert.equal(zeroGpsResult.reporterUserId, null);
    assert.equal(zeroGpsResult.animalId, null);
    assert.equal(zeroGpsResult.assignedNgoId, null);
    assert.equal(zeroGpsResult.location.mode, 'gps');
    assert.equal(zeroGpsResult.location.latitude, 0);
    assert.equal(zeroGpsResult.location.longitude, 0);
    assert.equal(zeroGpsResult.location.accuracyMeters, 0);
    assert.equal(zeroGpsResult.location.animalLocationConfirmed, true);

    // 5. Reject missing animalLocationConfirmed in GPS mode
    const unconfirmedGpsPayload = createBasePayload({
      mode: 'gps',
      latitude: 12.3456,
      longitude: 76.5432,
      accuracyMeters: 25,
      capturedAt: '2026-12-18T00:10:00.000Z',
      animalLocationConfirmed: false,
    });
    assert.ok(validateRescueForm(unconfirmedGpsPayload).animalLocationConfirmed);
    await assert.rejects(() => createRescueRequest(unconfirmedGpsPayload));

    // 6. Reject stale GPS data in manual mode
    const staleManualPayload = createBasePayload({
      mode: 'manual',
      latitude: 12.3456,
      longitude: 76.5432,
      accuracyMeters: 15,
      capturedAt: '2026-12-18T00:10:00.000Z',
    });
    assert.ok(validateRescueForm(staleManualPayload).gpsCoordinates);
    await assert.rejects(() => createRescueRequest(staleManualPayload));

    // 7. Reject invalid coordinates in service
    const badCoordsPayload = createBasePayload({
      mode: 'gps',
      latitude: 120,
      longitude: 76.5432,
      accuracyMeters: 10,
      capturedAt: '2026-12-18T00:10:00.000Z',
      animalLocationConfirmed: true,
    });
    assert.ok(validateRescueForm(badCoordsPayload).gpsCoordinates);
    await assert.rejects(() => createRescueRequest(badCoordsPayload));

    // 8. Valid manual submission
    const manualResult = await createRescueRequest(createBasePayload());
    assert.equal(manualResult.location.mode, 'manual');
    assert.equal(manualResult.location.latitude, null);
    assert.equal(manualResult.location.longitude, null);
    assert.equal(manualResult.location.accuracyMeters, null);
    assert.equal(manualResult.location.capturedAt, null);
    assert.equal(manualResult.location.animalLocationConfirmed, false);

    console.log('M2A reproducible unit tests passed (8/8 checks).');
  } finally {
    await server.close();
  }
}

runRescueM2ATests();
