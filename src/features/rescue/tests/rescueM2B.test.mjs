import assert from 'node:assert/strict';
import { createServer } from 'vite';

/**
 * Reproducible feature-local verification suite for M2B Interactive Map & Location Model.
 * Run from repository root: node src/features/rescue/tests/rescueM2B.test.mjs
 */
async function runRescueM2BTests() {
  const server = await createServer({
    root: '.',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const { validateRescueForm } = await server.ssrLoadModule(
      '/src/features/rescue/utils/rescueValidation.js',
    );
    const { createRescueRequest } = await server.ssrLoadModule(
      '/src/features/rescue/services/rescueService.js',
    );

    function createBasePayload(locationOverrides = {}) {
      return {
        species: 'Cat',
        condition: 'Trapped',
        injuryDescription: 'Fictional cat trapped near drainage grate beside walkway.',
        additionalObservations: 'Alert and vocal.',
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
          name: 'Taylor Reed',
          phone: '555-0144-000',
          email: 'taylor.demo@example.test',
        },
        accuracyConfirmed: true,
      };
    }

    // 1. Manual location submission & payload normalization
    const manualRecord = await createRescueRequest(createBasePayload());
    assert.equal(manualRecord.status, 'reported');
    assert.equal(manualRecord.reporterUserId, null);
    assert.equal(manualRecord.animalId, null);
    assert.equal(manualRecord.assignedNgoId, null);
    assert.equal(manualRecord.location.mode, 'manual');
    assert.equal(manualRecord.location.latitude, null);
    assert.equal(manualRecord.location.longitude, null);
    assert.equal(manualRecord.location.accuracyMeters, null);
    assert.equal(manualRecord.location.capturedAt, null);
    assert.equal(manualRecord.location.gpsReading, null);
    assert.equal(manualRecord.location.animalLocationConfirmed, false);

    // 2. GPS location submission with matching gpsReading
    const gpsReading = {
      latitude: 12.3456,
      longitude: 76.5432,
      accuracyMeters: 18,
      capturedAt: '2026-12-18T00:30:00.000Z',
    };
    const gpsRecord = await createRescueRequest(
      createBasePayload({
        mode: 'gps',
        ...gpsReading,
        gpsReading,
        locality: '',
        address: '',
        city: '',
        landmark: '',
        animalLocationConfirmed: true,
      }),
    );
    assert.equal(gpsRecord.location.mode, 'gps');
    assert.equal(gpsRecord.location.latitude, 12.3456);
    assert.equal(gpsRecord.location.longitude, 76.5432);
    assert.equal(gpsRecord.location.accuracyMeters, 18);
    assert.deepEqual(gpsRecord.location.gpsReading, gpsReading);
    assert.equal(gpsRecord.location.animalLocationConfirmed, true);

    // 3. Map selection with no GPS reading (gpsReading: null)
    const mapNoGpsPayload = createBasePayload({
      mode: 'map',
      latitude: 12.35,
      longitude: 76.55,
      accuracyMeters: null,
      capturedAt: null,
      gpsReading: null,
      locality: 'North Gate',
      address: '',
      city: 'Sampleville',
      landmark: '',
      animalLocationConfirmed: true,
    });
    assert.deepEqual(validateRescueForm(mapNoGpsPayload), {});
    const mapNoGpsRecord = await createRescueRequest(mapNoGpsPayload);
    assert.equal(mapNoGpsRecord.location.mode, 'map');
    assert.equal(mapNoGpsRecord.location.latitude, 12.35);
    assert.equal(mapNoGpsRecord.location.longitude, 76.55);
    assert.equal(mapNoGpsRecord.location.accuracyMeters, null);
    assert.equal(mapNoGpsRecord.location.capturedAt, null);
    assert.equal(mapNoGpsRecord.location.gpsReading, null);
    assert.equal(mapNoGpsRecord.location.animalLocationConfirmed, true);

    // 4. Map selection with a distinct original GPS reading
    const mapWithDistinctGpsPayload = createBasePayload({
      mode: 'map',
      latitude: 12.3612,
      longitude: 76.5598,
      accuracyMeters: null,
      capturedAt: null,
      gpsReading,
      locality: '',
      address: '',
      city: '',
      landmark: '',
      animalLocationConfirmed: true,
    });
    assert.deepEqual(validateRescueForm(mapWithDistinctGpsPayload), {});
    const mapDistinctRecord = await createRescueRequest(mapWithDistinctGpsPayload);
    assert.equal(mapDistinctRecord.location.mode, 'map');
    assert.equal(mapDistinctRecord.location.latitude, 12.3612);
    assert.equal(mapDistinctRecord.location.longitude, 76.5598);
    assert.equal(mapDistinctRecord.location.accuracyMeters, null);
    assert.equal(mapDistinctRecord.location.capturedAt, null);
    assert.deepEqual(mapDistinctRecord.location.gpsReading, gpsReading);

    // 5. Valid zero-valued coordinates in map mode
    const zeroMapPayload = createBasePayload({
      mode: 'map',
      latitude: 0,
      longitude: 0,
      accuracyMeters: null,
      capturedAt: null,
      gpsReading: null,
      locality: '',
      address: '',
      city: '',
      landmark: '',
      animalLocationConfirmed: true,
    });
    assert.deepEqual(validateRescueForm(zeroMapPayload), {});
    const zeroMapRecord = await createRescueRequest(zeroMapPayload);
    assert.equal(zeroMapRecord.location.latitude, 0);
    assert.equal(zeroMapRecord.location.longitude, 0);

    // 6. Invalid coordinate rejection
    const invalidCoordsPayload = createBasePayload({
      mode: 'map',
      latitude: -95,
      longitude: 185,
      accuracyMeters: null,
      capturedAt: null,
      animalLocationConfirmed: true,
    });
    assert.ok(validateRescueForm(invalidCoordsPayload).mapCoordinates);
    await assert.rejects(() => createRescueRequest(invalidCoordsPayload));

    // 7. Missing location confirmation rejection in map mode
    const unconfirmedMapPayload = createBasePayload({
      mode: 'map',
      latitude: 12.35,
      longitude: 76.55,
      accuracyMeters: null,
      capturedAt: null,
      animalLocationConfirmed: false,
    });
    assert.ok(validateRescueForm(unconfirmedMapPayload).animalLocationConfirmed);
    await assert.rejects(() => createRescueRequest(unconfirmedMapPayload));

    // 8. Invalid GPS accuracy rejection
    const negativeAccPayload = createBasePayload({
      mode: 'gps',
      latitude: 12.3456,
      longitude: 76.5432,
      accuracyMeters: -5,
      capturedAt: '2026-12-18T00:30:00.000Z',
      gpsReading: {
        latitude: 12.3456,
        longitude: 76.5432,
        accuracyMeters: -5,
        capturedAt: '2026-12-18T00:30:00.000Z',
      },
      animalLocationConfirmed: true,
    });
    assert.ok(validateRescueForm(negativeAccPayload).gpsCoordinates);
    await assert.rejects(() => createRescueRequest(negativeAccPayload));

    // 9. Rejection of stale GPS accuracy in map mode
    const staleAccMapPayload = createBasePayload({
      mode: 'map',
      latitude: 12.35,
      longitude: 76.55,
      accuracyMeters: 25,
      capturedAt: null,
      gpsReading,
      animalLocationConfirmed: true,
    });
    assert.ok(validateRescueForm(staleAccMapPayload).mapCoordinates);
    await assert.rejects(() => createRescueRequest(staleAccMapPayload));

    // 10. Rejection of stale coordinates in manual mode
    const staleManualPayload = createBasePayload({
      mode: 'manual',
      latitude: 12.35,
      longitude: 76.55,
      accuracyMeters: null,
      capturedAt: null,
      gpsReading,
    });
    assert.ok(validateRescueForm(staleManualPayload).gpsCoordinates);
    await assert.rejects(() => createRescueRequest(staleManualPayload));

    console.log('M2B reproducible unit tests passed (10/10 scenarios).');
  } finally {
    await server.close();
  }
}

runRescueM2BTests();
