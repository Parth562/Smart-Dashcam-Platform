const VIDEO_URLS = require('./videoUrls');

// Helper: generate GPS track points every 5 seconds between two lat/lng points
function generateGpsTrack(startLat, startLng, endLat, endLng, durationSeconds) {
  const points = [];
  const count = Math.floor(durationSeconds / 5);
  for (let i = 0; i <= count; i++) {
    const t = i / count;
    // Add slight sinusoidal variation to simulate realistic road movement
    const jitter = Math.sin(i * 0.3) * 0.0005;
    points.push({
      timestamp: null, // filled in when building trip
      tripOffset: i * 5,
      lat: parseFloat((startLat + t * (endLat - startLat) + jitter).toFixed(6)),
      lng: parseFloat((startLng + t * (endLng - startLng) + jitter * 0.8).toFixed(6)),
    });
  }
  return points;
}

function buildTrip({
  vehicleId,
  date,
  baseStartISO,
  clips: clipDefs,
  gpsStart,
  gpsEnd,
}) {
  const baseMs = new Date(baseStartISO).getTime();
  let tripOffsetAcc = 0;

  const clips = clipDefs.map((def, index) => {
    const clipStart = new Date(baseMs + tripOffsetAcc * 1000).toISOString();
    const clipEnd = new Date(baseMs + (tripOffsetAcc + def.duration) * 1000).toISOString();
    const tripOffset = tripOffsetAcc;

    const events = (def.events || []).map((ev, ei) => ({
      id: `ev-${vehicleId}-${index}-${ei}`,
      type: ev.type,
      timestamp: new Date(baseMs + (tripOffset + ev.clipOffset) * 1000).toISOString(),
      clipOffset: ev.clipOffset,
      tripOffset: tripOffset + ev.clipOffset,
      severity: ev.severity || 'warning',
      label: ev.label,
    }));

    tripOffsetAcc += def.duration;

    return {
      id: `clip-${vehicleId}-${date}-${String(index + 1).padStart(3, '0')}`,
      index,
      startTime: clipStart,
      endTime: clipEnd,
      duration: def.duration,
      tripOffset,
      videoUrl: def.videoUrl,
      thumbnail: '',
      events,
    };
  });

  const totalDuration = tripOffsetAcc;
  const gpsTrack = generateGpsTrack(
    gpsStart.lat, gpsStart.lng,
    gpsEnd.lat, gpsEnd.lng,
    totalDuration
  ).map((pt) => ({
    ...pt,
    timestamp: new Date(baseMs + pt.tripOffset * 1000).toISOString(),
  }));

  return {
    tripId: `${vehicleId}-${date.replace(/-/g, '')}`,
    vehicleId,
    date,
    startTime: baseStartISO,
    endTime: new Date(baseMs + totalDuration * 1000).toISOString(),
    totalDuration,
    clips,
    gpsTrack,
  };
}

// -----------------------------------------------------------------------
// Build trips for all vehicles on 2026-05-08
// -----------------------------------------------------------------------

