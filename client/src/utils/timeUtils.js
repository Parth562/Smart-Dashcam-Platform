/**
 * Convert seconds to HH:MM:SS string
 */
export function secondsToHMS(totalSeconds) {
  const s = Math.floor(totalSeconds);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/**
 * Convert seconds to MM:SS string (always)
 */
export function secondsToMS(totalSeconds) {
  const s = Math.floor(totalSeconds);
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

/**
 * Given trip clips array and a tripOffset (seconds),
 * find the clip containing that offset and return { clip, clipTime }.
 */
export function resolveClipFromOffset(clips, tripOffset) {
  for (let i = 0; i < clips.length; i++) {
    const clip = clips[i];
    const clipEnd = clip.tripOffset + clip.duration;
    if (tripOffset >= clip.tripOffset && tripOffset < clipEnd) {
      return { clip, clipIndex: i, clipTime: tripOffset - clip.tripOffset };
    }
  }
  // If tripOffset >= total duration, clamp to last clip end
  const last = clips[clips.length - 1];
  return { clip: last, clipIndex: clips.length - 1, clipTime: last.duration };
}

/**
 * Format ISO timestamp to local time string (HH:MM:SS)
 */
export function formatTimestamp(isoString) {
  if (!isoString) return '--:--:--';
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-IN', { hour12: false });
}
