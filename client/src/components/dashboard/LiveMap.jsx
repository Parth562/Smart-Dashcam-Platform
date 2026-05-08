import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useFleet } from '../../context/FleetContext';

// Fix Leaflet default icon paths broken by Vite bundling
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Color-coded icon per status
function statusIcon(status) {
  const color = status === 'online' ? '#10B981' : status === 'idle' ? '#F59E0B' : '#EF4444';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="32" viewBox="0 0 24 32">
    <path d="M12 0C5.373 0 0 5.373 0 12c0 9 12 20 12 20s12-11 12-20C24 5.373 18.627 0 12 0z" fill="${color}"/>
    <circle cx="12" cy="12" r="5" fill="white"/>
  </svg>`;
  return L.divIcon({
    html: svg,
    iconSize: [24, 32],
    iconAnchor: [12, 32],
    popupAnchor: [0, -34],
    className: '',
  });
}

function FitBoundsOnLoad({ vehicles }) {
  const map = useMap();
  useEffect(() => {
    if (vehicles.length > 0) {
      const bounds = vehicles.map((v) => [v.lat, v.lng]);
      map.fitBounds(bounds, { padding: [40, 40] });
    }
  }, [vehicles, map]);
  return null;
}

export default function LiveMap() {
  const { vehicles } = useFleet();

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3 flex items-center justify-between border-b border-gray-100">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold text-gray-800">Vehicle Live Monitoring</span>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span>Total <strong className="text-gray-700">{vehicles.length}</strong></span>
            <span>Active <strong className="text-emerald-600">{vehicles.filter(v => v.status === 'online').length}</strong></span>
            <span>Inactive <strong className="text-red-500">{vehicles.filter(v => v.status !== 'online').length}</strong></span>
          </div>
        </div>
      </div>

      {/* Map */}
      <div className="h-96">
        <MapContainer
          center={[28.6139, 77.2090]}
          zoom={11}
          style={{ height: '100%', width: '100%' }}
          zoomControl={true}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          />
          {vehicles.map((v) => (
            <Marker key={v.id} position={[v.lat, v.lng]} icon={statusIcon(v.status)}>
              <Popup>
                <div className="text-xs">
                  <div className="font-semibold text-gray-800">{v.name}</div>
                  <div className="text-gray-500">{v.driver}</div>
                  <div className="mt-1">
                    Speed: <strong>{v.speed} km/h</strong>
                  </div>
                  <div
                    className={`mt-1 inline-block px-1.5 py-0.5 rounded text-[10px] font-medium ${
                      v.status === 'online'
                        ? 'bg-emerald-100 text-emerald-700'
                        : 'bg-red-100 text-red-700'
                    }`}
                  >
                    {v.status}
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
          <FitBoundsOnLoad vehicles={vehicles} />
        </MapContainer>
      </div>
    </div>
  );
}
