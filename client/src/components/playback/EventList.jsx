import React from 'react';
import { Zap, RotateCcw, AlertOctagon, ArrowDownToLine } from 'lucide-react';
import { usePlayback, actions } from '../../context/PlaybackContext';
import { formatTimestamp, secondsToHMS } from '../../utils/timeUtils';

const EVENT_CONFIG = {
  overspeed:  { icon: Zap,              color: 'text-orange-500',  bg: 'bg-orange-50',  border: 'border-orange-200' },
  harsh_turn: { icon: RotateCcw,        color: 'text-yellow-600',  bg: 'bg-yellow-50',  border: 'border-yellow-200' },
  sos:        { icon: AlertOctagon,     color: 'text-red-600',     bg: 'bg-red-50',     border: 'border-red-200'    },
  braking:    { icon: ArrowDownToLine,  color: 'text-blue-500',    bg: 'bg-blue-50',    border: 'border-blue-200'   },
};

export default function EventList({ playerRef }) {
  const { state, dispatch } = usePlayback();
  const { allEvents, currentTripOffset } = state;

  function handleClick(event) {
    const targetOffset = Math.max(0, event.tripOffset - 2);
    dispatch(actions.seekTripOffset(targetOffset));

    const player = playerRef?.current;
    if (player && !player.isDisposed()) {
      for (const clip of state.clips) {
        if (targetOffset >= clip.tripOffset && targetOffset < clip.tripOffset + clip.duration) {
          const clipTime = targetOffset - clip.tripOffset;
          if (clip.index !== state.currentClipIndex) {
            player.src({ src: clip.videoUrl, type: 'video/mp4' });
            player.one('loadedmetadata', () => player.currentTime(clipTime));
          } else {
            player.currentTime(clipTime);
          }
          break;
        }
      }
    }
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 flex flex-col h-full">
      <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between shrink-0">
        <h3 className="text-sm font-semibold text-gray-800">Events</h3>
        <span className="text-xs text-gray-400">{allEvents.length} total</span>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {allEvents.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-sm text-gray-400">
            No events recorded
          </div>
        ) : (
          <div className="divide-y divide-gray-50">
            {allEvents.map((ev) => {
              const cfg = EVENT_CONFIG[ev.type] || EVENT_CONFIG.overspeed;
              const Icon = cfg.icon;
              const isPast = ev.tripOffset <= currentTripOffset;

              return (
                <button
                  key={ev.id}
                  onClick={() => handleClick(ev)}
                  className={`w-full text-left px-4 py-2.5 flex items-start gap-3 hover:bg-gray-50 transition-colors ${
                    isPast ? 'opacity-100' : 'opacity-50'
                  }`}
                >
                  <div className={`mt-0.5 p-1 rounded ${cfg.bg} ${cfg.border} border shrink-0`}>
                    <Icon size={11} className={cfg.color} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-gray-700 truncate">{ev.label}</div>
                    <div className="text-[10px] text-gray-400 mt-0.5">
                      {secondsToHMS(ev.tripOffset)} — {formatTimestamp(ev.timestamp)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
