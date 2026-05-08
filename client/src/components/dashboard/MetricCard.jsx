import React from 'react';
import { ChevronDown } from 'lucide-react';

export default function MetricCard({ label, value, unit, icon: Icon, iconColor = 'text-blue-500' }) {
  return (
    <div className="bg-white rounded-lg p-5 shadow-sm border border-gray-100 flex flex-col justify-between min-h-[140px]">
      {/* Header */}
      <div className="flex items-start justify-between">
        <span className="text-sm text-gray-500 font-medium leading-tight">{label}</span>
        {Icon && (
          <div className={`${iconColor} bg-gray-50 p-1.5 rounded-md`}>
            <Icon size={18} />
          </div>
        )}
      </div>

      {/* Value */}
      <div className="my-2">
        <span className="text-3xl font-bold text-gray-800">{value}</span>
        {unit && <span className="ml-1 text-sm text-gray-400">{unit}</span>}
      </div>

      {/* Footer */}
      <div className="flex items-center gap-1 text-xs text-gray-400 cursor-pointer hover:text-gray-600 transition-colors w-fit">
        <span>This week</span>
        <ChevronDown size={13} />
      </div>
    </div>
  );
}
