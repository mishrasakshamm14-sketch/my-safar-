import React, { useState } from 'react';
import { 
  Compass, ArrowRight, ShieldCheck, Wrench, Sparkles, 
  MapPin, Fuel, ShieldAlert, Mountain, Coffee, CloudRain, Sun, Calendar, Plus, Heart 
} from 'lucide-react';
import { Language } from '../types';
import { i18n } from '../lib/i18n';
import { AddCustomVehicleModal } from './AddCustomVehicleModal';

interface HomeProps {
  onPlanTrip: (origin: string, dest: string, vehicle: string, mileage?: number) => void;
  onExploreMood: (mood: string) => void;
  onOpenDoctor: () => void;
  onOpenGuardian: () => void;
  onOpenSurpriseMe: () => void;
  userVehicles?: any[];
  onVehicleAdded?: (vehicle: any) => void;
  lang: Language;
}

export const HomeView: React.FC<HomeProps> = ({
  onPlanTrip,
  onExploreMood,
  onOpenDoctor,
  onOpenGuardian,
  onOpenSurpriseMe,
  userVehicles = [],
  onVehicleAdded,
  lang
}) => {
  const t = i18n[lang];
  const [origin, setOrigin] = useState('');
  const [dest, setDest] = useState('');
  const [vehicle, setVehicle] = useState(
    userVehicles.length > 0 ? (userVehicles[0].nickname || `${userVehicles[0].make} ${userVehicles[0].model}`) : 'Royal Enfield Himalayan 450'
  );
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const moods = [
    { name: 'Monsoon adventures', icon: CloudRain, tag: 'Ghat Waterfalls' },
    { name: 'Into the wild', icon: Mountain, tag: 'Forest & Wildlife' },
    { name: 'Chasing coastlines', icon: Sun, tag: 'Coastal Highways' },
    { name: 'Roads through history', icon: Compass, tag: 'Heritage & Forts' }
  ];

  const resolveMileage = (selectedName: string): number => {
    const match = userVehicles.find(
      (v) => v.nickname === selectedName || `${v.make} ${v.model}` === selectedName || v.model === selectedName
    );
    if (match?.mileage_kmpl) return Number(match.mileage_kmpl);
    if (selectedName.includes('Classic')) return 32.0;
    if (selectedName.includes('KTM')) return 23.5;
    if (selectedName.includes('Swift')) return 18.0;
    if (selectedName.includes('Nexon EV')) return 7.8;
    if (selectedName.includes('Scorpio')) return 12.2;
    return 26.5;
  };

  const handleStartPlan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!origin.trim() || !dest.trim()) {
      setFormError('Please enter both your starting location and destination.');
      return;
    }
    setFormError(null);
    onPlanTrip(origin.trim(), dest.trim(), vehicle, resolveMileage(vehicle));
  };

  return (
    <div className="space-y-12 pb-16">
      {/* Hero Section: Cinematic Human Adventure & Motorcycle Road */}
      <section className="relative overflow-hidden bg-forest-950 text-ivory-100 rounded-3xl mx-4 sm:mx-6 lg:mx-8 mt-4 adventure-shadow border border-forest-800">
        {/* Real Mountain Road & Motorcycle Backdrop */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-45 mix-blend-luminosity scale-105 transition-transform duration-1000"
          style={{ backgroundImage: `url('https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1800&auto=format&fit=crop&q=80')` }}
        />
        <div className="absolute inset-0 bg-gradient-to-r from-forest-950 via-forest-900/90 to-transparent" />
        
        {/* Human Hand-Crafted Adventure Stamp Accent */}
        <div className="absolute right-8 top-8 hidden md:block opacity-25 pointer-events-none">
          <div className="w-32 h-32 rounded-full border-2 border-dashed border-sandstone-300 flex flex-col items-center justify-center p-3 text-center rotate-12">
            <span className="font-display font-extrabold text-[11px] text-terracotta-400 uppercase tracking-widest">EXPEDITION</span>
            <span className="font-editorial text-xs italic text-sandstone-300">Curated by Riders</span>
            <span className="text-[10px] text-sandstone-400 font-mono mt-0.5">EST. 2026</span>
          </div>
        </div>

        <div className="relative z-10 px-6 sm:px-12 py-12 lg:py-16 max-w-4xl">
          <div className="inline-flex items-center space-x-2 bg-forest-900/90 border border-sandstone-400/40 px-3.5 py-1.5 rounded-full text-xs font-semibold uppercase tracking-widest text-terracotta-400 mb-6 backdrop-blur-sm">
            <Compass className="w-3.5 h-3.5" />
            <span>AUTHENTIC ROAD TRAVEL ECOSYSTEM</span>
          </div>

          <h1 className="font-display font-extrabold text-4xl sm:text-5xl lg:text-6xl tracking-tight leading-none text-ivory-50 uppercase">
            The Road Is Calling.
          </h1>
          <p className="font-editorial italic text-sandstone-300 text-xl sm:text-2xl mt-3 max-w-2xl">
            {t.supporting}
          </p>

          <p className="text-sandstone-300 text-xs sm:text-sm mt-4 max-w-xl font-sans leading-relaxed">
            Crafted for motorcycle riders, car travellers, and solo road explorers. Plan routes with transparent fuel and toll costs, diagnose mechanical breakdowns offline, and stay protected with guardian emergency safety on Indian highways.
          </p>

          {/* Quick Action Badges */}
          <div className="flex flex-wrap gap-3 mt-8">
            <button
              onClick={onOpenSurpriseMe}
              className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-5 py-2.5 rounded-xl shadow-md transition-all text-xs uppercase tracking-wider"
            >
              <Sparkles className="w-4 h-4" />
              <span>Surprise Me Escape</span>
            </button>
            <button
              onClick={onOpenDoctor}
              className="inline-flex items-center space-x-2 bg-forest-900 hover:bg-forest-800 text-ivory-100 border border-sandstone-400/30 px-5 py-2.5 rounded-xl transition-all text-xs uppercase tracking-wider font-semibold"
            >
              <Wrench className="w-4 h-4 text-sandstone-400" />
              <span>Vehicle Doctor</span>
            </button>
            <button
              onClick={onOpenGuardian}
              className="inline-flex items-center space-x-2 bg-emergency-500/20 hover:bg-emergency-500/30 text-rose-300 border border-emergency-500/40 px-5 py-2.5 rounded-xl transition-all text-xs uppercase tracking-wider font-semibold"
            >
              <ShieldAlert className="w-4 h-4 text-emergency-500" />
              <span>Guardian SOS</span>
            </button>
          </div>
        </div>
      </section>

      {/* Immediate Journey Planner Form (No scrolling through marketing fluff) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-ivory-50 border border-sandstone-400/40 rounded-2xl p-6 sm:p-8 adventure-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 border-b border-sandstone-300/40 mb-6 gap-2">
            <div>
              <h2 className="font-display font-extrabold text-2xl text-forest-900 tracking-tight">
                Plan My Journey
              </h2>
              <p className="text-xs text-slate-700">
                Direct highway distance, real-world fuel calculation & multi-route cost analysis.
              </p>
            </div>
            <div className="text-xs text-terracotta-600 font-bold bg-terracotta-500/10 px-3 py-1 rounded-full self-start">
              Verified Indian Fuel & Highway Database 2026
            </div>
          </div>

          <form onSubmit={handleStartPlan} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                {t.origin_label}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-3 text-terracotta-500" />
                <input
                  type="text"
                  required
                  value={origin}
                  onChange={(e) => setOrigin(e.target.value)}
                  placeholder="Enter starting city or address"
                  className="w-full bg-white border border-sandstone-400/60 rounded-xl pl-9 pr-3 py-2 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1.5">
                {t.destination_label}
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 absolute left-3 top-3 text-forest-800" />
                <input
                  type="text"
                  required
                  value={dest}
                  onChange={(e) => setDest(e.target.value)}
                  placeholder="Enter destination city or place"
                  className="w-full bg-white border border-sandstone-400/60 rounded-xl pl-9 pr-3 py-2 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider">
                  Vehicle Selection
                </label>
                <button
                  type="button"
                  onClick={() => setShowAddVehicleModal(true)}
                  className="text-[11px] font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center space-x-0.5"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add My Vehicle</span>
                </button>
              </div>
              <div className="relative">
                <Fuel className="w-4 h-4 absolute left-3 top-3 text-olive-600" />
                <select
                  value={vehicle}
                  onChange={(e) => setVehicle(e.target.value)}
                  className="w-full bg-white border border-sandstone-400/60 rounded-xl pl-9 pr-3 py-2 text-sm text-forest-900 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
                >
                  {userVehicles.length > 0 && (
                    <optgroup label="★ My Personal Garage">
                      {userVehicles.map((cv, idx) => {
                        const label = cv.nickname || `${cv.make} ${cv.model}`;
                        return (
                          <option key={`home-uv-${cv.id || idx}`} value={label}>
                            ★ {label} ({cv.mileage_kmpl} {cv.fuel_type === 'Electric' ? 'km/kWh' : 'kmpl'})
                          </option>
                        );
                      })}
                    </optgroup>
                  )}
                  <optgroup label="Popular Indian Vehicles">
                    <option value="Royal Enfield Himalayan 450">Himalayan 450 (26.5 kmpl)</option>
                    <option value="Royal Enfield Classic 350">Classic 350 (32.0 kmpl)</option>
                    <option value="KTM 390 Adventure">KTM 390 Adventure (23.5 kmpl)</option>
                    <option value="Maruti Suzuki Swift">Swift Petrol (18.0 kmpl)</option>
                    <option value="Tata Nexon EV">Nexon EV Long Range (7.8 km/kWh)</option>
                    <option value="Mahindra Scorpio-N">Mahindra Scorpio-N (12.2 kmpl)</option>
                  </optgroup>
                </select>
              </div>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-xs uppercase tracking-wider"
              >
                <span>{t.calculate_route}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
          {formError && (
            <p className="text-xs font-bold text-rose-700 mt-3">{formError}</p>
          )}
        </div>
      </section>

      {/* Add Custom Vehicle Modal */}
      <AddCustomVehicleModal
        isOpen={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        onVehicleAdded={(newV) => {
          const label = newV.nickname || `${newV.make} ${newV.model}`;
          setVehicle(label);
          if (onVehicleAdded) onVehicleAdded(newV);
        }}
      />

      {/* Weekend Travel Moods */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="font-display font-extrabold text-2xl text-forest-900 tracking-tight">
              Weekend Escapes & Travel Moods
            </h2>
            <p className="text-xs text-slate-700">
              Curated by local travellers across Western Ghats, Vidarbha and Satpura ranges.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {moods.map((m, idx) => {
            const Icon = m.icon;
            return (
              <div
                key={idx}
                onClick={() => onExploreMood(m.name)}
                className="bg-white border border-sandstone-300/60 rounded-2xl p-5 cursor-pointer adventure-card-hover group"
              >
                <div className="w-10 h-10 rounded-xl bg-forest-900 text-sandstone-300 flex items-center justify-center mb-4 group-hover:bg-terracotta-500 group-hover:text-white transition-colors">
                  <Icon className="w-5 h-5" />
                </div>
                <span className="text-[11px] font-bold text-terracotta-600 uppercase tracking-wider block">
                  {m.tag}
                </span>
                <h3 className="font-display font-bold text-lg text-forest-900 mt-1">
                  {m.name}
                </h3>
                <p className="text-xs text-slate-700 mt-1">
                  Discover scenic routes, road conditions and authentic roadside dhabas.
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Featured Community Ride Banner (Real Scenario 1 & 9) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-forest-900 to-forest-800 text-ivory-100 rounded-2xl p-6 sm:p-8 border border-sandstone-400/30 flex flex-col md:flex-row items-center justify-between gap-6 adventure-shadow">
          <div className="space-y-2 max-w-xl">
            <span className="bg-terracotta-500 text-white text-[11px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
              Upcoming Community Ride
            </span>
            <h3 className="font-display font-extrabold text-2xl sm:text-3xl tracking-tight text-ivory-50">
              Sunday Ghats Ride: Amravati to Chikhaldara
            </h3>
            <p className="text-xs text-sandstone-300 leading-relaxed">
              170 km total return journey through Melghat Tiger Reserve forest roads to Gawilghur Fort. Organised by Arjun Roy (Himalayan 450). Relaxed riding pace (45-65 km/h) with dhaba breakfast stop.
            </p>
          </div>
          <button
            onClick={() => onPlanTrip('Amravati', 'Chikhaldara', 'Royal Enfield Himalayan 450')}
            className="whitespace-nowrap bg-sandstone-400 hover:bg-sandstone-300 text-forest-900 font-bold px-5 py-3 rounded-xl text-xs uppercase tracking-wider shadow transition-all"
          >
            View Ride & Itinerary
          </button>
        </div>
      </section>
    </div>
  );
};
