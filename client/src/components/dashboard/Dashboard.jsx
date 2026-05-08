import React from 'react';
import StatsRow from './StatsRow';
import LiveMap from './LiveMap';
import AlarmDonutChart from './AlarmDonutChart';
import DistanceBarChart from './DistanceBarChart';
import VehicleTable from './VehicleTable';

export default function Dashboard() {
  return (
    <div className="p-6 space-y-5 max-w-screen-2xl mx-auto">
      <StatsRow />
      <LiveMap />

      {/* Charts row — 1/3 donut + 2/3 bar */}
      <div className="grid grid-cols-3 gap-4">
        <AlarmDonutChart />
        <div className="col-span-2">
          <DistanceBarChart />
        </div>
      </div>

      <VehicleTable />
    </div>
  );
}
