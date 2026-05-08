import React from 'react';
import {
  Play, Pause, SkipBack, SkipForward, Volume2, VolumeX,
} from 'lucide-react';
import { usePlayback, actions } from '../../context/PlaybackContext';
import { secondsToHMS } from '../../utils/timeUtils';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

export default function PlayerControls({ playerRef }) {
  const { state, dispatch } = usePlayback();
  const {
    isPlaying, playbackRate, isMuted, volume,
    currentTripOffset, totalDuration, currentClipIndex, clips,
  } = state;

  function handlePlayPause() {
    const player = playerRef?.current;
    if (!player || player.isDisposed()) return;
    if (isPlaying) {
      player.pause();
      dispatch(actions.pause());
    } else {
      player.play();
      dispatch(actions.play());
    }
  }

  function handlePrev() {
    const player = playerRef?.current;
    if (!player || currentClipIndex <= 0) return;
    dispatch(actions.prevClip());
  }

  function handleNext() {
    const player = playerRef?.current;
    if (!player || currentClipIndex >= clips.length - 1) return;
    dispatch(actions.nextClip());
  }

  function handleSpeedChange(rate) {
    const player = playerRef?.current;
    if (player && !player.isDisposed()) player.playbackRate(rate);
    dispatch(actions.setSpeed(rate));
  }

  function handleMuteToggle() {
    const player = playerRef?.current;
    if (player && !player.isDisposed()) player.muted(!isMuted);
    dispatch(actions.toggleMute());
  }

  const progress = totalDuration > 0 ? (currentTripOffset / totalDuration) * 100 : 0;

  return (
    <div className="bg-gray-900 rounded-b-lg px-4 py-3 flex items-center gap-3">
      {/* Prev clip */}
      <button
        onClick={handlePrev}
        disabled={currentClipIndex <= 0}
        className="text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
        title="Previous clip (Shift+←)"
      >
        <SkipBack size={18} />
      </button>

      {/* Play / Pause */}
      <button
        onClick={handlePlayPause}
        className="w-9 h-9 rounded-full bg-white text-gray-900 flex items-center justify-center hover:bg-gray-200 transition-colors shrink-0"
        title="Play/Pause (Space)"
      >
        {isPlaying ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
      </button>

      {/* Next clip */}
      <button
        onClick={handleNext}
        disabled={currentClipIndex >= clips.length - 1}
        className="text-gray-400 hover:text-white disabled:opacity-30 transition-colors"
        title="Next clip (Shift+→)"
      >
        <SkipForward size={18} />
      </button>

      {/* Time display */}
      <div className="text-xs text-gray-400 font-mono shrink-0">
        <span className="text-white">{secondsToHMS(currentTripOffset)}</span>
        <span className="mx-1">/</span>
        {secondsToHMS(totalDuration)}
      </div>

      {/* Progress bar (visual only — clicking handled by TimelineBar above) */}
      <div className="flex-1 h-1.5 bg-gray-700 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 transition-all"
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Speed */}
      <div className="flex items-center gap-1">
        {SPEED_OPTIONS.map((rate) => (
          <button
            key={rate}
            onClick={() => handleSpeedChange(rate)}
            className={`text-xs px-1.5 py-0.5 rounded transition-colors ${
              playbackRate === rate
                ? 'bg-white text-gray-900 font-bold'
                : 'text-gray-400 hover:text-white'
            }`}
          >
            {rate}x
          </button>
        ))}
      </div>

      {/* Mute */}
      <button
        onClick={handleMuteToggle}
        className="text-gray-400 hover:text-white transition-colors"
        title="Mute/Unmute"
      >
        {isMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>

      {/* Clip counter */}
      <div className="text-xs text-gray-500 shrink-0">
        Clip {currentClipIndex + 1}/{clips.length}
      </div>
    </div>
  );
}
