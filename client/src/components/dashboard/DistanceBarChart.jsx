import React, { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { useFleet } from '../../context/FleetContext';

const RANGE_OPTIONS = ['This Week', 'This Month', 'This Year'];

function getDistanceData(vehicles) {
  return vehicles.map((v) => ({
    name: v.vehicleNo || v.name,
    distance: parseFloat(((v.odometer || 0) / 1000 / 100).toFixed(1)),
  }));
}

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
        <div className="font-medium text-gray-700">{label}</div>
        <div className="text-gray-500 mt-0.5">{payload[0].value} km</div>
      </div>
    );
  }
  return null;
};

export default function DistanceBarChart() {
  const { vehicles } = useFleet();
  const [range, setRange] = useState('This Week');
  const data = getDistanceData(vehicles);

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-800">Vehicle Distance Overview</h3>
        <div className="flex items-center bg-gray-100 rounded-lg p-0.5 gap-0.5">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt}
              onClick={() => setRange(opt)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                range === opt
                  ? 'bg-gray-800 text-white shadow-sm'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>

      {/* Chart */}
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 16, bottom: 0, left: 8 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
            <XAxis type="number" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{ fontSize: 11, fill: '#64748b' }}
              axisLine={false}
              tickLine={false}
              width={90}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#f8fafc' }} />
            <Bar dataKey="distance" fill="#1E293B" radius={[0, 4, 4, 0]} barSize={16} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
