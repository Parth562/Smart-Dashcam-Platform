import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { FleetProvider } from './context/FleetContext';
import { PlaybackProvider } from './context/PlaybackContext';
import Navbar from './components/layout/Navbar';
import Dashboard from './components/dashboard/Dashboard';
import PlaybackPage from './components/playback/PlaybackPage';

export default function App() {
  return (
    <FleetProvider>
      <PlaybackProvider>
        <div className="min-h-screen bg-slate-50 flex flex-col">
          <Navbar />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/playback/:vehicleId" element={<PlaybackPage />} />
            </Routes>
          </main>
        </div>
      </PlaybackProvider>
    </FleetProvider>
  );
}
