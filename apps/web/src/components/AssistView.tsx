import React, { useState, useEffect } from 'react';
import { 
  Building2, Phone, Star, MapPin, Wrench, Coffee, 
  Fuel, ShieldCheck, Check, Filter 
} from 'lucide-react';
import { Facility, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface AssistProps {
  lang: Language;
}

export const AssistView: React.FC<AssistProps> = ({ lang }) => {
  const t = i18n[lang];
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [category, setCategory] = useState<string>('all');
  const [pureVegOnly, setPureVegOnly] = useState(false);
  const [washroomOnly, setWashroomOnly] = useState(false);
  const [callAlert, setCallAlert] = useState<string | null>(null);

  useEffect(() => {
    loadFacilities();
  }, [category, pureVegOnly, washroomOnly]);

  const loadFacilities = async () => {
    try {
      const catParam = category === 'all' ? undefined : category;
      const res = await api.getCorridorFacilities(catParam);
      let filtered = res;
      if (pureVegOnly) filtered = filtered.filter(f => f.is_pure_veg);
      if (washroomOnly) filtered = filtered.filter(f => f.has_clean_washrooms);
      setFacilities(filtered);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCall = (phone?: string, name?: string) => {
    if (phone) {
      setCallAlert(`Initiating direct call to ${name}: ${phone}`);
      setTimeout(() => setCallAlert(null), 4000);
      window.open(`tel:${phone.replace(/\s+/g, '')}`);
    }
  };

  const categories = [
    { id: 'all', label: 'All Services' },
    { id: 'mechanic', label: 'Mechanics & Repair' },
    { id: 'dhaba', label: 'Dhabas & Food' },
    { id: 'petrol_pump', label: 'Fuel & EV Stations' },
    { id: 'towing', label: 'Towing & Recovery' },
    { id: 'stay', label: 'Stays & Camps' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR ASSIST — HIGHWAY CORRIDOR INTELLIGENCE
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Verified motorcycle mechanics, clean washrooms, family dhabas, 24x7 fuel stations, and recovery services.
          </p>
        </div>

        {callAlert && (
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 px-3 py-1.5 rounded-xl text-xs font-bold animate-fadeIn">
            {callAlert}
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="bg-ivory-50 border border-sandstone-300 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4 adventure-shadow">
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

      {/* Facility Listings */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {facilities.map((f) => (
          <div
            key={f.id}
            className="bg-white border border-sandstone-300 rounded-2xl p-5 adventure-shadow flex flex-col justify-between adventure-card-hover"
          >
            <div>
              <div className="flex justify-between items-start mb-2">
                <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-terracotta-500/10 text-terracotta-600">
                  {f.category.replace('_', ' ')}
                </span>
                <div className="flex items-center space-x-1 text-xs font-bold text-amber-500">
                  <Star className="w-3.5 h-3.5 fill-current" />
                  <span>{f.avg_rating}</span>
                  <span className="text-slate-400 font-normal">({f.review_count})</span>
                </div>
              </div>

              <h3 className="font-display font-bold text-xl text-forest-900 mb-1">
                {f.name}
              </h3>
              <p className="text-xs text-slate-700 flex items-center mb-2">
                <MapPin className="w-3.5 h-3.5 mr-1 text-terracotta-500 flex-shrink-0" />
                <span>{f.address}</span>
              </p>

              {/* Highway Detour Badge */}
              <div className="inline-block bg-sandstone-100 px-2 py-0.5 rounded text-[11px] font-semibold text-forest-800 mb-3">
                Highway Detour: <span className="font-bold text-terracotta-600">{f.detour_distance_km} km</span> from active route
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5 mb-3 text-[10px]">
                {f.is_verified && (
                  <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold flex items-center">
                    <Check className="w-3 h-3 mr-0.5" /> Verified
                  </span>
                )}
                {f.has_clean_washrooms && (
                  <span className="bg-blue-50 text-blue-800 px-2 py-0.5 rounded font-medium">
                    Clean Washrooms
                  </span>
                )}
                {f.has_motorcycle_parking && (
                  <span className="bg-sandstone-100 text-slate-800 px-2 py-0.5 rounded font-medium">
                    Secure Bike Parking
                  </span>
                )}
                {f.is_pure_veg && (
                  <span className="bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded font-medium">
                    Pure Vegetarian
                  </span>
                )}
              </div>

              {/* Services Offered */}
              {f.services_offered && f.services_offered.length > 0 && (
                <div className="text-[11px] text-slate-700 border-t border-sandstone-200 pt-2 space-y-1">
                  <span className="font-semibold block text-forest-900">Key Services:</span>
                  <p className="italic">{f.services_offered.join(' • ')}</p>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-4 pt-3 border-t border-sandstone-200 flex gap-2">
              <button
                onClick={() => handleCall(f.phone, f.name)}
                className="flex-1 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center space-x-1.5 shadow"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Call Business</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
