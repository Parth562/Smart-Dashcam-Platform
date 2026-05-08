import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, ChevronDown } from 'lucide-react';
import { fetchVehicle, fetchTripDates, fetchTrip } from '../../services/api';
import { usePlayback, actions } from '../../context/PlaybackContext';
import { formatTimestamp } from '../../utils/timeUtils';
import PlaybackLayout from './PlaybackLayout';

export default function PlaybackPage() {
  const { vehicleId } = useParams();
  const navigate = useNavigate();
  const { state, dispatch } = usePlayback();
  const { isLoading, error, currentClip, isPlaying, currentClipIndex, clips } = state;

  const [vehicle, setVehicle] = useState(null);
  const [dates, setDates] = useState([]);
  const [selectedDate, setSelectedDate] = useState('2026-05-08');

  // Load vehicle info + available dates
  useEffect(() => {
    Promise.all([fetchVehicle(vehicleId), fetchTripDates(vehicleId)])
      .then(([v, d]) => {
        setVehicle(v);
        setDates(d);
        if (d.length > 0 && !d.includes(selectedDate)) setSelectedDate(d[0]);
      })
      .catch((err) => console.error('Failed to fetch vehicle:', err));
  }, [vehicleId]);

  // Load trip when vehicle or date changes
  useEffect(() => {
    if (!vehicleId || !selectedDate) return;
    dispatch(actions.loadTripStart());
    fetchTrip(vehicleId, selectedDate)
      .then((trip) => dispatch(actions.loadTripSuccess(trip)))
      .catch((err) => dispatch(actions.loadTripError(err.message)));
  }, [vehicleId, selectedDate]);

  // Auto-advance: when clip changes AND isPlaying, the VideoPlayer useEffect
  // will load the new src. We need to ensure the player plays after src change.
  // This is handled inside VideoPlayer's src-change effect + PlaybackLayout.handleEnded.

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-gray-500 text-sm animate-pulse">Loading trip data...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <div className="text-red-500 text-sm">{error}</div>
        <button onClick={() => navigate('/')} className="text-sm text-blue-500 hover:underline">
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="p-5 max-w-screen-2xl mx-auto flex flex-col gap-4" style={{ height: 'calc(100vh - 3.5rem)' }}>
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 transition-colors"
          >
            <ArrowLeft size={15} />
            Dashboard
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-sm font-semibold text-gray-800">
            History Playback — {vehicle?.vehicleNo || vehicleId}
          </span>
          {vehicle && (
            <span className="text-xs text-gray-400">({vehicle.driver})</span>
          )}
        </div>

        {/* Date picker */}
        <div className="flex items-center gap-2">
          <Calendar size={14} className="text-gray-400" />
          <select
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="text-sm border border-gray-200 rounded-md px-2 py-1 bg-white text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {dates.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Main layout */}
      <div className="flex-1 min-h-0">
        {currentClip ? (
          <PlaybackLayout />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-400 text-sm">
            No trip data available for selected date.
          </div>
        )}
      </div>
    </div>
  );
}
