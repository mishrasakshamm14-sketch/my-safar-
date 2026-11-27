import React, { useState } from 'react';
import { Navigation, ExternalLink, Compass, AlertTriangle, CloudRain, ShieldCheck, Route } from 'lucide-react';
import { RouteOption } from '../types';

interface GoogleRouteMapProps {
  origin: string;
  destination: string;
  selectedRoute: RouteOption;
  distanceKm: number;
  durationFormatted: string;
  liveRoadCondition?: {
    source?: string;
    temperature_c?: number | null;
    temp_min_c?: number | null;
    temp_max_c?: number | null;
    rain_mm?: number;
    rain_probability_pct?: number;
    wind_kmh?: number | null;
    surface_status?: string;
    advisory?: string;
    vehicle_weather_advice?: string;
    vehicle_type?: string;
    severity?: string;
  };
  alternativeRoadSuggestion?: {
    recommended_alternate_name?: string;
    via?: string;
    reason?: string;
    google_maps_traffic_url?: string;
  };
  routingSource?: string;
}

export const GoogleRouteMap: React.FC<GoogleRouteMapProps> = ({
  origin,
  destination,
  selectedRoute,
  distanceKm,
  durationFormatted,
  liveRoadCondition,
  alternativeRoadSuggestion,
  routingSource,
}) => {
  const [mapMode, setMapMode] = useState<'directions' | 'satellite'>('directions');

  // Direct Google Maps Turn-by-Turn GPS Launch (dir_action=navigate starts navigation directly!)
  const googleMapsStartNavUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving&dir_action=navigate`;

  // Live Google Maps Traffic & Alternate Roads URL
  const googleMapsTrafficUrl =
    alternativeRoadSuggestion?.google_maps_traffic_url ||
    `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving&layer=t`;

  // Dynamic Google Maps Embed (updates live whenever origin/destination or view mode changes)
  const mapTypeFlag = mapMode === 'satellite' ? '&t=h' : '&t=m';
  const googleMapsEmbedUrl = `https://maps.google.com/maps?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(destination)}&dirflg=d${mapTypeFlag}&output=embed`;

  const severity = liveRoadCondition?.severity || 'GOOD';

  return (
    <div className="bg-forest-950 rounded-2xl p-5 sm:p-6 border border-forest-800 text-ivory-100 adventure-shadow space-y-4">
      {/* Map Control Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between pb-4 border-b border-forest-800 gap-3">
        <div>
          <div className="flex items-center space-x-2 text-[11px] font-bold text-terracotta-400 uppercase tracking-wider">
            <Compass className="w-3.5 h-3.5" />
            <span>{routingSource || 'Live Google Maps Route Navigator'}</span>
          </div>
          <h3 className="font-display font-extrabold text-xl sm:text-2xl text-ivory-50 mt-0.5">
            {origin} → {destination}
          </h3>
          <p className="text-xs text-sandstone-300">
            Selected Route: <strong className="text-terracotta-400">{selectedRoute.name}</strong> ·{' '}
            {selectedRoute.distance_km} km ({selectedRoute.duration_formatted})
          </p>
        </div>

        {/* View Switchers & Direct Turn-by-Turn Navigation Launcher */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex bg-forest-900 border border-forest-700 rounded-xl p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setMapMode('directions')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                mapMode === 'directions' ? 'bg-terracotta-500 text-white font-bold' : 'text-sandstone-300 hover:text-white'
              }`}
            >
              Road Map
            </button>
            <button
              type="button"
              onClick={() => setMapMode('satellite')}
              className={`px-3 py-1 rounded-lg transition-colors ${
                mapMode === 'satellite' ? 'bg-terracotta-500 text-white font-bold' : 'text-sandstone-300 hover:text-white'
              }`}
            >
              Satellite
            </button>
          </div>

          <a
            href={googleMapsTrafficUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 bg-forest-800 hover:bg-forest-700 text-sandstone-200 border border-forest-600 px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider transition-all"
          >
            <Route className="w-3.5 h-3.5 text-amber-400" />
            <span>Live Traffic & Alternates</span>
            <ExternalLink className="w-3 h-3 opacity-80" />
          </a>

          <a
            href={googleMapsStartNavUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-all transform hover:scale-[1.02]"
          >
            <Navigation className="w-4 h-4" />
            <span>Start Google Maps GPS Now</span>
            <ExternalLink className="w-3.5 h-3.5 ml-0.5 opacity-80" />
          </a>
        </div>
      </div>

      {/* Live Road Conditions & Alternative Road Banner */}
      {(liveRoadCondition || alternativeRoadSuggestion) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          {liveRoadCondition && (
            <div
              className={`p-3.5 rounded-xl border flex items-start space-x-2.5 ${
                severity === 'CAUTION'
                  ? 'bg-rose-950/60 border-rose-500/50 text-rose-100'
                  : severity === 'MODERATE'
                  ? 'bg-amber-950/50 border-amber-500/50 text-amber-100'
                  : 'bg-emerald-950/50 border-emerald-500/40 text-emerald-100'
              }`}
            >
              {severity === 'CAUTION' ? (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              ) : severity === 'MODERATE' ? (
                <CloudRain className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold uppercase tracking-wider text-[10px] opacity-85">
                    Today's Route Weather & Road Condition
                  </span>
                  {typeof liveRoadCondition.rain_probability_pct === 'number' && (
                    <span className="bg-black/30 px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                      Rain Probability: {liveRoadCondition.rain_probability_pct}%
                    </span>
                  )}
                  {liveRoadCondition.temp_min_c != null && liveRoadCondition.temp_max_c != null && (
                    <span className="text-[10px] opacity-85">
                      {Math.round(liveRoadCondition.temp_min_c)}°–{Math.round(liveRoadCondition.temp_max_c)}°C
                    </span>
                  )}
                </div>
                <div className="font-bold text-sm mt-0.5">{liveRoadCondition.surface_status}</div>
                <p className="text-[11px] opacity-90 mt-0.5 leading-relaxed">
                  {liveRoadCondition.vehicle_weather_advice || liveRoadCondition.advisory}
                </p>
              </div>
            </div>
          )}

          {alternativeRoadSuggestion && (
            <div className="p-3.5 rounded-xl border bg-forest-900 border-terracotta-500/40 text-ivory-100 flex items-start space-x-2.5">
              <Route className="w-4 h-4 text-terracotta-400 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold uppercase tracking-wider text-[10px] text-terracotta-400">
                  Suggested Alternative Road
                </div>
                <div className="font-bold text-sm mt-0.5">
                  {alternativeRoadSuggestion.via || alternativeRoadSuggestion.recommended_alternate_name}
                </div>
                <p className="text-[11px] text-sandstone-300 mt-0.5 leading-relaxed">
                  {alternativeRoadSuggestion.reason}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Dynamic Live Google Maps Directions Iframe (remounts cleanly on every route change) */}
      <div className="h-80 sm:h-[420px] w-full rounded-xl overflow-hidden relative border border-forest-800 bg-forest-900">
        <iframe
          key={`${origin}-${destination}-${mapMode}`}
          title={`Live Google Maps route from ${origin} to ${destination}`}
          width="100%"
          height="100%"
          style={{ border: 0 }}
          loading="eager"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
          src={googleMapsEmbedUrl}
          className="w-full h-full"
        />
        <div className="absolute bottom-3 left-3 bg-forest-950/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-forest-700 text-[11px] text-ivory-100 flex items-center space-x-2 pointer-events-none">
          <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
          <span className="font-semibold">
            Live Map: {origin} → {destination} ({distanceKm} km · {durationFormatted})
          </span>
        </div>
      </div>

      {/* Footer note */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between text-xs text-sandstone-300 gap-2 pt-1">
        <span>
          Click <strong className="text-emerald-400">Start Google Maps GPS Now</strong> to launch instant voice turn-by-turn navigation directly in Google Maps.
        </span>
        <span className="text-[11px] text-sandstone-400">
          Live road & weather telemetry synced for {origin} → {destination}
        </span>
      </div>
    </div>
  );
};
