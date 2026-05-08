import { useMemo } from 'react';
import { interpolateGps } from '../utils/gpsUtils';

/**
 * Returns interpolated { lat, lng } for the current playback position.
 * Uses memoization — only recomputes when gpsTrack or tripOffset changes.
 */
export function useGpsInterpolation(gpsTrack, currentTripOffset) {
  return useMemo(
    () => interpolateGps(gpsTrack, currentTripOffset),
    [gpsTrack, currentTripOffset]
  );
}
