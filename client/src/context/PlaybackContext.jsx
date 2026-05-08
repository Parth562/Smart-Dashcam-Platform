import React, { createContext, useContext, useReducer } from 'react';
import { resolveClipFromOffset } from '../utils/timeUtils';

// ---------------------------------------------------------------------------
// Initial state
// ---------------------------------------------------------------------------
const initialState = {
  // Trip data
  tripData: null,
  clips: [],
  gpsTrack: [],
  allEvents: [],
  totalDuration: 0,

  // Playback position
  currentClipIndex: 0,
  currentClip: null,
  currentClipTime: 0,      // mirrors video.currentTime within current clip
  currentTripOffset: 0,    // absolute position from trip start (seconds)

  // Player state
  isPlaying: false,
  playbackRate: 1,
  volume: 1,
  isMuted: false,

  // UI
  isLoading: false,
  error: null,
  hoveredTripOffset: null,
};

// ---------------------------------------------------------------------------
// Reducer
// ---------------------------------------------------------------------------
function reducer(state, action) {
  switch (action.type) {
    case 'LOAD_TRIP_START':
      return { ...initialState, isLoading: true };

    case 'LOAD_TRIP_SUCCESS': {
      const { tripData } = action.payload;
      const clips = tripData.clips || [];
      return {
        ...initialState,
        tripData,
        clips,
        gpsTrack: tripData.gpsTrack || [],
        allEvents: tripData.allEvents || [],
        totalDuration: tripData.totalDuration || 0,
        currentClip: clips[0] || null,
        currentClipIndex: 0,
        isLoading: false,
      };
    }

    case 'LOAD_TRIP_ERROR':
      return { ...state, isLoading: false, error: action.payload.error };

    case 'PLAY':
      return { ...state, isPlaying: true };

    case 'PAUSE':
      return { ...state, isPlaying: false };

    case 'TOGGLE_PLAY':
      return { ...state, isPlaying: !state.isPlaying };

    // Called by VideoPlayer timeupdate event
    case 'TICK': {
      const { currentClipTime } = action.payload;
      const clip = state.currentClip;
      if (!clip) return state;
      return {
        ...state,
        currentClipTime,
        currentTripOffset: clip.tripOffset + currentClipTime,
      };
    }

    // Seek to arbitrary trip offset — resolves clip + clipTime
    case 'SEEK_TRIP_OFFSET': {
      const { tripOffset } = action.payload;
      const clamped = Math.max(0, Math.min(tripOffset, state.totalDuration));
      const { clip, clipIndex, clipTime } = resolveClipFromOffset(state.clips, clamped);
      return {
        ...state,
        currentClipIndex: clipIndex,
        currentClip: clip,
        currentClipTime: clipTime,
        currentTripOffset: clamped,
      };
    }

    // Video clip ended — advance to next clip
    case 'CLIP_ENDED': {
      const nextIndex = state.currentClipIndex + 1;
      if (nextIndex >= state.clips.length) {
        // End of trip
        return { ...state, isPlaying: false };
      }
      const nextClip = state.clips[nextIndex];
      return {
        ...state,
        currentClipIndex: nextIndex,
        currentClip: nextClip,
        currentClipTime: 0,
        currentTripOffset: nextClip.tripOffset,
        isPlaying: true,
      };
    }

    case 'NEXT_CLIP': {
      const nextIndex = state.currentClipIndex + 1;
      if (nextIndex >= state.clips.length) return state;
      const nextClip = state.clips[nextIndex];
      return {
        ...state,
        currentClipIndex: nextIndex,
        currentClip: nextClip,
        currentClipTime: 0,
        currentTripOffset: nextClip.tripOffset,
      };
    }

    case 'PREV_CLIP': {
      const prevIndex = state.currentClipIndex - 1;
      if (prevIndex < 0) return state;
      const prevClip = state.clips[prevIndex];
      return {
        ...state,
        currentClipIndex: prevIndex,
        currentClip: prevClip,
        currentClipTime: 0,
        currentTripOffset: prevClip.tripOffset,
      };
    }

    case 'SET_SPEED':
      return { ...state, playbackRate: action.payload.rate };

    case 'SET_VOLUME':
      return { ...state, volume: action.payload.volume, isMuted: action.payload.volume === 0 };

    case 'TOGGLE_MUTE':
      return { ...state, isMuted: !state.isMuted };

    case 'HOVER_TIMELINE':
      return { ...state, hoveredTripOffset: action.payload.tripOffset };

    case 'CLEAR_HOVER':
      return { ...state, hoveredTripOffset: null };

    default:
      return state;
  }
}

// ---------------------------------------------------------------------------
// Context + Provider
// ---------------------------------------------------------------------------
const PlaybackContext = createContext(null);

export function PlaybackProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  return (
    <PlaybackContext.Provider value={{ state, dispatch }}>
      {children}
    </PlaybackContext.Provider>
  );
}

export function usePlayback() {
  const ctx = useContext(PlaybackContext);
  if (!ctx) throw new Error('usePlayback must be used within PlaybackProvider');
  return ctx;
}

// ---------------------------------------------------------------------------
// Action creators (convenience)
// ---------------------------------------------------------------------------
export const actions = {
  loadTripStart: () => ({ type: 'LOAD_TRIP_START' }),
  loadTripSuccess: (tripData) => ({ type: 'LOAD_TRIP_SUCCESS', payload: { tripData } }),
  loadTripError: (error) => ({ type: 'LOAD_TRIP_ERROR', payload: { error } }),
  play: () => ({ type: 'PLAY' }),
  pause: () => ({ type: 'PAUSE' }),
  togglePlay: () => ({ type: 'TOGGLE_PLAY' }),
  tick: (currentClipTime) => ({ type: 'TICK', payload: { currentClipTime } }),
  seekTripOffset: (tripOffset) => ({ type: 'SEEK_TRIP_OFFSET', payload: { tripOffset } }),
  clipEnded: () => ({ type: 'CLIP_ENDED' }),
  nextClip: () => ({ type: 'NEXT_CLIP' }),
  prevClip: () => ({ type: 'PREV_CLIP' }),
  setSpeed: (rate) => ({ type: 'SET_SPEED', payload: { rate } }),
  setVolume: (volume) => ({ type: 'SET_VOLUME', payload: { volume } }),
  toggleMute: () => ({ type: 'TOGGLE_MUTE' }),
  hoverTimeline: (tripOffset) => ({ type: 'HOVER_TIMELINE', payload: { tripOffset } }),
  clearHover: () => ({ type: 'CLEAR_HOVER' }),
};
