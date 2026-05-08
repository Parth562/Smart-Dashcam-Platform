import React from 'react';
import { CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function VehicleStatusCard({ activeCount, inactiveCount }) {
  return (
    <div className="bg-black text-white rounded-lg p-5 flex flex-col justify-between h-full min-h-[140px] shadow-md">
      <div className="space-y-3">
        {/* Active */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 size={18} className="text-emerald-400" />
            <span className="text-sm text-gray-300">Active Vehicles</span>
          </div>
          <span className="text-2xl font-bold text-emerald-400">{activeCount}</span>
        </div>

        {/* Inactive */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle size={18} className="text-red-400" />
            <span className="text-sm text-gray-300">Inactive Vehicles</span>
          </div>
          <span className="text-2xl font-bold text-white">{inactiveCount}</span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-4 pt-3 border-t border-gray-700 flex items-center justify-between">
        <span className="text-xs text-gray-500">Updated to 08-05-2026</span>
        <Link
          to="/"
          className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 transition-colors"
        >
          View all vehicles <ArrowRight size={12} />
        </Link>
      </div>
    </div>
  );
}
