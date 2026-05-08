/**
 * Linear interpolation between two values
 */
function lerp(a, b, t) {
  return a + t * (b - a);
}

/**
 * Binary search: find largest index i where gpsTrack[i].tripOffset <= tripOffset
 * Returns index, or 0 if tripOffset is before all points.
 */
function binarySearchGps(gpsTrack, tripOffset) {
  let lo = 0;
  let hi = gpsTrack.length - 1;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (gpsTrack[mid].tripOffset <= tripOffset) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo;
}

/**
 * Interpolate GPS position for a given tripOffset (seconds).
 * @param {Array} gpsTrack - sorted array of { tripOffset, lat, lng }
 * @param {number} tripOffset - current playback position in seconds
 * @returns {{ lat: number, lng: number }}
 */
export function interpolateGps(gpsTrack, tripOffset) {
  if (!gpsTrack || gpsTrack.length === 0) return { lat: 28.6139, lng: 77.209 };
  if (gpsTrack.length === 1) return { lat: gpsTrack[0].lat, lng: gpsTrack[0].lng };

  const i = binarySearchGps(gpsTrack, tripOffset);
  const pointA = gpsTrack[i];

  // At or past the last point
  if (i >= gpsTrack.length - 1) {
    return { lat: pointA.lat, lng: pointA.lng };
  }

  const pointB = gpsTrack[i + 1];
  const span = pointB.tripOffset - pointA.tripOffset;
  if (span === 0) return { lat: pointA.lat, lng: pointA.lng };

  const t = Math.min(1, Math.max(0, (tripOffset - pointA.tripOffset) / span));
  return {
    lat: lerp(pointA.lat, pointB.lat, t),
    lng: lerp(pointA.lng, pointB.lng, t),
  };
}

/**
 * Build an array of [lat, lng] pairs from gpsTrack for Leaflet Polyline
 */
export function buildPolyline(gpsTrack) {
  if (!gpsTrack) return [];
  return gpsTrack.map((pt) => [pt.lat, pt.lng]);
}
