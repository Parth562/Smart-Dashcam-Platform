const express = require('express');
const router = express.Router();
const trips = require('../data/trips');

// GET /api/trips/:vehicleId — available dates for a vehicle
router.get('/:vehicleId', (req, res) => {
  const vehicleTrips = trips[req.params.vehicleId];
  if (!vehicleTrips) return res.status(404).json({ error: 'No trips for vehicle' });
  res.json(Object.keys(vehicleTrips));
});

// GET /api/trips/:vehicleId/:date — full trip with flattened events
router.get('/:vehicleId/:date', (req, res) => {
  const { vehicleId, date } = req.params;
  const trip = trips[vehicleId]?.[date];
  if (!trip) return res.status(404).json({ error: 'Trip not found' });

  // Flatten events from all clips into a top-level array for convenience
  const allEvents = trip.clips.flatMap((clip) =>
    clip.events.map((ev) => ({ ...ev, clipId: clip.id, clipIndex: clip.index }))
  );

  res.json({ ...trip, allEvents });
});

module.exports = router;
