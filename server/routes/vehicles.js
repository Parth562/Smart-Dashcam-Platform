const express = require('express');
const router = express.Router();
const vehicles = require('../data/vehicles');

// GET /api/vehicles
router.get('/', (req, res) => {
  res.json(vehicles);
});

// GET /api/vehicles/:vehicleId
router.get('/:vehicleId', (req, res) => {
  const vehicle = vehicles.find((v) => v.id === req.params.vehicleId);
  if (!vehicle) return res.status(404).json({ error: 'Vehicle not found' });
  res.json(vehicle);
});

module.exports = router;
