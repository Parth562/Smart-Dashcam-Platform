import React, { useState } from 'react';
import { Zap, RotateCcw, AlertOctagon, ArrowDownToLine } from 'lucide-react';

const EVENT_CONFIG = {
  overspeed: { icon: Zap,            color: 'text-orange-400',  bg: 'bg-orange-400',  label: 'Overspeed'     },
  harsh_turn: { icon: RotateCcw,     color: 'text-yellow-400',  bg: 'bg-yellow-400',  label: 'Harsh Turn'    },
  sos:        { icon: AlertOctagon,  color: 'text-red-500',     bg: 'bg-red-500',     label: 'SOS'           },
  braking:    { icon: ArrowDownToLine, color: 'text-blue-400',  bg: 'bg-blue-400',    label: 'Hard Braking'  },
};

export default function EventMarker({ event, totalDuration, onClick }) {
  const [showTooltip, setShowTooltip] = useState(false);
  const cfg = EVENT_CONFIG[event.type] || EVENT_CONFIG.overspeed;
  const Icon = cfg.icon;
  const leftPct = (event.tripOffset / totalDuration) * 100;

  return (
    <div
      className="absolute"
      style={{ left: `${leftPct}%`, bottom: '100%', transform: 'translateX(-50%)' }}
    >
      {/* Tooltip */}
      {showTooltip && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 px-2 py-1 bg-gray-900 text-white text-[10px] rounded whitespace-nowrap shadow-lg z-10">
          {event.label}
          <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
        </div>
      )}

      {/* Icon button */}
      <button
        onClick={(e) => { e.stopPropagation(); onClick(event); }}
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
        className={`${cfg.bg} text-white rounded-full w-4 h-4 flex items-center justify-center hover:scale-125 transition-transform shadow-md`}
        title={event.label}
      >
        <Icon size={9} />
      </button>

      {/* Stem line */}
      <div className={`w-px h-2 ${cfg.bg} mx-auto`} />
    </div>
  );
}
