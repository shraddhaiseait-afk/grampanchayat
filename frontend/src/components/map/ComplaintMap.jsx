import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMapEvents, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MapPin, Crosshair, ExternalLink, WifiOff } from 'lucide-react';
import { Link } from 'react-router-dom';
import { STATUS_CONFIG } from '../../utils/constants';
import { StatusBadge } from '../common/StatusBadge';

// Fix default Leaflet marker icon issue in Vite builds
if (L?.Icon?.Default?.prototype) {
  delete L.Icon.Default.prototype._getIconUrl;
  L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
  });
}

function RecenterMap({ center }) {
  const map = useMap();
  useEffect(() => {
    if (center?.lat && center?.lng) {
      map.setView([center.lat, center.lng], map.getZoom());
    }
  }, [center?.lat, center?.lng, map]);
  return null;
}

function LocationClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect({
        lat: Number(e.latlng.lat.toFixed(5)),
        lng: Number(e.latlng.lng.toFixed(5))
      });
    }
  });
  return null;
}

export default function ComplaintMap({
  mode = 'view', // 'view' | 'picker'
  markers = [],
  selectedPosition = { lat: 13.2927, lng: 77.5389 },
  onSelectPosition,
  height = '420px'
}) {
  const [tileError, setTileError] = useState(false);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onSelectPosition?.({
          lat: Number(pos.coords.latitude.toFixed(5)),
          lng: Number(pos.coords.longitude.toFixed(5))
        });
      },
      () => {
        // Silent fallback if permission denied
      }
    );
  };

  const center =
    mode === 'picker'
      ? selectedPosition
      : markers[0]?.coordinates || { lat: 13.2927, lng: 77.5389 };

  return (
    <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
      {mode === 'picker' && (
        <div className="flex flex-wrap items-center justify-between gap-2 bg-white/95 dark:bg-slate-900/95 px-3.5 py-2 border-b border-slate-200 dark:border-slate-800 text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-slate-600 dark:text-slate-300">
            <MapPin className="h-3.5 w-3.5 text-civic-600" />
            Click anywhere on the map to pin exact issue location ({selectedPosition.lat}, {selectedPosition.lng})
          </span>
          <button
            type="button"
            onClick={handleUseMyLocation}
            className="inline-flex items-center gap-1 rounded-lg bg-navy-50 px-2.5 py-1 font-semibold text-navy-800 hover:bg-navy-100 dark:bg-navy-900 dark:text-white"
          >
            <Crosshair className="h-3.5 w-3.5" /> Use GPS
          </button>
        </div>
      )}

      {tileError && (
        <div className="absolute top-12 right-3 z-[400] flex items-center gap-1.5 rounded-lg bg-amber-50/95 border border-amber-200 px-2.5 py-1 text-[11px] font-medium text-amber-800 shadow">
          <WifiOff className="h-3.5 w-3.5" /> Offline map grid active (OSM tiles unavailable)
        </div>
      )}

      <div style={{ height }} className="w-full relative">
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={14}
          scrollWheelZoom={true}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            eventHandlers={{
              tileerror: () => setTileError(true)
            }}
          />

          {mode === 'picker' && (
            <>
              <RecenterMap center={selectedPosition} />
              <LocationClickHandler onSelect={(coords) => onSelectPosition?.(coords)} />
              <Marker position={[selectedPosition.lat, selectedPosition.lng]}>
                <Popup>Selected Complaint Location</Popup>
              </Marker>
            </>
          )}

          {mode === 'view' &&
            markers.map((item) => {
              const cfg = STATUS_CONFIG[item.status] || STATUS_CONFIG.Submitted;
              const lat = item.coordinates?.lat || 13.2927;
              const lng = item.coordinates?.lng || 77.5389;
              return (
                <CircleMarker
                  key={item.complaintId || item._id}
                  center={[lat, lng]}
                  radius={9}
                  pathOptions={{
                    color: '#ffffff',
                    weight: 2,
                    fillColor: cfg.dot,
                    fillOpacity: 0.92
                  }}
                >
                  <Popup>
                    <div className="min-w-[210px] space-y-1.5 p-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-navy-800">{item.complaintId}</span>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-sm font-bold text-slate-900 leading-snug">{item.title}</p>
                      <p className="text-xs text-slate-600">
                        {item.category} • {item.village} ({item.ward})
                      </p>
                      <Link
                        to={`/track/${item.complaintId}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-civic-700 hover:underline pt-1"
                      >
                        Track Details <ExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </Popup>
                </CircleMarker>
              );
            })}
        </MapContainer>
      </div>
    </div>
  );
}
