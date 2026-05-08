import React, { useState } from 'react';
import { Eye, Pencil, Trash2, History, ChevronDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useFleet } from '../../context/FleetContext';

const TABS = ['Registered', 'Active', 'Inactive'];

export default function VehicleTable() {
  const { vehicles } = useFleet();
  const [activeTab, setActiveTab] = useState('Registered');
  const navigate = useNavigate();

  const filtered = vehicles.filter((v) => {
    if (activeTab === 'Active') return v.status === 'online';
    if (activeTab === 'Inactive') return v.status !== 'online';
    return true;
  });

  const statusBadge = (status) => {
    if (status === 'online') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block" />
          Active
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-600 border border-red-200">
        <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block" />
        {status === 'idle' ? 'Idle' : 'Offline'}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100">
      {/* Header */}
      <div className="px-5 py-3 border-b border-gray-100 flex items-center justify-between">
        <div className="flex items-center gap-1">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
                activeTab === tab
                  ? 'bg-gray-900 text-white'
                  : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <button className="flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 border border-gray-200 rounded px-2 py-1 transition-colors">
            7 Days Alerts <ChevronDown size={12} />
          </button>
          <span className="text-xs text-gray-500">
            {vehicles.filter((v) => v.status === 'online').length} Active — {vehicles.length} Total
          </span>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {['NO.', 'VEHICLE NO.', 'TYPE', 'ENGINE NO.', 'DEVICE', 'DRIVER', 'PHONE', 'ADDRESS', 'IMEI', 'STATUS', 'ACTION'].map(
                (h) => (
                  <th
                    key={h}
                    className="px-4 py-2.5 text-left text-xs font-semibold text-gray-500 uppercase tracking-wide whitespace-nowrap"
                  >
                    {h}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {filtered.map((v, i) => (
              <tr key={v.id} className="border-b border-gray-50 hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3 text-gray-500 text-xs">{i + 1}</td>
                <td className="px-4 py-3 font-medium text-gray-800 whitespace-nowrap">{v.vehicleNo}</td>
                <td className="px-4 py-3 text-gray-600 whitespace-nowrap">{v.type}</td>
                <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{v.engineNo}</td>
                <td className="px-4 py-3 text-gray-500 text-xs whitespace-nowrap">{v.primaryDevice}</td>
                <td className="px-4 py-3 text-gray-700 whitespace-nowrap">{v.driver}</td>
                <td className="px-4 py-3 text-gray-500 text-xs">{v.phone}</td>
                <td className="px-4 py-3 text-gray-500 text-xs max-w-[140px] truncate">{v.address}</td>
                <td className="px-4 py-3 text-gray-400 text-xs font-mono">{v.imei}</td>
                <td className="px-4 py-3">{statusBadge(v.status)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5">
                    <button className="p-1 border border-gray-200 rounded hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors">
                      <Eye size={13} />
                    </button>
                    <button className="p-1 border border-gray-200 rounded hover:bg-gray-50 text-gray-500 hover:text-gray-700 transition-colors">
                      <Pencil size={13} />
                    </button>
                    <button
                      onClick={() => navigate(`/playback/${v.id}`)}
                      className="p-1 border border-blue-200 rounded hover:bg-blue-50 text-blue-500 hover:text-blue-600 transition-colors"
                      title="History Playback"
                    >
                      <History size={13} />
                    </button>
                    <button className="p-1 border border-red-200 rounded hover:bg-red-50 text-red-400 hover:text-red-600 transition-colors">
                      <Trash2 size={13} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={11} className="px-4 py-8 text-center text-gray-400 text-sm">
                  No vehicles found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
