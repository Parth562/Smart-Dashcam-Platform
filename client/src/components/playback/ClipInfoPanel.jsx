import React from 'react';
import { Film, Clock } from 'lucide-react';
import { usePlayback } from '../../context/PlaybackContext';
import { secondsToHMS, formatTimestamp } from '../../utils/timeUtils';

export default function ClipInfoPanel() {
  const { state } = usePlayback();
  const { currentClip, currentClipTime, currentClipIndex, clips } = state;

  if (!currentClip) return null;

  return (
    <div className="bg-gray-800 rounded-lg px-4 py-2.5 flex items-center gap-4 text-xs text-gray-300">
      <div className="flex items-center gap-1.5 shrink-0">
        <Film size={13} className="text-emerald-400" />
        <span className="font-medium text-white">
          Clip {currentClipIndex + 1} of {clips.length}
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        <Clock size={12} className="text-gray-500" />
        <span>{secondsToHMS(currentClipTime)}</span>
        <span className="text-gray-600">/</span>
        <span className="text-gray-400">{secondsToHMS(currentClip.duration)}</span>
      </div>

      <div className="text-gray-500">
        Start: <span className="text-gray-300">{formatTimestamp(currentClip.startTime)}</span>
      </div>

      <div className="text-gray-500">
        End: <span className="text-gray-300">{formatTimestamp(currentClip.endTime)}</span>
      </div>

      {currentClip.events?.length > 0 && (
        <div className="ml-auto text-orange-400 flex items-center gap-1">
          <span>{currentClip.events.length} event{currentClip.events.length !== 1 ? 's' : ''}</span>
        </div>
      )}
    </div>
  );
}