const trips = {
  DL01: {
    '2026-05-08': buildTrip({
      vehicleId: 'DL01',
      date: '2026-05-08',
      baseStartISO: '2026-05-08T08:00:00Z',
      gpsStart: { lat: 28.6139, lng: 77.2090 }, // Connaught Place
      gpsEnd:   { lat: 28.5355, lng: 77.3910 }, // Noida Expressway
      clips: [
        {
          duration: 900, // 15 min
          videoUrl: VIDEO_URLS.seg1,
          events: [
            { type: 'overspeed',   clipOffset: 270, severity: 'warning', label: 'Overspeed 78 km/h' },
            { type: 'harsh_turn',  clipOffset: 540, severity: 'warning', label: 'Harsh Turn' },
          ],
        },
        {
          duration: 900,
          videoUrl: VIDEO_URLS.seg2,
          events: [
            { type: 'braking',     clipOffset: 200, severity: 'info',    label: 'Hard Braking' },
            { type: 'overspeed',   clipOffset: 650, severity: 'warning', label: 'Overspeed 82 km/h' },
          ],
        },
        {
          duration: 900,
          videoUrl: VIDEO_URLS.seg3,
          events: [
            { type: 'sos',         clipOffset: 320, severity: 'critical', label: 'SOS Alert' },
          ],
        },
        {
          duration: 900,
          videoUrl: VIDEO_URLS.seg4,
          events: [
            { type: 'harsh_turn',  clipOffset: 100, severity: 'warning', label: 'Harsh Turn' },
            { type: 'overspeed',   clipOffset: 750, severity: 'warning', label: 'Overspeed 75 km/h' },
          ],
        },
      ],
    }),
  },

  DL02: {
    '2026-05-08': buildTrip({
      vehicleId: 'DL02',
      date: '2026-05-08',
      baseStartISO: '2026-05-08T09:00:00Z',
      gpsStart: { lat: 28.5677, lng: 77.2433 }, // Lajpat Nagar
      gpsEnd:   { lat: 28.6692, lng: 77.4538 }, // Ghaziabad
      clips: [
        {
          duration: 720,
          videoUrl: VIDEO_URLS.seg2,
          events: [
            { type: 'overspeed',  clipOffset: 300, severity: 'warning', label: 'Overspeed 90 km/h' },
          ],
        },
        {
          duration: 720,
          videoUrl: VIDEO_URLS.seg3,
          events: [
            { type: 'harsh_turn', clipOffset: 150, severity: 'warning', label: 'Harsh Turn' },
            { type: 'harsh_turn', clipOffset: 500, severity: 'warning', label: 'Harsh Turn' },
          ],
        },
        {
          duration: 720,
          videoUrl: VIDEO_URLS.seg4,
          events: [
            { type: 'braking',    clipOffset: 60,  severity: 'info',    label: 'Hard Braking' },
          ],
        },
      ],
    }),
  },

  DL03: {
    '2026-05-08': buildTrip({
      vehicleId: 'DL03',
      date: '2026-05-08',
      baseStartISO: '2026-05-08T07:30:00Z',
      gpsStart: { lat: 28.5921, lng: 77.0460 }, // Dwarka
      gpsEnd:   { lat: 28.6129, lng: 77.2295 }, // India Gate area
      clips: [
        {
          duration: 1200,
          videoUrl: VIDEO_URLS.seg5,
          events: [
            { type: 'overspeed',  clipOffset: 420, severity: 'warning', label: 'Overspeed 68 km/h' },
          ],
        },
        {
          duration: 1200,
          videoUrl: VIDEO_URLS.seg6,
          events: [
            { type: 'sos',        clipOffset: 600, severity: 'critical', label: 'SOS Alert' },
            { type: 'harsh_turn', clipOffset: 900, severity: 'warning',  label: 'Harsh Turn' },
          ],
        },
      ],
    }),
  },

  DL04: {
    '2026-05-08': buildTrip({
      vehicleId: 'DL04',
      date: '2026-05-08',
      baseStartISO: '2026-05-08T06:45:00Z',
      gpsStart: { lat: 28.7495, lng: 77.0587 }, // Rohini
      gpsEnd:   { lat: 28.6292, lng: 77.2197 }, // Karol Bagh
      clips: [
        {
          duration: 600,
          videoUrl: VIDEO_URLS.seg3,
          events: [],
        },
        {
          duration: 600,
          videoUrl: VIDEO_URLS.seg4,
          events: [
            { type: 'overspeed', clipOffset: 280, severity: 'warning', label: 'Overspeed 72 km/h' },
          ],
        },
      ],
    }),
  },

  DL05: {
    '2026-05-08': buildTrip({
      vehicleId: 'DL05',
      date: '2026-05-08',
      baseStartISO: '2026-05-08T08:30:00Z',
      gpsStart: { lat: 28.5706, lng: 77.3218 }, // Noida Sector 18
      gpsEnd:   { lat: 28.6349, lng: 77.2307 }, // Pragati Maidan
      clips: [
        {
          duration: 840,
          videoUrl: VIDEO_URLS.seg1,
          events: [
            { type: 'overspeed',  clipOffset: 120, severity: 'warning',  label: 'Overspeed 95 km/h' },
            { type: 'harsh_turn', clipOffset: 480, severity: 'warning',  label: 'Harsh Turn' },
          ],
        },
        {
          duration: 840,
          videoUrl: VIDEO_URLS.seg2,
          events: [
            { type: 'braking',   clipOffset: 200, severity: 'info',     label: 'Hard Braking' },
            { type: 'sos',       clipOffset: 700, severity: 'critical', label: 'SOS Alert' },
          ],
        },
        {
          duration: 840,
          videoUrl: VIDEO_URLS.seg5,
          events: [
            { type: 'overspeed', clipOffset: 400, severity: 'warning', label: 'Overspeed 88 km/h' },
          ],
        },
      ],
    }),
  },
};

module.exports = trips;
