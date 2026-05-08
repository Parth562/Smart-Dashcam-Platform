import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Camera, LayoutDashboard, MonitorPlay, BarChart2, Bell, User } from 'lucide-react';

const navLinks = [
  { label: 'Dashboard', to: '/', icon: LayoutDashboard },
  { label: 'Monitor', to: '/monitor', icon: MonitorPlay },
  { label: 'Report', to: '/report', icon: BarChart2 },
];

export default function Navbar() {
  const { pathname } = useLocation();
  const [notifCount] = useState(3);

  return (
    <nav className="bg-gray-900 text-white h-14 flex items-center px-6 gap-8 sticky top-0 z-50 shadow-lg">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 shrink-0">
        <Camera size={22} className="text-emerald-400" />
        <span className="font-bold text-lg tracking-tight">okDriver</span>
      </Link>

      {/* Nav links */}
      <div className="flex items-center gap-1">
        {navLinks.map(({ label, to, icon: Icon }) => {
          const active = pathname === to || (to !== '/' && pathname.startsWith(to));
          return (
            <Link
              key={to}
              to={to}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                active
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-400 hover:text-white hover:bg-gray-800'
              }`}
            >
              <Icon size={15} />
              {label}
              {active && (
                <span className="ml-1 w-1.5 h-1.5 rounded-full bg-blue-400 inline-block" />
              )}
            </Link>
          );
        })}
      </div>

      {/* Spacer */}
      <div className="flex-1" />

      {/* Notifications */}
      <button className="relative p-1.5 text-gray-400 hover:text-white transition-colors">
        <Bell size={18} />
        {notifCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 bg-red-500 text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
            {notifCount}
          </span>
        )}
      </button>

      {/* Profile */}
      <div className="flex items-center gap-2 cursor-pointer group">
        <div className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-semibold">
          D
        </div>
        <span className="text-sm text-gray-300 group-hover:text-white transition-colors">demo</span>
      </div>
    </nav>
  );
}
