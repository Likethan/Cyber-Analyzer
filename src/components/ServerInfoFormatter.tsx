// src/components/ServerInfoFormatter.tsx
import React from 'react';
import { Globe, MapPin, Compass, Clock, Shield } from 'lucide-react';

interface ServerInfoFormatterProps {
  data: {
    ip?: string;
    city?: string;
    region?: string;
    country?: string;
    timezone?: string;
    latitude?: string;
    longitude?: string;
  } | string;
}

const ServerInfoFormatter: React.FC<ServerInfoFormatterProps> = ({ data }) => {
  if (!data || typeof data === 'string') {
    return <div className="text-gray-400 text-sm">{data || 'No server details available.'}</div>;
  }

  const ip = data.ip || 'N/A';
  const city = data.city || 'N/A';
  const region = data.region || 'N/A';
  const country = data.country || 'N/A';
  const timezone = data.timezone || 'N/A';
  const latitude = data.latitude || '';
  const longitude = data.longitude || '';
  const hasCoordinates = latitude && longitude;

  return (
    <div className="space-y-4 text-sm text-gray-200">
      {/* IP Header Block */}
      <div className="p-4 rounded-xl bg-cyan-500/5 border border-cyan-500/10 flex items-center gap-3.5 shadow-lg shadow-cyan-500/5">
        <Globe className="w-8 h-8 text-cyan-400 shrink-0" />
        <div>
          <span className="text-xs text-gray-400 block font-medium">Server IP Address</span>
          <span className="text-base font-mono font-bold text-white tracking-wider">{ip}</span>
        </div>
      </div>

      {/* Details Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {/* Geographic location */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <MapPin className="w-3.5 h-3.5 text-cyan-400" />
            <span>Server Location</span>
          </div>
          <div className="space-y-0.5">
            <p className="font-semibold text-white text-sm">{city}</p>
            <p className="text-xs text-gray-400">
              {region}{country ? `, ${country}` : ''}
            </p>
          </div>
        </div>

        {/* Timezone */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Clock className="w-3.5 h-3.5 text-cyan-400" />
            <span>Timezone</span>
          </div>
          <p className="font-semibold text-white text-sm break-all">{timezone}</p>
        </div>

        {/* Coordinates */}
        <div className="p-3.5 bg-gray-900/60 rounded-xl border border-gray-800 space-y-2 sm:col-span-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-gray-400 uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5 text-cyan-400" />
            <span>GPS Coordinates</span>
          </div>
          {hasCoordinates ? (
            <div className="flex items-center justify-between gap-4">
              <p className="font-mono text-sm text-white">
                Latitude: <span className="text-cyan-400">{latitude}</span> | Longitude: <span className="text-cyan-400">{longitude}</span>
              </p>
              
              {/* Static Maps / Web Search Link */}
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold hover:underline"
              >
                Open Google Maps
              </a>
            </div>
          ) : (
            <p className="text-xs text-gray-400">Coordinates not resolved.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServerInfoFormatter;
