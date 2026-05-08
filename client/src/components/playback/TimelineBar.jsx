import React, { useRef, useCallback } from 'react';
import { usePlayback, actions } from '../../context/PlaybackContext';
import { secondsToHMS } from '../../utils/timeUtils';
import TimelineSegment from './TimelineSegment';
import EventMarker from './EventMarker';

// Number of time-label ticks to show
const TICK_COUNT = 6;

export default function TimelineBar({ playerRef }) {
  const { state, dispatch } = usePlayback();
  const {
    clips, allEvents, totalDuration,
    currentTripOffset, currentClipIndex, hoveredTripOffset,
  } = state;

  const barRef = useRef(null);

  // Convert click/mouse X pixel → trip offset in seconds
  function pixelToTripOffset(clientX) {
    const rect = barRef.current.getBoundingClientRect();
    const x = Math.max(0, Math.min(clientX - rect.left, rect.width));
    return (x / rect.width) * totalDuration;
  }

  const handleClick = useCallback(
    (e) => {
      if (!barRef.current || totalDuration === 0) return;
      const tripOffset = pixelToTripOffset(e.clientX);
      dispatch(actions.seekTripOffset(tripOffset));

      // Imperatively seek the Video.js player
      const player = playerRef?.current;
      if (player && !player.isDisposed()) {
        // Resolve which clip and clipTime this maps to
        const { clips: stateClips } = state;
        for (let i = 0; i < stateClips.length; i++) {
          const clip = stateClips[i];
          if (tripOffset >= clip.tripOffset && tripOffset < clip.tripOffset + clip.duration) {
            const clipTime = tripOffset - clip.tripOffset;
            if (i !== currentClipIndex) {
              // Different clip — load new src then seek
              player.src({ src: clip.videoUrl, type: 'video/mp4' });
              player.one('loadedmetadata', () => player.currentTime(clipTime));
            } else {
              // Same clip — just seek
              player.currentTime(clipTime);
            }
            break;
          }
        }
      }
    },
    [totalDuration, currentClipIndex, state, dispatch, playerRef]
  );

  const handleMouseMove = useCallback(
    (e) => {
      if (!barRef.current || totalDuration === 0) return;
      const tripOffset = pixelToTripOffset(e.clientX);
      dispatch(actions.hoverTimeline(tripOffset));
    },
    [totalDuration, dispatch]
  );

  const handleMouseLeave = useCallback(() => {
    dispatch(actions.clearHover());
  }, [dispatch]);

  function handleEventClick(event) {
    // Seek 2s before the event for context
    const targetOffset = Math.max(0, event.tripOffset - 2);
    dispatch(actions.seekTripOffset(targetOffset));

    const player = playerRef?.current;
    if (player && !player.isDisposed()) {
      for (const clip of state.clips) {
        if (targetOffset >= clip.tripOffset && targetOffset < clip.tripOffset + clip.duration) {
          const clipTime = targetOffset - clip.tripOffset;
          if (clip.index !== currentClipIndex) {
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

  const playheadPct = totalDuration > 0 ? (currentTripOffset / totalDuration) * 100 : 0;
  const hoverPct =
    hoveredTripOffset !== null && totalDuration > 0
      ? (hoveredTripOffset / totalDuration) * 100
      : null;

  // Time tick labels
  const ticks = Array.from({ length: TICK_COUNT }, (_, i) => {
    const offset = (i / (TICK_COUNT - 1)) * totalDuration;
    return { offset, pct: (offset / totalDuration) * 100, label: secondsToHMS(offset) };
  });

  return (
    <div className="bg-gray-900 px-4 pb-3 pt-2 select-none">
      {/* Event markers row */}
      <div className="relative h-6 mb-1">
        {allEvents.map((ev) => (
          <EventMarker
            key={ev.id}
            event={ev}
            totalDuration={totalDuration}
            onClick={handleEventClick}
          />
        ))}
      </div>

      {/* Timeline bar */}
      <div
        ref={barRef}
        className="timeline-bar relative h-3 bg-gray-700 rounded-full overflow-visible"
        onClick={handleClick}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {/* Clip segments */}
        {clips.map((clip) => (
          <TimelineSegment
            key={clip.id}
            clip={clip}
            totalDuration={totalDuration}
            isActive={clip.index === currentClipIndex}
          />
        ))}

        {/* Hover ghost line */}
        {hoverPct !== null && (
          <div
            className="absolute top-0 w-px h-full bg-white opacity-40 pointer-events-none"
            style={{ left: `${hoverPct}%` }}
          />
        )}

        {/* Playhead needle */}
        {totalDuration > 0 && (
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none z-10"
            style={{ left: `${playheadPct}%` }}
          >
            {/* Dot */}
            <div className="w-4 h-4 rounded-full bg-white shadow-lg border-2 border-gray-300" />
            {/* Vertical line through bar */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 w-px h-3 bg-white opacity-80 -mt-1.5" />
          </div>
        )}
      </div>

      {/* Time ticks */}
      <div className="relative mt-1.5 h-4">
        {ticks.map(({ offset, pct, label }) => (
          <span
            key={offset}
            className="absolute text-[10px] text-gray-500 -translate-x-1/2"
            style={{ left: `${pct}%` }}
          >
            {label}
          </span>
        ))}
      </div>

      {/* Hover time tooltip */}
      {hoverPct !== null && hoveredTripOffset !== null && (
        <div
          className="absolute bottom-16 bg-gray-800 text-white text-[10px] px-1.5 py-0.5 rounded shadow -translate-x-1/2 pointer-events-none z-20"
          style={{ left: `calc(1rem + ${hoverPct}%)` }}
        >
          {secondsToHMS(hoveredTripOffset)}
        </div>
      )}
    </div>
  );
}
