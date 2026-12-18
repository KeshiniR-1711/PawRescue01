import { useState } from 'react';
import { AlertCircle, ArrowLeft, Loader2, Send } from 'lucide-react';
import { DEFAULT_SEARCH_RADIUS_KM, LOCATION_MODES } from '../data/rescueConstants';
import { useGeolocation } from '../hooks/useGeolocation';
import { useNgoDiscovery } from '../hooks/useNgoDiscovery';
import { createRescueRequest } from '../services/rescueService';
import { validateRescueForm } from '../utils/rescueValidation';
import AnimalDetailsSection from './AnimalDetailsSection';
import ManualLocationSection from './ManualLocationSection';
import NgoDiscoverySection from './NgoDiscoverySection';
import PhotoUploadField from './PhotoUploadField';
import ReporterDetailsSection from './ReporterDetailsSection';
import UrgencySelector from './UrgencySelector';

function createInitialFormState() {
  return {
    species: '',
    condition: '',
    injuryDescription: '',
    additionalObservations: '',
    urgency: '',
    photos: [],
    location: {
      mode: LOCATION_MODES.MANUAL,
      latitude: null,
      longitude: null,
      accuracyMeters: null,
      capturedAt: null,
      gpsReading: null,
      locality: '',
      address: '',
      landmark: '',
      city: '',
      animalLocationConfirmed: false,
    },
    reporterContact: {
      name: '',
      phone: '',
      email: '',
    },
    accuracyConfirmed: false,
  };
}

