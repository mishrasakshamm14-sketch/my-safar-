import React, { useState, useEffect } from 'react';
import {
  Phone,
  Star,
  MapPin,
  Check,
  ExternalLink,
  Navigation,
  Search,
  Scale,
  X,
} from 'lucide-react';
import { Language } from '../types';
import { api } from '../lib/api';

interface AssistProps {
  origin?: string;
  destination?: string;
  onUpdateRoute?: (origin: string, destination: string) => void;
  lang: Language;
}

export const AssistView: React.FC<AssistProps> = ({
  origin: propOrigin = '',
  destination: propDest = '',
  onUpdateRoute,
}) => {
  const [originInput, setOriginInput] = useState(propOrigin);
  const [destInput, setDestInput] = useState(propDest);
  const [activeOrigin, setActiveOrigin] = useState(propOrigin);
  const [activeDest, setActiveDest] = useState(propDest);

  const [places, setPlaces] = useState<any[]>([]);
  const [googleLinks, setGoogleLinks] = useState<Record<string, string>>({});
  const [category, setCategory] = useState<string>('all');
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [washroomOnly, setWashroomOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [callAlert, setCallAlert] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<number[]>([]);

  useEffect(() => {
    if (propOrigin && propDest) {
      setOriginInput(propOrigin);
      setDestInput(propDest);
      setActiveOrigin(propOrigin);
      setActiveDest(propDest);
    }
  }, [propOrigin, propDest]);

  useEffect(() => {
    if (activeOrigin && activeDest) {
      loadRoutePlaces(activeOrigin, activeDest, category);
    }
  }, [activeOrigin, activeDest, category]);

  const loadRoutePlaces = async (o: string, d: string, cat: string) => {
    setLoading(true);
    try {
      const res = await api.getRoutePlaces(o, d, cat);
      setPlaces(res.places || []);
      setGoogleLinks(res.google_live_searches || {});
    } catch (err) {
      console.error('Failed to load route places:', err);
      setPlaces([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchRoute = (e: React.FormEvent) => {
    e.preventDefault();
    if (!originInput.trim() || !destInput.trim()) return;
    setActiveOrigin(originInput.trim());
    setActiveDest(destInput.trim());
    setCompareIds([]);
    if (onUpdateRoute) onUpdateRoute(originInput.trim(), destInput.trim());
  };

  const handleCall = (phone?: string, name?: string) => {
    if (phone) {
      setCallAlert(`Dialing ${name}: ${phone}`);
      setTimeout(() => setCallAlert(null), 4000);
      window.open(`tel:${phone.replace(/\s+/g, '')}`);
    }
  };

  const toggleCompare = (id: number) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 4 ? [...prev, id] : prev
    );
  };

  const filteredPlaces = places.filter((f) => {
    if (pureVegOnly && !f.is_pure_veg) return false;
    if (washroomOnly && !f.has_clean_washrooms) return false;
    return true;
  });

  const comparedStays = places.filter((p) => compareIds.includes(p.id));

  const categories = [
    { id: 'all', label: 'All Route Services' },
    { id: 'dhaba', label: 'Dhabas & Restaurants' },
    { id: 'petrol_pump', label: 'Petrol Pumps & EV' },
    { id: 'mechanic', label: 'Mechanics & Repair' },
    { id: 'towing', label: 'Towing & Recovery' },
    { id: 'stay', label: 'Stays & Camps (Prices)' },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR ASSIST — LIVE ROUTE SERVICES, REVIEWS & STAYS
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Real public dhabas, petrol pumps, EV stations, mechanics, towing services, and stays/camps with Google Maps reviews & price comparison for your selected route.
          </p>
        </div>

        {callAlert && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-1.5 rounded-xl text-xs font-bold">
            {callAlert}
          </div>
        )}
      </div>

      {/* Route Selector Bar (Zero hardcoded examples — user controls exact corridor!) */}
      <form
        onSubmit={handleSearchRoute}
        className="bg-forest-900 text-ivory-100 p-5 rounded-2xl border border-forest-700 adventure-shadow grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
      >
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-sandstone-300 mb-1">
            Route Starting Point
          </label>
          <input
            type="text"
            required
            value={originInput}
            onChange={(e) => setOriginInput(e.target.value)}
            placeholder="Enter starting city (e.g. Pune)"
            className="w-full bg-forest-800 border border-forest-700 rounded-xl px-3.5 py-2.5 text-sm text-ivory-100 placeholder-sandstone-400"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-sandstone-300 mb-1">
            Route Destination
          </label>
          <input
            type="text"
            required
            value={destInput}
            onChange={(e) => setDestInput(e.target.value)}
            placeholder="Enter destination (e.g. Goa)"
            className="w-full bg-forest-800 border border-forest-700 rounded-xl px-3.5 py-2.5 text-sm text-ivory-100 placeholder-sandstone-400"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 px-5 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow"
        >
          <Search className="w-4 h-4" />
          <span>{loading ? 'Searching Live Places...' : 'Find Places on My Route'}</span>
        </button>
      </form>

      {/* Empty prompt if user hasn't entered a route yet */}
      {!activeOrigin || !activeDest ? (
        <div className="bg-white border border-dashed border-sandstone-400 rounded-3xl p-10 text-center space-y-3">
          <MapPin className="w-10 h-10 text-terracotta-500 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl text-forest-900">
            Select a Route to Load Live Highway Services
          </h3>
          <p className="text-xs text-slate-600 max-w-lg mx-auto leading-relaxed">
            Enter your starting city and destination above (or plan a trip in the <strong>Plan</strong> tab) — Safar Assist will pull public dhabas, petrol pumps, EV stations, mechanics, towing services, and stays/camps with Google Maps reviews & price comparison specifically along your chosen route.
          </p>
        </div>
      ) : (
        <>
          {/* Active Route Banner + Direct Google Maps Live Category Launchers */}
          <div className="bg-ivory-50 border border-sandstone-300 p-4 rounded-2xl space-y-3 adventure-shadow">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="text-xs font-bold text-forest-900">
                Showing Live Services Along:{' '}
                <span className="text-terracotta-600 text-sm">
                  {activeOrigin} → {activeDest}
                </span>{' '}
                <span className="text-slate-500 font-normal">({filteredPlaces.length} listings found)</span>
              </div>

              {/* Quick Toggles */}
              <div className="flex items-center space-x-3 text-xs font-semibold text-forest-900">
                <label className="flex items-center space-x-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={pureVegOnly}
                    onChange={(e) => setPureVegOnly(e.target.checked)}
                    className="rounded text-terracotta-500 focus:ring-terracotta-500"
                  />
                  <span>Pure Veg</span>
                </label>
                <label className="flex items-center space-x-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={washroomOnly}
                    onChange={(e) => setWashroomOnly(e.target.checked)}
                    className="rounded text-terracotta-500 focus:ring-terracotta-500"
                  />
                  <span>Clean Washrooms</span>
                </label>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="flex flex-wrap gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${
                    category === c.id
                      ? 'bg-forest-900 text-white shadow'
                      : 'bg-white text-forest-800 border border-sandstone-300 hover:bg-sandstone-100'
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Direct Live Google Public Directory Shortcuts for this Exact Route */}
            {Object.keys(googleLinks).length > 0 && (
              <div className="pt-2 border-t border-sandstone-200 flex flex-wrap items-center gap-2 text-[11px]">
                <span className="font-bold text-slate-600">Open Live on Google Maps:</span>
                {Object.entries(googleLinks).map(([key, url]) => (
                  <a
                    key={key}
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center space-x-1 bg-white hover:bg-emerald-50 border border-sandstone-300 text-forest-900 px-2.5 py-1 rounded-lg font-semibold"
                  >
                    <span className="capitalize">{key.replace('_', ' ')}</span>
                    <ExternalLink className="w-3 h-3 text-emerald-700" />
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Side-by-Side Stay & Camp Comparison Table */}
          {comparedStays.length >= 2 && (
            <div className="bg-forest-950 text-ivory-100 rounded-2xl p-5 border border-terracotta-500/50 adventure-shadow space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Scale className="w-5 h-5 text-terracotta-400" />
                  <h3 className="font-display font-extrabold text-xl">
                    Side-by-Side Stay & Camp Comparison ({comparedStays.length} Selected)
                  </h3>
                </div>
                <button
                  onClick={() => setCompareIds([])}
                  className="text-xs font-bold text-sandstone-300 hover:text-white flex items-center space-x-1"
                >
                  <X className="w-4 h-4" />
                  <span>Clear Compare</span>
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-forest-800 text-sandstone-300 uppercase text-[10px]">
                      <th className="py-2 pr-4">Property / Camp</th>
                      <th className="py-2 px-3">Est. Price / Night</th>
                      <th className="py-2 px-3">Public Rating & Reviews</th>
                      <th className="py-2 px-3">Detour</th>
                      <th className="py-2 px-3">Parking & Washrooms</th>
                      <th className="py-2 pl-3">Live Google Reviews</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-forest-800">
                    {comparedStays
                      .slice()
                      .sort((a, b) => (a.price_per_night_inr || 99999) - (b.price_per_night_inr || 99999))
                      .map((s, idx) => (
                        <tr key={s.id} className="hover:bg-forest-900/60">
                          <td className="py-3 pr-4 font-bold text-ivory-50">
                            {s.name}
                            {idx === 0 && (
                              <span className="ml-2 bg-emerald-600 text-white text-[9px] px-1.5 py-0.5 rounded uppercase">
                                Best Value
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 font-extrabold text-terracotta-400 text-sm">
                            {s.price_per_night_inr ? `₹${s.price_per_night_inr.toLocaleString()}` : s.price_indicator}
                          </td>
                          <td className="py-3 px-3 text-amber-400 font-bold">
                            ★ {s.avg_rating} ({s.review_count} reviews)
                          </td>
                          <td className="py-3 px-3">{s.detour_distance_km} km</td>
                          <td className="py-3 px-3 text-emerald-300">Secure Parking · Washrooms</td>
                          <td className="py-3 pl-3">
                            <a
                              href={s.google_maps_reviews_url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center space-x-1 text-terracotta-400 hover:underline font-bold"
                            >
                              <span>Check Live Prices</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Live Route Listings Grid */}
          {loading ? (
            <div className="py-12 text-center text-sm font-semibold text-forest-800">
              Scanning live public listings along {activeOrigin} → {activeDest}...
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredPlaces.map((f) => {
                const isStay = f.category === 'stay';
                const isCompared = compareIds.includes(f.id);
                return (
                  <div
                    key={f.id}
                    className={`bg-white border rounded-2xl p-5 adventure-shadow flex flex-col justify-between transition-all ${
                      isCompared ? 'border-terracotta-500 ring-2 ring-terracotta-500/20' : 'border-sandstone-300'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-start mb-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-terracotta-500/10 text-terracotta-600">
                          {f.category.replace('_', ' ')}
                        </span>
                        <div className="flex items-center space-x-1 text-xs font-bold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          <span>{f.avg_rating}</span>
                          <span className="text-slate-500 font-normal">({f.review_count})</span>
                        </div>
                      </div>

                      <h3 className="font-display font-bold text-xl text-forest-900 mb-1">{f.name}</h3>
                      <p className="text-xs text-slate-700 flex items-start mb-2">
                        <MapPin className="w-3.5 h-3.5 mr-1 mt-0.5 text-terracotta-500 flex-shrink-0" />
                        <span>{f.address}</span>
                      </p>

                      {/* Price & Detour Row */}
                      <div className="flex flex-wrap items-center gap-2 mb-3">
                        <span className="bg-sandstone-100 px-2 py-0.5 rounded text-[11px] font-semibold text-forest-800">
                          Detour: <strong className="text-terracotta-600">{f.detour_distance_km} km</strong>
                        </span>
                        {f.price_indicator && (
                          <span className="bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded text-[11px] font-bold text-emerald-800">
                            {f.price_indicator}
                          </span>
                        )}
                      </div>

                      {/* Public Review Highlight */}
                      {f.review_summary && (
                        <p className="text-[11px] text-slate-600 bg-ivory-50 border border-sandstone-200 rounded-xl p-2.5 mb-3 leading-relaxed italic">
                          "{f.review_summary}"
                        </p>
                      )}

                      {/* Badges */}
                      <div className="flex flex-wrap gap-1.5 mb-3 text-[10px]">
                        {f.is_verified && (
                          <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold flex items-center">
                            <Check className="w-3 h-3 mr-0.5" /> Public Listing
                          </span>
                        )}
                        {f.has_clean_washrooms && (
                          <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded font-medium">Washrooms</span>
                        )}
                        {f.has_motorcycle_parking && (
                          <span className="bg-sandstone-100 text-slate-800 px-2 py-0.5 rounded font-medium">
                            Bike & Car Parking
                          </span>
                        )}
                      </div>

                      {f.services_offered && f.services_offered.length > 0 && (
                        <p className="text-[11px] text-slate-600 border-t border-sandstone-200 pt-2">
                          {f.services_offered.join(' • ')}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="mt-4 pt-3 border-t border-sandstone-200 space-y-2">
                      {isStay && (
                        <button
                          type="button"
                          onClick={() => toggleCompare(f.id)}
                          className={`w-full py-1.5 rounded-xl text-xs font-bold flex items-center justify-center space-x-1.5 border transition-colors ${
                            isCompared
                              ? 'bg-forest-900 text-white border-forest-900'
                              : 'bg-ivory-50 hover:bg-sandstone-100 text-forest-900 border-sandstone-400'
                          }`}
                        >
                          <Scale className="w-3.5 h-3.5" />
                          <span>{isCompared ? 'Selected for Comparison ✓' : 'Compare Stay Price & Reviews'}</span>
                        </button>
                      )}

                      <div className="flex gap-2">
                        <a
                          href={f.google_maps_reviews_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-ivory-100 hover:bg-sandstone-200 border border-sandstone-300 text-forest-900 font-bold py-2 px-2 rounded-xl text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1"
                        >
                          <Star className="w-3.5 h-3.5 text-amber-500" />
                          <span>Google Reviews</span>
                        </a>
                        <a
                          href={f.google_maps_nav_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2 px-2 rounded-xl text-[11px] uppercase tracking-wider flex items-center justify-center space-x-1 shadow"
                        >
                          <Navigation className="w-3.5 h-3.5" />
                          <span>Navigate</span>
                        </a>
                        {f.phone && (
                          <button
                            onClick={() => handleCall(f.phone, f.name)}
                            className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2 px-3 rounded-xl text-[11px] flex items-center justify-center shadow"
                            title={`Call ${f.phone}`}
                          >
                            <Phone className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
};
