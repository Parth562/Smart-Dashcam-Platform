import React, { useRef, useEffect } from 'react';
import VideoPlayer from './VideoPlayer';
import PlayerControls from './PlayerControls';
import TimelineBar from './TimelineBar';
import ClipInfoPanel from './ClipInfoPanel';
import PlaybackMap from './PlaybackMap';
import EventList from './EventList';
import { usePlayback, actions } from '../../context/PlaybackContext';
import { useKeyboardShortcuts } from '../../hooks/useKeyboardShortcuts';

export default function PlaybackLayout() {
  const { state, dispatch } = usePlayback();
  const { currentClip, isPlaying, currentClipIndex } = state;
  const playerRef = useRef(null);

  // Keyboard shortcuts (Space, Arrows)
  useKeyboardShortcuts(playerRef, true);

  // Auto-advance: when clip index changes and isPlaying, load new src + play
  const prevClipIndexRef = useRef(currentClipIndex);
  useEffect(() => {
    const player = playerRef.current;
    if (!player || player.isDisposed() || !currentClip) return;
    if (currentClipIndex !== prevClipIndexRef.current) {
      prevClipIndexRef.current = currentClipIndex;
      player.src({ src: currentClip.videoUrl, type: 'video/mp4' });
      player.currentTime(0);
      if (isPlaying) {
        player.one('loadedmetadata', () => player.play());
      }
    }
  }, [currentClipIndex, currentClip, isPlaying]);

  function handleTimeUpdate(currentClipTime) {
    dispatch(actions.tick(currentClipTime));
  }

  function handleEnded() {
    // Reducer advances clip index and keeps isPlaying:true
    // The useEffect above will then load the new clip and play it
    dispatch(actions.clipEnded());
  }

  function handleReady(player) {
    // Initial load — don't autoplay, wait for user
  }

  return (
    <div className="flex gap-4 h-full">
      {/* LEFT — 60% — video + timeline */}
      <div className="flex-[3] flex flex-col gap-3 min-w-0">
        {/* Video */}
        <div className="rounded-lg overflow-hidden shadow-md bg-black">
          <VideoPlayer
            src={currentClip?.videoUrl}
            onTimeUpdate={handleTimeUpdate}
            onEnded={handleEnded}
            onReady={handleReady}
            playerRef={playerRef}
          />
          <PlayerControls playerRef={playerRef} />
        </div>

        {/* Clip info */}
        <ClipInfoPanel />

        {/* Timeline */}
        <div className="bg-gray-900 rounded-lg overflow-visible relative">
          <TimelineBar playerRef={playerRef} />
        </div>
      </div>

      {/* RIGHT — 40% — map + events */}
      <div className="flex-[2] flex flex-col gap-3 min-w-0">
        {/* Map — grows to fill */}
        <div className="flex-1 min-h-0">
          <PlaybackMap />
        </div>

        {/* Event list — fixed height */}
        <div className="h-52 shrink-0">
          <EventList playerRef={playerRef} />
        </div>
      </div>
    </div>
  );
}
