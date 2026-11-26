import React, { useState } from 'react';
import { MapPin, Navigation, ExternalLink, Layers, Compass, AlertTriangle, ShieldCheck } from 'lucide-react';
import { RouteOption } from '../types';

interface GoogleRouteMapProps {
  origin: string;
  destination: string;
  selectedRoute: RouteOption;
  distanceKm: number;
  durationFormatted: string;
}

export const GoogleRouteMap: React.FC<GoogleRouteMapProps> = ({
  origin,
  destination,
  selectedRoute,
  distanceKm,
  durationFormatted
}) => {
  const [mapType, setMapType] = useState<'embed' | 'terrain' | 'elevation'>('embed');

  // Direct Google Maps Turn-by-Turn Navigation URL
  const googleMapsNavUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin + ', India')}&destination=${encodeURIComponent(destination + ', India')}&travelmode=driving`;
  
  // Interactive Google Maps Embed URL
  const googleMapsEmbedUrl = `https://maps.google.com/maps?saddr=${encodeURIComponent(origin + ', India')}&daddr=${encodeURIComponent(destination + ', India')}&output=embed&z=9`;

  return (
    <div className="bg-forest-950 rounded-2xl p-5 sm:p-6 border border-forest-800 text-ivory-100 adventure-shadow space-y-4">
      {/* Map Control Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-forest-800 gap-3">
        <div>
          <div className="flex items-center space-x-2 text-[11px] font-bold text-terracotta-400 uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>Interactive Highway Route Navigator</span>
          </div>
          <h3 className="font-display font-extrabold text-xl sm:text-2xl text-ivory-50 mt-0.5">
            {origin} → {destination}
          </h3>
          <p className="text-xs text-sandstone-300">
            Selected Profile: <strong className="text-terracotta-400">{selectedRoute.name}</strong> • {distanceKm} km ({durationFormatted})
          </p>
        </div>

        {/* View Switchers & Navigation Launcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-forest-900 border border-forest-700 rounded-xl p-1 text-xs font-semibold">
            <button
              onClick={() => setMapType('embed')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                mapType === 'embed' ? 'bg-terracotta-500 text-white font-bold' : 'text-sandstone-300 hover:text-white'
              }`}
            >
              Google Maps Live
            </button>
            <button
              onClick={() => setMapType('elevation')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                mapType === 'elevation' ? 'bg-terracotta-500 text-white font-bold' : 'text-sandstone-300 hover:text-white'
              }`}
            >
              Terrain & Ghats
            </button>
          </div>

          <a
            href={googleMapsNavUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-all transform hover:scale-[1.02]"
          >
            <Navigation className="w-4 h-4" />
            <span>Open in Google Maps GPS</span>
            <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80" />
          </a>
        </div>
      </div>

      {/* Main Map Display Area */}
      <div className="h-80 sm:h-96 w-full rounded-xl overflow-hidden relative border border-forest-800 bg-forest-900">
        {mapType === 'embed' ? (
          /* Live Google Maps Embed */
          <div className="w-full h-full relative">
            <iframe
              title={`Route from ${origin} to ${destination}`}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              loading="lazy"
              allowFullScreen
              referrerPolicy="no-referrer-when-downgrade"
              src={googleMapsEmbedUrl}
              className="w-full h-full filter contrast-[1.05] brightness-[0.98]"
            />
            {/* Overlay badge indicating live navigation source */}
            <div className="absolute bottom-3 left-3 bg-forest-950/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-forest-700 text-[11px] text-ivory-100 flex items-center space-x-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
              <span className="font-semibold">Google Maps Directions Active</span>
            </div>
          </div>
        ) : (
          /* Safar Terrain & Ghat Hairpin Elevation Visualizer */
          <div className="w-full h-full flex items-center justify-center p-6 bg-gradient-to-b from-forest-900 to-forest-950 relative">
            <svg viewBox="0 0 800 320" className="w-full h-full stroke-sandstone-300">
              {/* Background mountain ridge contour silhouettes */}
              <path d="M0 240 Q 150 160 300 230 T 600 180 T 800 240 L 800 320 L 0 320 Z" fill="#233429" opacity="0.6" stroke="none" />
              <path d="M0 280 Q 200 210 450 270 T 800 250 L 800 320 L 0 320 Z" fill="#18251D" opacity="0.9" stroke="none" />

              {/* The Highway Road Ribbon in Terracotta */}
              <path
                d="M 60 220 C 180 170, 240 250, 360 140 C 440 60, 520 230, 640 160 L 740 100"
                fill="none"
                stroke="#BC6039"
                strokeWidth="7"
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {/* Ghat Hairpins Warning Marker */}
              <circle cx="480" cy="115" r="16" fill="#BC6039" opacity="0.3" />
              <circle cx="480" cy="115" r="7" fill="#BC6039" />
              <text x="440" y="85" fill="#F5F0E6" fontSize="12" fontWeight="bold">Satpura / Ghat Hairpins</text>

              {/* Verified Roadside Dhaba Marker */}
              <circle cx="280" cy="195" r="6" fill="#697653" />
              <text x="240" y="225" fill="#D6C4A5" fontSize="11" fontWeight="500">Highway Dhaba Checkpoint</text>

              {/* Fuel Station Marker */}
              <circle cx="200" cy="170" r="6" fill="#46545C" />
              <text x="160" y="150" fill="#D6C4A5" fontSize="11" fontWeight="500">24x7 Fuel Pump</text>

              {/* Origin Marker */}
              <circle cx="60" cy="220" r="11" fill="#F5F0E6" stroke="#18251D" strokeWidth="3" />
              <text x="35" y="255" fill="#F5F0E6" fontSize="14" fontWeight="bold">{origin}</text>

              {/* Destination Marker */}
              <circle cx="740" cy="100" r="13" fill="#BC6039" stroke="#F5F0E6" strokeWidth="3" />
              <text x="690" y="75" fill="#BC6039" fontSize="15" fontWeight="bold">{destination}</text>
            </svg>
          </div>
        )}
      </div>

      {/* Road Features & Google Navigation Helper Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-sandstone-300 gap-3 pt-1">
        <div className="flex items-center space-x-3">
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 bg-terracotta-500 rounded-full mr-1.5" />
            Route Distance: {distanceKm} km
          </span>
          <span className="flex items-center">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full mr-1.5" />
            Google GPS Ready
          </span>
        </div>

        <div className="text-[11px] text-sandstone-400 italic">
          Click "Open in Google Maps GPS" to launch live voice turn-by-turn navigation on mobile or car mount.
        </div>
      </div>
    </div>
  );
};
