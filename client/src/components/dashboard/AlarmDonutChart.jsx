import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import { ChevronDown } from 'lucide-react';

const ALARM_DATA = [
  { name: 'Harsh Turning', value: 35, color: '#1E293B' },
  { name: 'Overspeed',     value: 45, color: '#64748B' },
  { name: 'SOS Alert',     value: 20, color: '#F97316' },
];

const CustomTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg px-3 py-2 text-xs">
        <span className="font-medium text-gray-700">{payload[0].name}</span>
        <span className="ml-2 text-gray-500">{payload[0].value}%</span>
      </div>
    );
  }
  return null;
};

export default function AlarmDonutChart() {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 p-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-800">Alarm Type Ratio</h3>
        <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 transition-colors">
          Last 7 days <ChevronDown size={13} />
        </button>
      </div>

      {/* Chart */}
      <div className="h-44">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={ALARM_DATA}
              cx="50%"
              cy="50%"
              innerRadius={50}
              outerRadius={75}
              paddingAngle={3}
              dataKey="value"
            >
              {ALARM_DATA.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip />} />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Legend */}
      <div className="space-y-2 mt-2">
        {ALARM_DATA.map((item) => (
          <div key={item.name} className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-sm inline-block shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span className="text-xs text-gray-500">{item.name}</span>
            </div>
            <span className="text-xs font-medium text-gray-700">{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}
