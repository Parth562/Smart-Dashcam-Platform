import { useEffect } from 'react';
import { usePlayback, actions } from '../context/PlaybackContext';

/**
 * Global keyboard shortcuts for the playback page.
 *
 * Space          → toggle play/pause
 * ArrowRight     → seek +10s
 * ArrowLeft      → seek -10s
 * Shift+ArrowRight → next clip
 * Shift+ArrowLeft  → prev clip
 */
export function useKeyboardShortcuts(playerRef, enabled = true) {
  const { state, dispatch } = usePlayback();

  useEffect(() => {
    if (!enabled) return;

    function onKeyDown(e) {
      // Don't fire if focus is on an input/select/textarea
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      const player = playerRef?.current;

      switch (e.key) {
        case ' ':
        case 'Space': {
          e.preventDefault();
          if (!player || player.isDisposed()) return;
          if (state.isPlaying) {
            player.pause();
            dispatch(actions.pause());
          } else {
            player.play();
            dispatch(actions.play());
          }
          break;
        }

        case 'ArrowRight': {
          e.preventDefault();
          if (e.shiftKey) {
            // Next clip
            if (state.currentClipIndex < state.clips.length - 1) {
              dispatch(actions.nextClip());
            }
          } else {
            // Seek +10s
            const target = Math.min(state.currentTripOffset + 10, state.totalDuration);
            dispatch(actions.seekTripOffset(target));
            if (player && !player.isDisposed()) {
              const newClipTime = target - (state.currentClip?.tripOffset || 0);
              if (newClipTime >= 0 && newClipTime <= (state.currentClip?.duration || 0)) {
                player.currentTime(newClipTime);
              }
            }
          }
          break;
        }

        case 'ArrowLeft': {
          e.preventDefault();
          if (e.shiftKey) {
            // Prev clip
            if (state.currentClipIndex > 0) {
              dispatch(actions.prevClip());
            }
          } else {
            // Seek -10s
            const target = Math.max(state.currentTripOffset - 10, 0);
            dispatch(actions.seekTripOffset(target));
            if (player && !player.isDisposed()) {
              const newClipTime = target - (state.currentClip?.tripOffset || 0);
              if (newClipTime >= 0) {
                player.currentTime(newClipTime);
              }
            }
          }
          break;
        }

        default:
          break;
      }
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [enabled, state, dispatch, playerRef]);
}
