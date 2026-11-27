import React, { useState, useEffect } from 'react';
import { 
  Globe, Sparkles, MapPin, Compass, AlertCircle, 
  Mountain, Sun, CloudRain, ShieldCheck, ArrowRight, Search, X, Filter 
} from 'lucide-react';
import { Destination, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface ExploreProps {
  onSelectDestination: (dest: Destination) => void;
  lang: Language;
}

export const ExploreView: React.FC<ExploreProps> = ({ onSelectDestination, lang }) => {
  const t = i18n[lang];
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [roadReports, setRoadReports] = useState<any[]>([]);
  const [selectedMood, setSelectedMood] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [surpriseModal, setSurpriseModal] = useState<any | null>(null);
  const [loadingSurprise, setLoadingSurprise] = useState(false);
  const [maxBudgetFilter, setMaxBudgetFilter] = useState<number>(30000);

  useEffect(() => {
    loadDestinations();
    loadRoadReports();
  }, [selectedMood, searchQuery, maxBudgetFilter]);

  const loadDestinations = async () => {
    try {
      const res = await api.getDestinations({
        mood: selectedMood,
        q: searchQuery,
        budgetMax: maxBudgetFilter,
      });
      setDestinations(res);
    } catch (err) {
      console.error(err);
    }
  };

  const loadRoadReports = async () => {
    try {
      const reports = await api.getRoadReports();
      setRoadReports(reports);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSurpriseMe = async () => {
    setLoadingSurprise(true);
    try {
      const res = await api.getSurpriseMe(5000, 'Your Location');
      setSurpriseModal(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingSurprise(false);
    }
  };

  const moods = [
    { id: 'all', label: 'All Escapes' },
    { id: 'Monsoon adventures', label: 'Monsoon Adventures' },
    { id: 'Into the wild', label: 'Into the Wild' },
    { id: 'Chasing coastlines', label: 'Chasing Coastlines' },
    { id: 'Roads through history', label: 'Roads Through History' },
    { id: 'Mountains are calling', label: 'High Passes' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR EXPLORE — LOCAL KNOWLEDGE & DESTINATIONS
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Discover authentic Indian hill stations, ghat roads, coastal corridors, and ancient fort sanctuaries.
          </p>
        </div>

        <button
          onClick={handleSurpriseMe}
          disabled={loadingSurprise}
          className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" />
          <span>{loadingSurprise ? 'Discovering...' : 'Surprise Me Escape'}</span>
        </button>
      </div>

      {/* Interactive Search Bar & Budget Filter */}
      <div className="bg-ivory-50 border border-sandstone-400 p-5 rounded-2xl adventure-shadow space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          {/* Main Search Input */}
          <div className="relative flex-1">
            <Search className="w-5 h-5 absolute left-3.5 top-3 text-terracotta-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places by name, terrain, fort, waterfall, ghat or state (e.g. Chikhaldara, Kaas, Spiti, Hampi, Tamhini, Tarkarli)..."
              className="w-full bg-white border border-sandstone-400 rounded-xl pl-11 pr-10 py-2.5 text-xs sm:text-sm text-forest-900 font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Budget Limit Slider */}
          <div className="flex items-center space-x-3 bg-white border border-sandstone-400 px-4 py-2 rounded-xl text-xs">
            <span className="font-bold text-forest-900 whitespace-nowrap">
              Max Budget: <strong className="text-terracotta-600 font-mono">₹{maxBudgetFilter}</strong>
            </span>
            <input
              type="range"
              min="2000"
              max="30000"
              step="1000"
              value={maxBudgetFilter}
              onChange={(e) => setMaxBudgetFilter(parseInt(e.target.value))}
              className="w-28 sm:w-36 accent-terracotta-500 cursor-pointer"
            />
          </div>
        </div>

        {/* Mood Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-sandstone-300">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mr-1">Travel Mood:</span>
          {moods.map((m) => (
            <button
              key={m.id}
              onClick={() => setSelectedMood(m.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                selectedMood === m.id
                  ? 'bg-forest-900 text-white shadow'
                  : 'bg-white text-forest-800 border border-sandstone-300 hover:bg-sandstone-100'
              }`}
            >
              {m.label}
            </button>
          ))}
          <span className="text-xs text-slate-500 font-semibold ml-auto">
            {destinations.length} Places Found
          </span>
        </div>
      </div>

      {/* Destination Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {destinations.map((d) => (
          <div
            key={d.id}
            className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow adventure-card-hover flex flex-col justify-between"
          >
            <div>
              {/* Cover Image */}
              <div className="h-56 w-full relative overflow-hidden bg-forest-900">
                <img
                  src={d.photos && d.photos[0] ? d.photos[0] : 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800&auto=format&fit=crop&q=80'}
                  alt={d.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-forest-950/80 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end">
                  <span className="text-[11px] font-bold bg-terracotta-500 text-white px-2.5 py-0.5 rounded uppercase tracking-wider">
                    {d.category}
                  </span>
                  <span className="text-xs font-bold text-ivory-100 bg-forest-900/80 px-2 py-0.5 rounded">
                    Est. ₹{d.estimated_budget_inr}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6 space-y-3">
                <h3 className="font-display font-extrabold text-2xl text-forest-900 tracking-tight">
                  {d.name}
                </h3>
                <p className="font-editorial italic text-terracotta-600 text-sm">
                  "{d.tagline}"
                </p>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {d.description}
                </p>

                {/* Highlights */}
                <div className="pt-2">
                  <span className="text-[11px] font-bold text-forest-900 uppercase tracking-wider block mb-1.5">
                    Expedition Highlights:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {d.highlights.map((h, i) => (
                      <span key={i} className="text-[11px] bg-ivory-100 text-forest-800 border border-sandstone-300 px-2.5 py-1 rounded-lg font-medium">
                        • {h}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Road Condition & Fuel notes */}
                <div className="bg-sandstone-100/60 p-3 rounded-xl space-y-1 text-[11px] text-slate-800">
                  <div className="font-semibold text-forest-900">
                    Road: <span className="font-normal">{d.road_condition}</span>
                  </div>
                  <div className="font-semibold text-forest-900">
                    Fuel Availability: <span className="font-normal text-amber-800">{d.fuel_availability_note}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action */}
            <div className="p-6 pt-0">
              <button
                onClick={() => onSelectDestination(d)}
                className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center space-x-2 transition-all shadow"
              >
                <span>Plan Ride to {d.name.split(' ')[0]}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Community Road Reports Section */}
      <div className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-4">
        <div className="flex items-center space-x-2 text-forest-900">
          <AlertCircle className="w-5 h-5 text-terracotta-500" />
          <h3 className="font-display font-bold text-xl uppercase">
            Live Community Road Condition Reports
          </h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {roadReports.map((r) => (
            <div key={r.id} className="p-3 bg-ivory-50 rounded-xl border border-sandstone-200 text-xs space-y-1">
              <div className="flex justify-between items-center">
                <span className="font-bold text-forest-900">{r.highway_or_road}</span>
                <span className="bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded text-[10px]">
                  {r.report_type} ({r.severity})
                </span>
              </div>
              <p className="text-slate-700">{r.description}</p>
              <div className="text-[10px] text-slate-500">
                Reported by {r.reported_by} • Verified by community
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Surprise Me Modal */}
      {surpriseModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 space-y-4 border border-sandstone-400 adventure-shadow animate-fadeIn">
            <div className="flex justify-between items-start">
              <span className="text-[11px] font-bold text-terracotta-500 uppercase tracking-widest">
                Surprise Me Recommendation
              </span>
              <button 
                onClick={() => setSurpriseModal(null)}
                className="text-slate-400 hover:text-slate-700 font-bold"
              >
                ✕
              </button>
            </div>

            <h3 className="font-display font-extrabold text-2xl text-forest-900">
              {surpriseModal.destination.name}
            </h3>
            <p className="text-xs text-slate-700">
              {surpriseModal.matched_reason}
            </p>

            <div className="bg-ivory-50 p-3 rounded-xl text-xs space-y-1 border border-sandstone-200">
              <div className="font-bold text-forest-900">
                Distance: {surpriseModal.destination.distance_from_base_km} km
              </div>
              <div>Estimated Fuel: ₹{surpriseModal.estimated_fuel_inr}</div>
              <div>Duration: {surpriseModal.destination.ideal_duration}</div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => {
                  onSelectDestination(surpriseModal.destination);
                  setSurpriseModal(null);
                }}
                className="flex-1 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider"
              >
                Adopt This Journey Plan
              </button>
              <button
                onClick={handleSurpriseMe}
                className="px-4 py-2.5 bg-forest-900 text-white font-bold rounded-xl text-xs uppercase"
              >
                Another
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
