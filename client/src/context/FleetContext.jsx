import React, { createContext, useContext, useEffect, useState } from 'react';
import { fetchVehicles } from '../services/api';

const FleetContext = createContext(null);

export function FleetProvider({ children }) {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchVehicles()
      .then(setVehicles)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const activeCount = vehicles.filter((v) => v.status === 'online').length;
  const inactiveCount = vehicles.filter((v) => v.status !== 'online').length;
  const totalDistance = vehicles.reduce((sum, v) => sum + (v.odometer || 0), 0);

  return (
    <FleetContext.Provider
      value={{ vehicles, loading, error, activeCount, inactiveCount, totalDistance }}
    >
      {children}
    </FleetContext.Provider>
  );
}

export function useFleet() {
  const ctx = useContext(FleetContext);
  if (!ctx) throw new Error('useFleet must be used within FleetProvider');
  return ctx;
}
