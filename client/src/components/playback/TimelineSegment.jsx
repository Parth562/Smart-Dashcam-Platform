import React from 'react';

const SEGMENT_COLORS = [
  'bg-emerald-500',
  'bg-emerald-400',
  'bg-teal-500',
  'bg-teal-400',
];

export default function TimelineSegment({ clip, totalDuration, isActive }) {
  const leftPct = (clip.tripOffset / totalDuration) * 100;
  const widthPct = (clip.duration / totalDuration) * 100;
  const color = SEGMENT_COLORS[clip.index % SEGMENT_COLORS.length];

  return (
    <div
      className={`absolute top-0 h-full rounded-sm transition-opacity ${color} ${
        isActive ? 'opacity-100 ring-1 ring-white ring-inset' : 'opacity-75 hover:opacity-90'
      }`}
      style={{
        left: `${leftPct}%`,
        width: `${Math.max(widthPct, 0.5)}%`,
      }}
      title={`Clip ${clip.index + 1} — ${Math.round(clip.duration / 60)} min`}
    />
  );
}