export default function RescueReportForm({ onSubmitted, onBackToRescue }) {
  const [formValues, setFormValues] = useState(createInitialFormState);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchRadiusKm, setSearchRadiusKm] = useState(DEFAULT_SEARCH_RADIUS_KM);
  const geolocation = useGeolocation();
  const ngoDiscovery = useNgoDiscovery({
    animalLocation: formValues.location,
    species: formValues.species,
    condition: formValues.condition,
    urgency: formValues.urgency,
    radiusKm: searchRadiusKm,
  });

  function clearFieldErrors(errorKeys) {
    setErrors((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const key of errorKeys) {
        if (next[key]) {
          delete next[key];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }

  function clearFieldError(errorKey) {
    clearFieldErrors([errorKey]);
  }

  function handleFieldChange(field, value) {
    setFormValues((prev) => ({ ...prev, [field]: value }));
    clearFieldError(field);
  }

  function handleLocationChange(field, value) {
    setFormValues((prev) => ({
      ...prev,
      location: { ...prev.location, [field]: value },
    }));
    clearFieldError(field);
  }

  function handleLocationModeChange(nextMode) {
    if (nextMode === formValues.location.mode) return;

    geolocation.cancelPendingRequest();
    geolocation.clearError();

    if (nextMode === LOCATION_MODES.MANUAL) {
      setFormValues((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          mode: LOCATION_MODES.MANUAL,
          latitude: null,
          longitude: null,
          accuracyMeters: null,
          capturedAt: null,
          gpsReading: null,
          animalLocationConfirmed: false,
        },
      }));
      clearFieldErrors([
        'gpsCoordinates',
        'mapCoordinates',
        'animalLocationConfirmed',
        'locationMode',
      ]);
      return;
    }

    if (nextMode === LOCATION_MODES.MAP) {
      setFormValues((prev) => ({
        ...prev,
        location: {
          ...prev.location,
          mode: LOCATION_MODES.MAP,
          latitude: null,
          longitude: null,
          accuracyMeters: null,
          capturedAt: null,
          animalLocationConfirmed: false,
        },
      }));
      clearFieldErrors([
        'locality',
        'address',
        'city',
        'gpsCoordinates',
        'mapCoordinates',
        'animalLocationConfirmed',
        'locationMode',
      ]);
      return;
    }

    setFormValues((prev) => {
      const existingGps = prev.location.gpsReading;
      return {
        ...prev,
        location: {
          ...prev.location,
          mode: LOCATION_MODES.GPS,
          latitude: existingGps ? existingGps.latitude : null,
          longitude: existingGps ? existingGps.longitude : null,
          accuracyMeters: existingGps ? existingGps.accuracyMeters : null,
          capturedAt: existingGps ? existingGps.capturedAt : null,
          animalLocationConfirmed: false,
        },
      };
    });
    clearFieldErrors([
      'locality',
      'address',
      'city',
      'gpsCoordinates',
      'mapCoordinates',
      'animalLocationConfirmed',
      'locationMode',
    ]);
  }

  function handleCaptureGps() {
    clearFieldErrors(['gpsCoordinates', 'animalLocationConfirmed']);
    setFormValues((prev) => ({
      ...prev,
      location: { ...prev.location, animalLocationConfirmed: false },
    }));
    geolocation.requestLocation((captured) => {
      setFormValues((prev) => {
        if (prev.location.mode !== LOCATION_MODES.GPS) {
          return prev;
        }
        return {
          ...prev,
          location: {
            ...prev.location,
            latitude: captured.latitude,
            longitude: captured.longitude,
            accuracyMeters: captured.accuracyMeters,
            capturedAt: captured.capturedAt,
            gpsReading: {
              latitude: captured.latitude,
              longitude: captured.longitude,
              accuracyMeters: captured.accuracyMeters,
              capturedAt: captured.capturedAt,
            },
            animalLocationConfirmed: false,
          },
        };
      });
    });
  }

  function handleClearGps() {
    geolocation.cancelPendingRequest();
    geolocation.clearError();
    setFormValues((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        latitude: null,
        longitude: null,
        accuracyMeters: null,
        capturedAt: null,
        gpsReading: null,
        animalLocationConfirmed: false,
      },
    }));
    clearFieldErrors(['gpsCoordinates', 'animalLocationConfirmed']);
  }

  function handleSelectMapCoordinates(latitude, longitude) {
    geolocation.cancelPendingRequest();
    clearFieldErrors(['mapCoordinates', 'animalLocationConfirmed']);
    setFormValues((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        latitude,
        longitude,
        accuracyMeters: null,
        capturedAt: null,
        animalLocationConfirmed: false,
      },
    }));
  }

  function handleClearMapLocation() {
    clearFieldErrors(['mapCoordinates', 'animalLocationConfirmed']);
    setFormValues((prev) => ({
      ...prev,
      location: {
        ...prev.location,
        latitude: null,
        longitude: null,
        accuracyMeters: null,
        capturedAt: null,
        animalLocationConfirmed: false,
      },
    }));
  }

  function handleCaptureGpsReference(onSuccess) {
    geolocation.requestLocation((captured) => {
      setFormValues((prev) => {
        if (prev.location.mode !== LOCATION_MODES.MAP) {
          return prev;
        }
        return {
          ...prev,
          location: {
            ...prev.location,
            gpsReading: {
              latitude: captured.latitude,
              longitude: captured.longitude,
              accuracyMeters: captured.accuracyMeters,
              capturedAt: captured.capturedAt,
            },
          },
        };
      });
      if (typeof onSuccess === 'function') {
        onSuccess(captured);
      }
    });
  }

  function handleConfirmAnimalLocation(confirmed) {
    setFormValues((prev) => ({
      ...prev,
      location: { ...prev.location, animalLocationConfirmed: confirmed },
    }));
    clearFieldError('animalLocationConfirmed');
  }

  function handleContactChange(field, value) {
    const errorKeyMap = {
      name: 'reporterName',
      phone: 'reporterPhone',
      email: 'reporterEmail',
    };
    setFormValues((prev) => ({
      ...prev,
      reporterContact: { ...prev.reporterContact, [field]: value },
    }));
    clearFieldError(errorKeyMap[field]);
  }

  function handlePhotosChange(nextPhotos) {
    setFormValues((prev) => ({ ...prev, photos: nextPhotos }));
    clearFieldError('photos');
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (isSubmitting) return;

    setSubmitError('');
    const validationErrors = validateRescueForm(formValues);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSubmitError('Please review and correct the highlighted fields before submitting.');
      return;
    }

    setErrors({});
    setIsSubmitting(true);

    try {
      const confirmation = await createRescueRequest(formValues);
      onSubmitted(confirmation);
    } catch (error) {
      if (error?.validationErrors) {
        setErrors(error.validationErrors);
      }
      setSubmitError(error?.message || 'Unable to process demo rescue submission.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        {onBackToRescue && (
          <button
            type="button"
            onClick={onBackToRescue}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl border border-sage/35 bg-white px-4 py-2 text-sm font-semibold text-pine transition-colors hover:bg-sage-tint disabled:cursor-not-allowed disabled:opacity-60"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Rescue Overview</span>
          </button>
        )}

        <span className="inline-flex items-center rounded-full bg-amber/20 px-3.5 py-1 text-xs font-semibold text-ink">
          Demonstration Mode · Does not notify real NGOs
        </span>
      </div>

      <div className="mb-6 rounded-2xl border border-pine/20 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-pine sm:text-3xl">
          Report an Animal Needing Rescue
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Complete the sections below to simulate a rescue report. No live alerts, GPS lookups,
          or external uploads are performed in this milestone.
        </p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-6">
        {submitError && (
          <div
            role="alert"
            className="flex items-start gap-3 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm text-red-900"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-700" aria-hidden="true" />
            <div>
              <p className="font-semibold">{submitError}</p>
              <p className="mt-0.5 text-xs text-red-800">
                Required fields are marked with an asterisk (*).
              </p>
            </div>
          </div>
        )}

        <AnimalDetailsSection
          species={formValues.species}
          condition={formValues.condition}
          injuryDescription={formValues.injuryDescription}
          additionalObservations={formValues.additionalObservations}
          errors={errors}
          onFieldChange={handleFieldChange}
        />

        <UrgencySelector
          value={formValues.urgency}
          error={errors.urgency}
          onChange={handleFieldChange}
        />

        <PhotoUploadField photos={formValues.photos} onPhotosChange={handlePhotosChange} />

        <ManualLocationSection
          location={formValues.location}
          geolocation={geolocation}
          errors={errors}
          onModeChange={handleLocationModeChange}
          onLocationChange={handleLocationChange}
          onCaptureGps={handleCaptureGps}
          onClearGps={handleClearGps}
          onSelectMapCoordinates={handleSelectMapCoordinates}
          onClearMapLocation={handleClearMapLocation}
          onCaptureGpsReference={handleCaptureGpsReference}
          onConfirmAnimalLocation={handleConfirmAnimalLocation}
        />

        <NgoDiscoverySection
          animalLocation={formValues.location}
          species={formValues.species}
          condition={formValues.condition}
          urgency={formValues.urgency}
          radiusKm={searchRadiusKm}
          onRadiusChange={setSearchRadiusKm}
          discovery={ngoDiscovery}
        />

        <ReporterDetailsSection
          reporterContact={formValues.reporterContact}
          errors={errors}
          onContactChange={handleContactChange}
        />

        <fieldset className="rounded-2xl border border-sage/25 bg-white p-6 shadow-sm sm:p-8">
          <legend className="px-2 text-lg font-bold text-pine">
            Section F · Confirmation
          </legend>

          <div className="mt-2">
            <label
              htmlFor="rescue-accuracy-confirmed"
              className="flex cursor-pointer items-start gap-3 rounded-xl border border-sage/25 bg-cream/40 p-4 text-sm text-ink"
            >
              <input
                id="rescue-accuracy-confirmed"
                type="checkbox"
                checked={formValues.accuracyConfirmed}
                onChange={(event) => handleFieldChange('accuracyConfirmed', event.target.checked)}
                aria-invalid={Boolean(errors.accuracyConfirmed)}
                aria-describedby={
                  errors.accuracyConfirmed ? 'rescue-accuracy-error' : undefined
                }
                className="mt-0.5 h-4 w-4 shrink-0 accent-pine"
              />
              <span>
                I confirm that the information provided above is accurate to the best of my
                knowledge and understand this submission is a frontend demonstration only.
              </span>
            </label>

            {errors.accuracyConfirmed && (
              <p
                id="rescue-accuracy-error"
                role="alert"
                className="mt-2 text-xs font-medium text-red-700"
              >
                {errors.accuracyConfirmed}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-sage/15 pt-5">
            <p className="text-xs text-muted">
              Mock data remains in memory only and resets if you reload the page.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-pine px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-pine-dark focus:outline-none focus:ring-2 focus:ring-amber focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-65 sm:w-auto"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>Submitting Demo Request...</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>Submit Rescue Request</span>
                </>
              )}
            </button>
          </div>
        </fieldset>
      </form>
    </div>
  );
}
