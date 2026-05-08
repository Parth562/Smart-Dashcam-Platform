import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, CircleMarker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { usePlayback } from '../../context/PlaybackContext';
import { useGpsInterpolation } from '../../hooks/useGpsInterpolation';
import { buildPolyline } from '../../utils/gpsUtils';
import { formatTimestamp } from '../../utils/timeUtils';

// Fix Leaflet icon in Vite
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Moving vehicle icon
const vehicleIcon = L.divIcon({
  html: `<div style="
    width:28px;height:28px;
    background:#10B981;
    border:3px solid white;
    border-radius:50%;
    box-shadow:0 2px 8px rgba(0,0,0,0.4);
    display:flex;align-items:center;justify-content:center;
    font-size:14px;
  ">🚗</div>`,
  iconSize: [28, 28],
  iconAnchor: [14, 14],
  className: '',
});

const EVENT_COLORS = {
  overspeed:  '#F97316',
  harsh_turn: '#EAB308',
  sos:        '#EF4444',
  braking:    '#3B82F6',
};

// Component to fly map to vehicle position smoothly
function TrackingMarker({ position }) {
  const map = useMap();
  useEffect(() => {
    if (position) {
      map.setView([position.lat, position.lng], map.getZoom(), { animate: true, duration: 0.25 });
    }
  }, [position, map]);
  return position ? <Marker position={[position.lat, position.lng]} icon={vehicleIcon} /> : null;
}

export default function PlaybackMap() {
  const { state } = usePlayback();
  const { gpsTrack, allEvents, currentTripOffset } = state;

  const markerPos = useGpsInterpolation(gpsTrack, currentTripOffset);
  const routePolyline = buildPolyline(gpsTrack);

  // Map center defaults to first GPS point or Delhi
  const center =
    gpsTrack.length > 0 ? [gpsTrack[0].lat, gpsTrack[0].lng] : [28.6139, 77.209];

  return (
    <div className="h-full rounded-lg overflow-hidden border border-gray-200">
      <MapContainer
        center={center}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
      >
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />

        {/* Route polyline — past portion in emerald, full in slate */}
        {routePolyline.length > 0 && (
          <Polyline positions={routePolyline} color="#94a3b8" weight={3} opacity={0.5} />
        )}

        {/* Driven portion — up to current position */}
        {routePolyline.length > 0 && (
          <Polyline
            positions={routePolyline.filter((_, i) => {
              const pt = gpsTrack[i];
              return pt && pt.tripOffset <= currentTripOffset;
            })}
            color="#10B981"
            weight={4}
            opacity={0.85}
          />
        )}

        {/* Event pins */}
        {allEvents.map((ev) => {
          // Find nearest GPS point to this event's tripOffset
          const nearestPt = gpsTrack.reduce(
            (best, pt) =>
              Math.abs(pt.tripOffset - ev.tripOffset) < Math.abs(best.tripOffset - ev.tripOffset)
                ? pt
                : best,
            gpsTrack[0] || { tripOffset: 0, lat: center[0], lng: center[1] }
          );
          return (
            <CircleMarker
              key={ev.id}
              center={[nearestPt.lat, nearestPt.lng]}
              radius={7}
              pathOptions={{
                color: 'white',
                fillColor: EVENT_COLORS[ev.type] || '#64748B',
                fillOpacity: 0.9,
                weight: 2,
              }}
            >
              <Popup>
                <div className="text-xs">
                  <div className="font-semibold">{ev.label}</div>
                  <div className="text-gray-500 mt-0.5">{formatTimestamp(ev.timestamp)}</div>
                </div>
              </Popup>
            </CircleMarker>
          );
        })}

        {/* Vehicle marker — moves with playback */}
        <TrackingMarker position={markerPos} />
      </MapContainer>
    </div>
  );
}
