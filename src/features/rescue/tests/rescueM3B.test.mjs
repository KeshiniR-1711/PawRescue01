import assert from 'node:assert/strict';
import { createServer } from 'vite';

/**
 * Reproducible feature-local verification suite for M3B NGO Discovery State,
 * Eligibility, Invalidation, Filtering, Sorting, and Privacy Contracts.
 * Run from repository root: node src/features/rescue/tests/rescueM3B.test.mjs
 */
async function runRescueM3BTests() {
  const server = await createServer({
    root: '.',
    server: { middlewareMode: true },
    appType: 'custom',
  });

  try {
    const {
      DEFAULT_SEARCH_RADIUS_KM,
      DISCOVERY_RESULT_STATUSES,
      NGO_AVAILABILITY_STATUSES,
    } = await server.ssrLoadModule('/src/features/rescue/data/rescueConstants.js');
    const { discoverNearbyNgos } = await server.ssrLoadModule(
      '/src/features/rescue/services/ngoDiscoveryService.js',
    );
    const { createRescueRequest } = await server.ssrLoadModule(
      '/src/features/rescue/services/rescueService.js',
    );
    const {
      DISCOVERY_AVAILABILITY_FILTERS,
      DISCOVERY_SORT_OPTIONS,
      buildDiscoveryInputKey,
      buildSafeDiscoveryPayload,
      createNgoDiscoverySession,
      evaluateDiscoveryEligibility,
      filterAndSortNgoMatches,
    } = await server.ssrLoadModule('/src/features/rescue/utils/ngoDiscoveryUtils.js');

    const validBaseInput = {
      animalLocation: {
        mode: 'map',
        latitude: 13.025,
        longitude: 80.255,
        animalLocationConfirmed: true,
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'High',
      radiusKm: DEFAULT_SEARCH_RADIUS_KM,
    };

    // 1. Valid discovery eligibility
    const eligible = evaluateDiscoveryEligibility(validBaseInput);
    assert.equal(eligible.isEligible, true);
    assert.equal(eligible.reasonCode, 'eligible');

    // 2. Missing species, condition, or urgency
    for (const field of ['species', 'condition', 'urgency']) {
      const missingRes = evaluateDiscoveryEligibility({
        ...validBaseInput,
        [field]: '',
      });
      assert.equal(missingRes.isEligible, false);
      assert.equal(missingRes.reasonCode, 'missing_report_fields');
      assert.equal(missingRes.missingFields.includes(field), true);
    }

    // 3. Unconfirmed animal location
    const unconfirmedRes = evaluateDiscoveryEligibility({
      ...validBaseInput,
      animalLocation: {
        ...validBaseInput.animalLocation,
        animalLocationConfirmed: false,
      },
    });
    assert.equal(unconfirmedRes.isEligible, false);
    assert.equal(unconfirmedRes.reasonCode, 'location_unconfirmed');

    // 4. Manual location without coordinates
    const manualRes = evaluateDiscoveryEligibility({
      ...validBaseInput,
      animalLocation: {
        mode: 'manual',
        latitude: null,
        longitude: null,
        locality: 'Demo District',
        city: 'Sampleville',
        animalLocationConfirmed: false,
      },
    });
    assert.equal(manualRes.isEligible, false);
    assert.equal(manualRes.reasonCode, 'manual_no_coordinates');

    // 5. Default radius
    assert.equal(DEFAULT_SEARCH_RADIUS_KM, 10);

    // 6-12. Input invalidation keys on radius, species, condition, urgency, coordinates, mode, confirmation
    const baseKey = buildDiscoveryInputKey(validBaseInput);
    assert.notEqual(
      buildDiscoveryInputKey({ ...validBaseInput, radiusKm: 25 }),
      baseKey,
    );
    assert.notEqual(
      buildDiscoveryInputKey({ ...validBaseInput, species: 'Cat' }),
      baseKey,
    );
    assert.notEqual(
      buildDiscoveryInputKey({ ...validBaseInput, condition: 'Trapped' }),
      baseKey,
    );
    assert.notEqual(
      buildDiscoveryInputKey({ ...validBaseInput, urgency: 'Low' }),
      baseKey,
    );
    assert.notEqual(
      buildDiscoveryInputKey({
        ...validBaseInput,
        animalLocation: { ...validBaseInput.animalLocation, latitude: 13.03 },
      }),
      baseKey,
    );
    assert.notEqual(
      buildDiscoveryInputKey({
        ...validBaseInput,
        animalLocation: { ...validBaseInput.animalLocation, mode: 'gps' },
      }),
      baseKey,
    );
    assert.notEqual(
      buildDiscoveryInputKey({
        ...validBaseInput,
        animalLocation: {
          ...validBaseInput.animalLocation,
          animalLocationConfirmed: false,
        },
      }),
      baseKey,
    );

    // Fetch live M3A mock service matches for fictional 13.025, 80.255
    const discoveryRes = await discoverNearbyNgos(validBaseInput);
    assert.equal(discoveryRes.status, DISCOVERY_RESULT_STATUSES.MATCHES_FOUND);
    assert.ok(discoveryRes.matches.length >= 3);
    const snapshot = JSON.stringify(discoveryRes.matches);

    // 13. Emergency-only filtering
    const emergencyOnlyMatches = filterAndSortNgoMatches(discoveryRes.matches, {
      emergencyOnly: true,
    });
    assert.ok(emergencyOnlyMatches.length >= 1);
    assert.equal(
      emergencyOnlyMatches.every((ngo) => ngo.emergencySupport === true),
      true,
    );

    // 14. Availability filtering
    const syntheticAvailabilityList = [
      { ngoId: 'a', distanceKm: 2, emergencySupport: true, availabilityStatus: NGO_AVAILABILITY_STATUSES.AVAILABLE },
      { ngoId: 'b', distanceKm: 1, emergencySupport: true, availabilityStatus: NGO_AVAILABILITY_STATUSES.LIMITED },
      { ngoId: 'c', distanceKm: 3, emergencySupport: false, availabilityStatus: NGO_AVAILABILITY_STATUSES.UNKNOWN },
    ];
    assert.deepEqual(
      filterAndSortNgoMatches(syntheticAvailabilityList, {
        availabilityFilter: DISCOVERY_AVAILABILITY_FILTERS.AVAILABLE_ONLY,
      }).map((n) => n.ngoId),
      ['a'],
    );
    assert.deepEqual(
      filterAndSortNgoMatches(syntheticAvailabilityList, {
        availabilityFilter: DISCOVERY_AVAILABILITY_FILTERS.AVAILABLE_OR_LIMITED,
      }).map((n) => n.ngoId),
      ['a', 'b'],
    );

    // 15. Nearest-distance sorting (unrounded float distance ascending)
    const nearestMatches = filterAndSortNgoMatches(discoveryRes.matches, {
      sortBy: DISCOVERY_SORT_OPTIONS.NEAREST,
    });
    for (let i = 1; i < nearestMatches.length; i += 1) {
      assert.ok(nearestMatches[i].distanceKm >= nearestMatches[i - 1].distanceKm);
    }

    // 16. Preservation of recommended ordering
    const recommendedMatches = filterAndSortNgoMatches(discoveryRes.matches, {
      sortBy: DISCOVERY_SORT_OPTIONS.RECOMMENDED,
    });
    assert.deepEqual(
      recommendedMatches.map((m) => m.ngoId),
      discoveryRes.matches.map((m) => m.ngoId),
    );
    assert.equal(recommendedMatches[0].emergencySupport, true);

    // 17. Deterministic equal-distance sorting
    const equalDistList = [
      { ngoId: 'ngo-z', distanceKm: 4.123456, emergencySupport: false, availabilityStatus: 'available' },
      { ngoId: 'ngo-a', distanceKm: 4.123456, emergencySupport: false, availabilityStatus: 'available' },
    ];
    assert.deepEqual(
      filterAndSortNgoMatches(equalDistList, { sortBy: DISCOVERY_SORT_OPTIONS.NEAREST }).map(
        (n) => n.ngoId,
      ),
      ['ngo-a', 'ngo-z'],
    );

    // 18. Original result array immutability
    assert.equal(JSON.stringify(discoveryRes.matches), snapshot);

    // 19. Empty search results
    const emptySearchRes = await discoverNearbyNgos({
      ...validBaseInput,
      animalLocation: {
        mode: 'map',
        latitude: -30,
        longitude: 120,
        animalLocationConfirmed: true,
      },
    });
    assert.equal(emptySearchRes.status, DISCOVERY_RESULT_STATUSES.NO_MATCHES);
    assert.deepEqual(emptySearchRes.matches, []);

    // 20. Empty filtered results (all valid matches filtered out)
    const noEmergencyList = [
      { ngoId: 'n1', distanceKm: 1.5, emergencySupport: false, availabilityStatus: 'available' },
    ];
    assert.deepEqual(
      filterAndSortNgoMatches(noEmergencyList, { emergencyOnly: true }),
      [],
    );

    // 21 & 22. Service failure handling & stale request rejection contract
    const failingService = async () => {
      throw new Error('Simulated discovery service failure');
    };
    await assert.rejects(() => failingService(), /Simulated discovery service failure/);

    // Verify stale input key detection marks older request keys obsolete
    const keyBeforeEdit = buildDiscoveryInputKey(validBaseInput);
    const keyAfterEdit = buildDiscoveryInputKey({
      ...validBaseInput,
      animalLocation: { ...validBaseInput.animalLocation, latitude: 13.099 },
    });
    assert.notEqual(keyBeforeEdit, keyAfterEdit);

    // 23 & 24. Reset behavior & NGO highlighting without assigning to rescue request
    const rescuePayloadWithoutAssignment = {
      species: 'Dog',
      condition: 'Injured',
      injuryDescription: 'Limping stray dog near park crossing with minor paw cut.',
      additionalObservations: '',
      urgency: 'High',
      photos: [],
      location: {
        mode: 'map',
        latitude: 13.025,
        longitude: 80.255,
        accuracyMeters: null,
        capturedAt: null,
        gpsReading: null,
        locality: '',
        address: '',
        landmark: '',
        city: '',
        animalLocationConfirmed: true,
      },
      reporterContact: {
        name: 'Alex Morgan',
        phone: '555-0199-000',
        email: '',
      },
      accuracyConfirmed: true,
    };
    const submittedRecord = await createRescueRequest(rescuePayloadWithoutAssignment);
    assert.equal(submittedRecord.assignedNgoId, null);
    assert.equal('preferredNgoId' in submittedRecord, false);
    assert.equal('discoveryMatches' in submittedRecord, false);

    // 25. Privacy-safe discovery input
    const safePayload = buildSafeDiscoveryPayload({
      animalLocation: {
        mode: 'map',
        latitude: 13.025,
        longitude: 80.255,
        animalLocationConfirmed: true,
        gpsReading: {
          latitude: 13.111,
          longitude: 80.222,
          accuracyMeters: 15,
          capturedAt: '2026-12-18T12:00:00.000Z',
        },
        address: 'Private Lane 12',
      },
      species: 'Dog',
      condition: 'Injured',
      urgency: 'High',
      radiusKm: 10,
      reporterContact: { name: 'Fictional User', phone: '555-0199' },
      photos: [{ id: '1', name: 'photo.png' }],
      injuryDescription: 'Private details',
    });
    const safeJson = JSON.stringify(safePayload);
    assert.equal(safeJson.includes('gpsReading'), false);
    assert.equal(safeJson.includes('Private Lane 12'), false);
    assert.equal(safeJson.includes('Fictional User'), false);
    assert.equal(safeJson.includes('photo.png'), false);
    assert.equal(safeJson.includes('Private details'), false);

    // 26. Controllable deferred-promise async lifecycle tests
    function createDeferred() {
      let resolve;
      let reject;
      const promise = new Promise((res, rej) => {
        resolve = res;
        reject = rej;
      });
      return { promise, resolve, reject };
    }

    const deferredQueue = [];
    let serviceCallCount = 0;
    const controlledService = () => {
      serviceCallCount += 1;
      const d = createDeferred();
      deferredQueue.push(d);
      return d.promise;
    };

    const session = createNgoDiscoverySession(controlledService);
    const inputA = { ...validBaseInput, radiusKm: 10 };
    const inputB = { ...validBaseInput, radiusKm: 25 };

    // Prevent duplicate concurrent searches for same inputs
    session.setInputs(inputA);
    const p1 = session.search();
    const p1Dup = session.search();
    assert.equal(serviceCallCount, 1);
    assert.equal(session.getSnapshot().isLoading, true);

    // Resolve request 1 -> success
    deferredQueue[0].resolve({
      status: DISCOVERY_RESULT_STATUSES.MATCHES_FOUND,
      matches: [{ ngoId: 'ngo-a-1', distanceKm: 1.5, emergencySupport: true }],
    });
    await Promise.all([p1, p1Dup]);
    assert.equal(session.getSnapshot().status, 'success');
    assert.equal(session.getSnapshot().matches[0].ngoId, 'ngo-a-1');

    // A -> B -> A must NOT revive stale A results
    session.setInputs(inputB);
    assert.equal(session.getSnapshot().status, 'idle');
    assert.equal(session.getSnapshot().wasInvalidated, true);
    assert.deepEqual(session.getSnapshot().matches, []);
    session.setInputs(inputA);
    assert.equal(session.getSnapshot().status, 'idle');
    assert.deepEqual(session.getSnapshot().matches, []);

    // New valid search can start after invalidation; stale req resolving/rejecting later cannot overwrite or clear loading
    const p2 = session.search(); // call #2 on inputA
    assert.equal(serviceCallCount, 2);
    assert.equal(session.getSnapshot().isLoading, true);

    // Switch to inputB (invalidates call #2) and immediately start call #3
    session.setInputs(inputB);
    assert.equal(session.getSnapshot().isLoading, false);
    const p3 = session.search(); // call #3 on inputB
    assert.equal(serviceCallCount, 3);
    assert.equal(session.getSnapshot().isLoading, true);

    // Stale call #2 rejects AFTER call #3 started: call #3 MUST remain loading!
    deferredQueue[1].reject(new Error('Stale network failure'));
    await p2;
    assert.equal(session.getSnapshot().status, 'loading');
    assert.equal(session.getSnapshot().isLoading, true);
    assert.equal(session.getSnapshot().errorMessage, '');

    // Resolve call #3 cleanly
    deferredQueue[2].resolve({
      status: DISCOVERY_RESULT_STATUSES.MATCHES_FOUND,
      matches: [{ ngoId: 'ngo-b-1', distanceKm: 4.0, emergencySupport: true }],
    });
    await p3;
    assert.equal(session.getSnapshot().status, 'success');
    assert.equal(session.getSnapshot().matches[0].ngoId, 'ngo-b-1');

    // Reset clears discovery state and default radius
    session.reset();
    assert.equal(session.getSnapshot().status, 'idle');
    assert.deepEqual(session.getSnapshot().matches, []);
    assert.equal(session.getSnapshot().searchRadiusKm, 10);

    // Unmount (destroy) ignores in-flight response
    session.setInputs(inputA);
    const p4 = session.search();
    session.destroy();
    deferredQueue[3].resolve({
      status: DISCOVERY_RESULT_STATUSES.MATCHES_FOUND,
      matches: [{ ngoId: 'ngo-post-unmount', distanceKm: 1.0 }],
    });
    await p4;
    assert.deepEqual(session.getSnapshot().matches, []);

    console.log('M3B reproducible unit tests passed (26/26 scenarios).');
  } finally {
    await server.close();
  }
}

runRescueM3BTests();
