import assert from 'node:assert/strict';
import { createServer } from 'vite';

/**
 * Reproducible feature-local verification suite for M3A Nearby NGO Discovery Foundation.
 * Run from repository root: node src/features/rescue/tests/rescueM3A.test.mjs
 */
async function runRescueM3ATests() {
  const server = await createServer({
    root: '.',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const { MOCK_NGOS } = await server.ssrLoadModule('/src/features/rescue/data/mockNgos.js');
    const { DISCOVERY_RESULT_STATUSES, NGO_AVAILABILITY_STATUSES, RESCUE_TYPE_CODES } =
      await server.ssrLoadModule('/src/features/rescue/data/rescueConstants.js');
    const { calculateDistanceKm, formatApproximateDistanceKm } = await server.ssrLoadModule(
      '/src/features/rescue/utils/geoUtils.js',
    );
    const { isValidLatitude, isValidLongitude } = await server.ssrLoadModule(
      '/src/features/rescue/utils/rescueValidation.js',
    );
    const { matchNearbyNgos } = await server.ssrLoadModule(
      '/src/features/rescue/utils/ngoMatching.js',
    );
    const { discoverNearbyNgos } = await server.ssrLoadModule(
      '/src/features/rescue/services/ngoDiscoveryService.js',
    );

    const datasetSnapshotBefore = JSON.stringify(MOCK_NGOS);

    // Verify mock dataset count & flags
    assert.ok(MOCK_NGOS.length >= 10, 'Expected at least 10 fictional mock NGOs');
    assert.equal(Object.isFrozen(MOCK_NGOS), true);
    assert.equal(
      MOCK_NGOS.every((ngo) => ngo.isMock === true),
      true,
    );

    // 1. Identical coordinates return zero distance
    assert.equal(calculateDistanceKm(13.0067, 80.2565, 13.0067, 80.2565), 0);

    // 2. Known reference distance within tolerance (1 deg latitude = 6371 * pi / 180 ≈ 111.1949 km)
    const oneDegreeLatKm = calculateDistanceKm(0, 0, 1, 0);
    assert.ok(Math.abs(oneDegreeLatKm - 111.1949) < 0.01);
    assert.equal(formatApproximateDistanceKm(oneDegreeLatKm, 1), '111.2 km');

    // 3. Valid zero coordinates
    assert.equal(calculateDistanceKm(0, 0, 0, 0), 0);
    assert.ok(Math.abs(calculateDistanceKm(0, 0, 0, 1) - 111.1949) < 0.01);

    // 4. Invalid latitude and longitude
    assert.throws(() => calculateDistanceKm(90.01, 0, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm(-90.01, 0, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm(0, 180.01, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm(0, -180.01, 0, 0), RangeError);

    // 5. Null, undefined, and empty coordinate rejection
    assert.throws(() => calculateDistanceKm(null, 0, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm(0, undefined, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm('', 0, 0, 0), RangeError);

    // 6. NaN and Infinity rejection
    assert.throws(() => calculateDistanceKm(Number.NaN, 0, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm(0, Number.POSITIVE_INFINITY, 0, 0), RangeError);
    assert.throws(() => calculateDistanceKm(0, 0, Number.NEGATIVE_INFINITY, 0), RangeError);

    // 7. International date line crossing (1 deg longitude apart across +/-180 at lat 10)
    const datelineKm = calculateDistanceKm(10, 179.5, 10, -179.5);
    assert.ok(datelineKm > 105 && datelineKm < 115, `Unexpected dateline distance: ${datelineKm}`);

    // 8. NGO distance sorting (Low urgency sorts strictly by distance)
    const lowUrgencyResult = matchNearbyNgos({
      animalLocation: {
        mode: 'gps',
        latitude: 13.025,
        longitude: 80.26,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 25,
    });
    assert.equal(lowUrgencyResult.status, DISCOVERY_RESULT_STATUSES.MATCHES_FOUND);
    assert.ok(lowUrgencyResult.matches.length >= 2);
    for (let i = 1; i < lowUrgencyResult.matches.length; i += 1) {
      assert.ok(lowUrgencyResult.matches[i].distanceKm >= lowUrgencyResult.matches[i - 1].distanceKm);
    }

    // 9. Equal-distance deterministic sorting (tie-breaker by ngoId)
    const customTieNgos = [
      {
        ...MOCK_NGOS[0],
        ngoId: 'tie-ngo-b',
        latitude: 0,
        longitude: 1,
        emergencySupport: false,
      },
      {
        ...MOCK_NGOS[0],
        ngoId: 'tie-ngo-a',
        latitude: 0,
        longitude: -1,
        emergencySupport: false,
      },
    ];
    // Test with small identical distance (0.05 deg from 0,0 ≈ 5.56 km <= 10 km)
    const tieSmallNgos = customTieNgos.map((ngo, idx) => ({
      ...ngo,
      longitude: idx === 0 ? 0.05 : -0.05,
    }));
    const tieResult = matchNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 0,
        longitude: 0,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 10,
      ngos: tieSmallNgos,
    });
    assert.deepEqual(
      tieResult.matches.map((m) => m.ngoId),
      ['tie-ngo-a', 'tie-ngo-b'],
    );

    // 10. Species compatibility (Bird excludes Dog/Cat-only NGOs)
    const birdResult = matchNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0085,
        longitude: 80.2206,
        animalLocationConfirmed: true,
      },
      species: 'Bird',
      condition: 'Injured',
      urgency: 'Medium',
      radiusKm: 25,
    });
    assert.ok(birdResult.matches.length >= 1);
    assert.equal(
      birdResult.matches.every((m) => m.supportedSpecies.includes('Bird')),
      true,
    );
    assert.equal(
      birdResult.matches.some((m) => m.ngoId === 'demo-ngo-01'),
      false,
    );

    // 11. Rescue-type compatibility (Trapped -> trap_extraction)
    const trappedResult = matchNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0338,
        longitude: 80.2686,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Trapped',
      urgency: 'Medium',
      radiusKm: 15,
    });
    assert.equal(
      trappedResult.matches.every((m) =>
        m.supportedRescueTypes.includes(RESCUE_TYPE_CODES.TRAP_EXTRACTION),
      ),
      true,
    );
    // demo-ngo-02 sits right at 13.0338, 80.2686 (0 km) but does not support trap_extraction
    assert.equal(
      trappedResult.matches.some((m) => m.ngoId === 'demo-ngo-02'),
      false,
    );

    // 12. Inactive NGO exclusion (demo-ngo-09 at 13.0418, 80.2341)
    const inactiveCheck = matchNearbyNgos({
      animalLocation: {
        mode: 'gps',
        latitude: 13.0418,
        longitude: 80.2341,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'High',
      radiusKm: 25,
    });
    assert.equal(
      inactiveCheck.matches.some((m) => m.ngoId === 'demo-ngo-09'),
      false,
    );

    // 13. Unavailable NGO exclusion (demo-ngo-08 at 13.0382, 80.1565)
    const unavailableCheck = matchNearbyNgos({
      animalLocation: {
        mode: 'gps',
        latitude: 13.0382,
        longitude: 80.1565,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 25,
    });
    assert.equal(
      unavailableCheck.matches.some((m) => m.ngoId === 'demo-ngo-08'),
      false,
    );

    // 14. Emergency capability prioritization (Critical puts emergencySupport: true before closer non-emergency NGO)
    const emergencyCheck = matchNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0338,
        longitude: 80.2686,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Critical',
      radiusKm: 25,
    });
    const firstNonEmergencyIdx = emergencyCheck.matches.findIndex((m) => !m.emergencySupport);
    const lastEmergencyIdx = emergencyCheck.matches.findLastIndex((m) => m.emergencySupport);
    assert.ok(lastEmergencyIdx >= 0 && firstNonEmergencyIdx > lastEmergencyIdx);
    assert.equal(emergencyCheck.matches[0].matchedCapabilities.emergencyPrioritized, true);

    // 15. Search radius filtering (5 km vs 25 km from 13.0067, 80.2565)
    const smallRadius = matchNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0067,
        longitude: 80.2565,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 5,
    });
    const widerRadius = matchNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0067,
        longitude: 80.2565,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 25,
    });
    assert.ok(widerRadius.matches.length > smallRadius.matches.length);
    assert.equal(
      smallRadius.matches.every((m) => m.distanceKm <= 5),
      true,
    );

    // 16. NGO service radius filtering (demo-ngo-10 has serviceRadiusKm: 8 at 12.9010, 80.2279)
    const distToNgo10 = calculateDistanceKm(13.0067, 80.2565, 12.901, 80.2279);
    assert.ok(distToNgo10 > 8 && distToNgo10 < 25);
    assert.equal(
      widerRadius.matches.some((m) => m.ngoId === 'demo-ngo-10'),
      false,
    );

    // 17. Exact radius boundary handling (distanceKm === radiusKm === serviceRadiusKm included; +0.001 excluded)
    const exactBoundaryKm = calculateDistanceKm(0, 0, 0, 0.05);
    const boundaryNgo = {
      ...MOCK_NGOS[0],
      ngoId: 'boundary-ngo',
      latitude: 0,
      longitude: 0.05,
      serviceRadiusKm: exactBoundaryKm,
    };
    const atBoundary = matchNearbyNgos({
      animalLocation: { mode: 'map', latitude: 0, longitude: 0, animalLocationConfirmed: true },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: exactBoundaryKm,
      ngos: [boundaryNgo],
    });
    assert.equal(atBoundary.matches.length, 1);

    const outsideSearchBoundary = matchNearbyNgos({
      animalLocation: { mode: 'map', latitude: 0, longitude: 0, animalLocationConfirmed: true },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: exactBoundaryKm - 0.001,
      ngos: [boundaryNgo],
    });
    assert.equal(outsideSearchBoundary.matches.length, 0);

    // 18. No matching NGOs
    const noMatches = await discoverNearbyNgos({
      animalLocation: { mode: 'map', latitude: -45.0, longitude: 120.0, animalLocationConfirmed: true },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 10,
    });
    assert.equal(noMatches.status, DISCOVERY_RESULT_STATUSES.NO_MATCHES);
    assert.deepEqual(noMatches.matches, []);

    // 19. Manual location without coordinates
    const manualRes = await discoverNearbyNgos({
      animalLocation: {
        mode: 'manual',
        latitude: null,
        longitude: null,
        locality: 'Demo District',
        city: 'Sampleville',
        animalLocationConfirmed: false,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'High',
      radiusKm: 10,
    });
    assert.equal(manualRes.status, DISCOVERY_RESULT_STATUSES.COORDINATES_REQUIRED);
    assert.deepEqual(manualRes.matches, []);

    // 20. Unconfirmed animal location
    const unconfirmedRes = await discoverNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0067,
        longitude: 80.2565,
        animalLocationConfirmed: false,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'High',
      radiusKm: 10,
    });
    assert.equal(unconfirmedRes.status, DISCOVERY_RESULT_STATUSES.LOCATION_UNCONFIRMED);
    assert.deepEqual(unconfirmedRes.matches, []);

    // 21. Map-selected coordinates used instead of reporter gpsReading coordinates
    const mapVsGpsRes = await discoverNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0067,
        longitude: 80.2565,
        accuracyMeters: null,
        capturedAt: null,
        gpsReading: {
          latitude: -45.0,
          longitude: 120.0,
          accuracyMeters: 15,
          capturedAt: '2026-12-18T12:00:00.000Z',
        },
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 5,
    });
    assert.equal(mapVsGpsRes.status, DISCOVERY_RESULT_STATUSES.MATCHES_FOUND);
    assert.equal(mapVsGpsRes.matches[0].ngoId, 'demo-ngo-01');
    assert.equal(mapVsGpsRes.matches[0].distanceKm, 0);

    // 22. Invalid radius handling
    for (const badRadius of [0, -5, 51, Number.NaN, '10']) {
      const invalidRadiusRes = await discoverNearbyNgos({
        animalLocation: {
          mode: 'gps',
          latitude: 13.0067,
          longitude: 80.2565,
          animalLocationConfirmed: true,
        },
        species: 'Dog',
        condition: 'Injured',
        urgency: 'Low',
        radiusKm: badRadius,
      });
      assert.equal(invalidRadiusRes.status, DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS);
      assert.deepEqual(invalidRadiusRes.matches, []);
    }

    // 23. Unknown availability handling (demo-ngo-06 at 12.9815, 80.2180 is NOT silently excluded)
    const unknownAvailabilityRes = await discoverNearbyNgos({
      animalLocation: {
        mode: 'gps',
        latitude: 12.9815,
        longitude: 80.218,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Abandoned',
      urgency: 'Low',
      radiusKm: 10,
    });
    const unknownMatch = unknownAvailabilityRes.matches.find((m) => m.ngoId === 'demo-ngo-06');
    assert.ok(unknownMatch, 'Expected unknown-availability NGO to be included with warning flag');
    assert.equal(unknownMatch.availabilityStatus, NGO_AVAILABILITY_STATUSES.UNKNOWN);
    assert.equal(unknownMatch.availabilityIsUncertain, true);

    // 24. Mock dataset remains unmodified
    assert.equal(JSON.stringify(MOCK_NGOS), datasetSnapshotBefore);

    // 25. Asynchronous service result structure
    assert.equal(unknownAvailabilityRes.status, DISCOVERY_RESULT_STATUSES.MATCHES_FOUND);
    assert.equal(unknownAvailabilityRes.searchRadiusKm, 10);
    assert.equal(unknownAvailabilityRes.distanceType, 'approximate_straight_line');
    assert.equal(unknownAvailabilityRes.isMock, true);
    assert.equal(typeof unknownAvailabilityRes.message, 'string');
    assert.equal(typeof unknownMatch.distanceKm, 'number');
    assert.equal(typeof unknownMatch.emergencySupport, 'boolean');
    assert.ok(unknownMatch.matchedCapabilities);

    // 26. Privacy-safe discovery input & output contract
    const privacySafeRes = await discoverNearbyNgos({
      animalLocation: {
        mode: 'map',
        latitude: 13.0067,
        longitude: 80.2565,
        animalLocationConfirmed: true,
        gpsReading: {
          latitude: 13.128,
          longitude: 80.289,
          accuracyMeters: 20,
          capturedAt: '2026-12-18T12:00:00.000Z',
        },
        address: 'Private Street 99',
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'Low',
      radiusKm: 5,
      reporterContact: { name: 'Fictional Person', phone: '555-0000', email: 'test@example.test' },
      photos: [{ id: 'p1', name: 'secret.png' }],
      injuryDescription: 'Sensitive note',
    });
    const serializedRes = JSON.stringify(privacySafeRes);
    assert.equal(serializedRes.includes('Fictional Person'), false);
    assert.equal(serializedRes.includes('555-0000'), false);
    assert.equal(serializedRes.includes('Private Street 99'), false);
    assert.equal(serializedRes.includes('secret.png'), false);
    assert.equal(serializedRes.includes('Sensitive note'), false);

    // 27. All 12 NGOs have unique IDs, valid coordinates, and deeply frozen immutability
    assert.equal(MOCK_NGOS.length, 12);
    assert.equal(new Set(MOCK_NGOS.map((ngo) => ngo.ngoId)).size, 12);
    for (const ngo of MOCK_NGOS) {
      assert.equal(isValidLatitude(ngo.latitude), true);
      assert.equal(isValidLongitude(ngo.longitude), true);
      assert.equal(Object.isFrozen(ngo), true);
      assert.equal(Object.isFrozen(ngo.supportedSpecies), true);
      assert.equal(Object.isFrozen(ngo.supportedRescueTypes), true);
    }
    assert.throws(() => {
      MOCK_NGOS[0].name = 'Mutated Name';
    }, TypeError);
    assert.throws(() => {
      MOCK_NGOS[0].supportedSpecies.push('Elephant');
    }, TypeError);

    // 28. Antipodal and near-antipodal Haversine numerical stability
    const halfEarthKm = Math.PI * 6371;
    const antipodalEq = calculateDistanceKm(0, 0, 0, 180);
    const antipodalPoles = calculateDistanceKm(90, 0, -90, 0);
    const nearAntipodal = calculateDistanceKm(12.345678, 76.54321, -12.345678, -103.45679);
    assert.equal(Number.isFinite(antipodalEq), true);
    assert.ok(Math.abs(antipodalEq - halfEarthKm) < 0.01);
    assert.equal(Number.isFinite(antipodalPoles), true);
    assert.ok(Math.abs(antipodalPoles - halfEarthKm) < 0.01);
    assert.equal(Number.isFinite(nearAntipodal), true);
    assert.ok(Math.abs(nearAntipodal - halfEarthKm) < 0.01);

    // 29. Explicit handling of invalid species, condition, and urgency
    for (const badParams of [
      { species: 'Dragon', condition: 'Injured', urgency: 'Low' },
      { species: 'Dog', condition: 'Hungry', urgency: 'Low' },
      { species: 'Dog', condition: 'Injured', urgency: 'Extreme' },
    ]) {
      const invalidParamRes = await discoverNearbyNgos({
        animalLocation: {
          mode: 'map',
          latitude: 13.0067,
          longitude: 80.2565,
          animalLocationConfirmed: true,
        },
        ...badParams,
        radiusKm: 10,
      });
      assert.equal(invalidParamRes.status, DISCOVERY_RESULT_STATUSES.INVALID_PARAMETERS);
      assert.deepEqual(invalidParamRes.matches, []);
    }

    // 30. Returned matches include valid NGO coordinates from mockNgos (never reporter gpsReading)
    assert.ok(privacySafeRes.matches.length >= 1);
    for (const match of privacySafeRes.matches) {
      const sourceNgo = MOCK_NGOS.find((ngo) => ngo.ngoId === match.ngoId);
      assert.ok(sourceNgo);
      assert.equal(isValidLatitude(match.latitude), true);
      assert.equal(isValidLongitude(match.longitude), true);
      assert.equal(match.latitude, sourceNgo.latitude);
      assert.equal(match.longitude, sourceNgo.longitude);
      assert.notEqual(match.latitude, 13.128);
      assert.notEqual(match.longitude, 80.289);
    }

    console.log('M3A reproducible unit tests passed (30/30 scenarios).');
  } finally {
    await server.close();
  }
}

runRescueM3ATests();
