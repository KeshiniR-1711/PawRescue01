import { useCallback, useEffect, useRef, useState } from 'react';
import { COORDINATE_BOUNDS, GPS_CAPTURE_OPTIONS } from '../data/rescueConstants';

const GEOLOCATION_ERROR_CODES = {
  PERMISSION_DENIED: 1,
  POSITION_UNAVAILABLE: 2,
  TIMEOUT: 3,
};

export function mapGeolocationError(error) {
  switch (error?.code) {
    case GEOLOCATION_ERROR_CODES.PERMISSION_DENIED:
      return {
        code: 'permission_denied',
        message:
          'Location permission was denied. Enable location access in your browser settings to retry, or enter the location manually.',
      };
    case GEOLOCATION_ERROR_CODES.POSITION_UNAVAILABLE:
      return {
        code: 'position_unavailable',
        message:
          'Your device could not determine a GPS position right now. Retry in an open area or enter the location manually.',
      };
    case GEOLOCATION_ERROR_CODES.TIMEOUT:
      return {
        code: 'timeout',
        message:
          'GPS location capture timed out after 15 seconds. You can retry or switch to manual location entry.',
      };
    default:
      return {
        code: 'unknown',
        message:
          'Unable to capture GPS coordinates. Please retry or enter the location details manually.',
      };
  }
}

export function normalizeCapturedPosition(position) {
  const latitude = position?.coords?.latitude;
  const longitude = position?.coords?.longitude;
  const rawAccuracy = position?.coords?.accuracy;

  if (
    typeof latitude !== 'number' ||
    !Number.isFinite(latitude) ||
    latitude < COORDINATE_BOUNDS.minLatitude ||
    latitude > COORDINATE_BOUNDS.maxLatitude ||
    typeof longitude !== 'number' ||
    !Number.isFinite(longitude) ||
    longitude < COORDINATE_BOUNDS.minLongitude ||
    longitude > COORDINATE_BOUNDS.maxLongitude
  ) {
    return null;
  }

  const accuracyMeters =
    typeof rawAccuracy === 'number' && Number.isFinite(rawAccuracy) && rawAccuracy >= 0
      ? Math.round(rawAccuracy * 10) / 10
      : null;

  const timestampMs =
    typeof position?.timestamp === 'number' && Number.isFinite(position.timestamp)
      ? position.timestamp
      : Date.now();

  const date = new Date(timestampMs);
  const capturedAt = Number.isNaN(date.getTime())
    ? new Date().toISOString()
    : date.toISOString();

  return {
    latitude,
    longitude,
    accuracyMeters,
    capturedAt,
  };
}

/**
 * Explicit user-triggered browser geolocation hook using getCurrentPosition().
 * Prevents stale async callbacks after mode switches, newer requests, clears, or unmounts.
 */
export function useGeolocation() {
  const isSecureContext =
    typeof window === 'undefined' ? true : window.isSecureContext !== false;
  const isSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.geolocation) &&
    typeof navigator.geolocation.getCurrentPosition === 'function';

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [errorCode, setErrorCode] = useState(null);

  const isMountedRef = useRef(true);
  const requestIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    const activeRequestIdRef = requestIdRef;
    return () => {
      isMountedRef.current = false;
      activeRequestIdRef.current += 1;
    };
  }, []);

  const cancelPendingRequest = useCallback(() => {
    requestIdRef.current += 1;
    if (isMountedRef.current) {
      setIsLoading(false);
    }
  }, []);

  const clearError = useCallback(() => {
    setError('');
    setErrorCode(null);
  }, []);

  const requestLocation = useCallback(
    (onSuccess) => {
      requestIdRef.current += 1;
      const currentRequestId = requestIdRef.current;

      if (!isSecureContext) {
        setIsLoading(false);
        setErrorCode('insecure_context');
        setError(
          'Browser GPS capture requires a secure context (HTTPS or localhost). Please enter the location manually.',
        );
        return;
      }

      if (!isSupported) {
        setIsLoading(false);
        setErrorCode('unsupported');
        setError(
          'Geolocation is not supported by your browser. Please enter the location manually.',
        );
        return;
      }

      setError('');
      setErrorCode(null);
      setIsLoading(true);

      navigator.geolocation.getCurrentPosition(
        (position) => {
          if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
            return;
          }

          setIsLoading(false);
          const normalized = normalizeCapturedPosition(position);

          if (!normalized) {
            setErrorCode('invalid_coordinates');
            setError(
              'Received invalid coordinates from the browser. Please retry or use manual location entry.',
            );
            return;
          }

          if (typeof onSuccess === 'function') {
            onSuccess(normalized);
          }
        },
        (geoError) => {
          if (!isMountedRef.current || currentRequestId !== requestIdRef.current) {
            return;
          }

          setIsLoading(false);
          const mapped = mapGeolocationError(geoError);
          setErrorCode(mapped.code);
          setError(mapped.message);
        },
        GPS_CAPTURE_OPTIONS,
      );
    },
    [isSecureContext, isSupported],
  );

  return {
    isLoading,
    error,
    errorCode,
    isSupported,
    isSecureContext,
    requestLocation,
    clearError,
    cancelPendingRequest,
  };
}
