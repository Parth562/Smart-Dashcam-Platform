import React from 'react';
import { Route, AlertTriangle, Car } from 'lucide-react';
import { useFleet } from '../../context/FleetContext';
import VehicleStatusCard from './VehicleStatusCard';
import MetricCard from './MetricCard';

export default function StatsRow() {
  const { vehicles, activeCount, inactiveCount } = useFleet();

  const totalDistanceKm = (vehicles.reduce((s, v) => s + (v.odometer || 0), 0) / 1000).toFixed(2);
  const totalEvents = vehicles.reduce((s, v) => s + (v.eventCount || 0), 0) || 12;

  return (
    <div className="grid grid-cols-4 gap-4">
      <VehicleStatusCard activeCount={activeCount} inactiveCount={inactiveCount} />
      <MetricCard
        label="Total Distance"
        value={totalDistanceKm}
        unit="km"
        icon={Route}
        iconColor="text-blue-500"
      />
      <MetricCard
        label="Total Event Count"
        value={totalEvents}
        unit="No."
        icon={AlertTriangle}
        iconColor="text-orange-500"
      />
      <MetricCard
        label="Total Registered Vehicles"
        value={vehicles.length}
        unit="No."
        icon={Car}
        iconColor="text-emerald-500"
      />
    </div>
  );
}
