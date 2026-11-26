import React, { useState, useEffect } from 'react';
import { 
  MapPin, Fuel, ArrowRight, ShieldCheck, AlertTriangle, 
  Clock, DollarSign, Download, Sparkles, Navigation, CheckCircle2, Plus, Car 
} from 'lucide-react';
import { JourneyPlan, RouteOption, Language } from '../types';
import { api } from '../lib/api';
import { offlineDb } from '../lib/offlineDb';
import { i18n } from '../lib/i18n';
import { GoogleRouteMap } from './GoogleRouteMap';
import { AddCustomVehicleModal } from './AddCustomVehicleModal';

interface PlanViewProps {
  initialOrigin?: string;
  initialDest?: string;
  initialVehicle?: string;
  lang: Language;
}

export const PlanView: React.FC<PlanViewProps> = ({
  initialOrigin = 'Amravati',
  initialDest = 'Chikhaldara',
  initialVehicle = 'Royal Enfield Himalayan 450',
  lang
}) => {
  const t = i18n[lang];
  const [origin, setOrigin] = useState(initialOrigin);
  const [dest, setDest] = useState(initialDest);
  const [vehicle, setVehicle] = useState(initialVehicle);
  const [mileage, setMileage] = useState(26.5);
  const [plan, setPlan] = useState<JourneyPlan | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('fastest');
  const [loading, setLoading] = useState(false);
  const [nlQuery, setNlQuery] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [customVehicles, setCustomVehicles] = useState<any[]>([]);

  const fetchPlan = async (startCity: string, endCity: string, vehicleModel: string, customMileage?: number) => {
    setLoading(true);
    setSavedSuccess(false);
    try {
      const res = await api.planJourney({
        origin: startCity,
        destination: endCity,
        vehicle_model: vehicleModel,
        mileage_kmpl: customMileage || mileage,
        fuel_type: vehicleModel.includes('EV') ? 'Electric' : vehicleModel.includes('Diesel') ? 'Diesel' : 'Petrol'
      });
      setPlan(res);
      if (res.routes && res.routes.length > 0) {
        setSelectedRouteId(res.routes[0].id);
      }
    } catch (err) {
      console.error('Plan journey error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlan(origin, dest, vehicle);
  }, []);

  const handleNaturalLanguageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;
    setLoading(true);
    try {
      const res = await api.naturalLanguagePlan(nlQuery);
      if (res.plan) {
        setPlan(res.plan);
        setOrigin(res.parsed_parameters.origin);
        setDest(res.parsed_parameters.destination);
        setVehicle(res.parsed_parameters.vehicle);
      }
    } catch (err) {
      console.error('NL plan error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveJourney = async () => {
    if (!plan) return;
    const activeRoute = plan.routes.find(r => r.id === selectedRouteId) || plan.routes[0];
    
    // Save to backend
    try {
      await api.saveJourney({
        origin_name: plan.origin.name,
        origin_lat: plan.origin.lat,
        origin_lng: plan.origin.lng,
        destination_name: plan.destination.name,
        destination_lat: plan.destination.lat,
        destination_lng: plan.destination.lng,
        vehicle_name: plan.vehicle.model,
        distance_km: activeRoute.distance_km,
        duration_mins: activeRoute.duration_mins,
        total_cost: activeRoute.total_estimated_cost,
        route_profile: activeRoute.name,
        geometry: activeRoute.geometry
      });
      
      // Also cache in local Dexie IndexedDB for full offline access
      await offlineDb.journeys.add({
        title: `${plan.origin.name} to ${plan.destination.name}`,
        origin: plan.origin.name,
        destination: plan.destination.name,
        distance_km: activeRoute.distance_km,
        geometry: activeRoute.geometry,
        route_details: activeRoute,
        saved_at: new Date().toISOString()
      });
      
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 5000);
    } catch (err) {
      console.error('Save journey error:', err);
    }
  };

  const selectedRoute = plan?.routes.find(r => r.id === selectedRouteId) || plan?.routes[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR PLAN — INTELLIGENT ROUTE & COST ENGINE
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Calculates actual road distance, fuel expense, highway toll fees and roadside facilities across Indian corridors.
          </p>
        </div>
        
        {savedSuccess && (
          <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Journey Saved to Cloud & IndexedDB Offline Storage!</span>
          </div>
        )}
      </div>

      {/* Natural Language Travel Planning Prompt */}
      <div className="bg-forest-900 text-ivory-100 p-5 rounded-2xl border border-sandstone-400/30 adventure-shadow">
        <div className="flex items-center space-x-2 text-xs font-bold uppercase text-terracotta-400 tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Conversational Travel Planner</span>
        </div>
        <form onSubmit={handleNaturalLanguageSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            placeholder="e.g. I have a Himalayan 450, ₹2,000 and a free Sunday. Plan a scenic ride from Amravati to Chikhaldara."
            className="flex-1 bg-forest-800 border border-forest-700 rounded-xl px-4 py-2.5 text-xs sm:text-sm text-ivory-100 placeholder-sandstone-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500 font-medium"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50"
          >
            {loading ? 'Analyzing...' : 'Parse & Plan'}
          </button>
        </form>
      </div>

      {/* Structured Origin / Destination / Vehicle Controls */}
      <div className="bg-ivory-50 border border-sandstone-300 rounded-2xl p-6 adventure-shadow">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
              From (Origin)
            </label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full bg-white border border-sandstone-400/60 rounded-xl px-3 py-2 text-sm text-forest-900 font-semibold"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
              To (Destination)
            </label>
            <input
              type="text"
              value={dest}
              onChange={(e) => setDest(e.target.value)}
              className="w-full bg-white border border-sandstone-400/60 rounded-xl px-3 py-2 text-sm text-forest-900 font-semibold"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider">
                Vehicle Model
              </label>
              <button
                type="button"
                onClick={() => setShowAddVehicleModal(true)}
                className="text-[11px] font-bold text-terracotta-600 hover:text-terracotta-700 flex items-center space-x-1"
              >
                <Plus className="w-3 h-3" />
                <span>Add My Vehicle</span>
              </button>
            </div>
            <select
              value={vehicle}
              onChange={(e) => {
                const selectedVal = e.target.value;
                setVehicle(selectedVal);
                const customMatch = customVehicles.find(cv => cv.nickname === selectedVal || cv.model === selectedVal);
                if (customMatch) {
                  setMileage(customMatch.mileage_kmpl);
                } else if (selectedVal.includes('Swift')) {
                  setMileage(18.0);
                } else if (selectedVal.includes('Classic')) {
                  setMileage(32.0);
                } else if (selectedVal.includes('Nexon EV')) {
                  setMileage(7.8);
                } else {
                  setMileage(26.5);
                }
              }}
              className="w-full bg-white border border-sandstone-400/60 rounded-xl px-3 py-2 text-sm text-forest-900 font-semibold"
            >
              {customVehicles.map((cv, idx) => (
                <option key={`custom-${idx}`} value={cv.nickname}>
                  ★ {cv.nickname} ({cv.mileage_kmpl} kmpl)
                </option>
              ))}
              <option value="Royal Enfield Himalayan 450">Himalayan 450 (26.5 kmpl)</option>
              <option value="Royal Enfield Classic 350">Classic 350 (32.0 kmpl)</option>
              <option value="KTM 390 Adventure">KTM 390 Adventure (23.5 kmpl)</option>
              <option value="Maruti Suzuki Swift">Swift Petrol (18.0 kmpl)</option>
              <option value="Tata Nexon EV">Tata Nexon EV (7.8 km/kWh)</option>
              <option value="Mahindra Scorpio-N">Mahindra Scorpio-N (12.2 kmpl)</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => fetchPlan(origin, dest, vehicle, mileage)}
              disabled={loading}
              className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {loading ? 'Calculating...' : 'Recalculate Routes'}
            </button>
          </div>
        </div>
      </div>

      {/* Plan Results & Google Maps Interactive Route Engine */}
      {plan && (
        <div className="space-y-8">
          {/* Fuel Desert Alert if present */}
          {plan.fuel_desert_alert && (
            <div className="bg-amber-50 border-l-4 border-amber-500 p-4 rounded-r-xl flex items-start space-x-3">
              <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-amber-900 text-sm">
                  {plan.fuel_desert_alert.title}: {plan.fuel_desert_alert.segment}
                </h4>
                <p className="text-xs text-amber-800 mt-0.5">
                  {plan.fuel_desert_alert.advice}
                </p>
              </div>
            </div>
          )}

          {/* Google Maps Route Display with Interactive GPS launcher */}
          <GoogleRouteMap
            origin={plan.origin.name}
            destination={plan.destination.name}
            selectedRoute={selectedRoute || plan.routes[0]}
            distanceKm={selectedRoute?.distance_km || plan.distance_km}
            durationFormatted={selectedRoute?.duration_formatted || plan.duration_formatted}
          />

          {/* 4 Route Comparison Engine Cards */}
          <div>
            <h3 className="font-display font-bold text-xl text-forest-900 mb-4 uppercase">
              Route Cost & Terrain Comparison
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {plan.routes.map((r) => {
                const isSelected = r.id === selectedRouteId;
                return (
                  <div
                    key={r.id}
                    onClick={() => setSelectedRouteId(r.id)}
                    className={`rounded-2xl p-5 border cursor-pointer transition-all ${
                      isSelected 
                        ? 'bg-ivory-50 border-terracotta-500 shadow-md ring-2 ring-terracotta-500/20' 
                        : 'bg-white border-sandstone-300 hover:border-sandstone-400'
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        isSelected ? 'bg-terracotta-500 text-white' : 'bg-sandstone-200 text-forest-900'
                      }`}>
                        {r.id.toUpperCase()}
                      </span>
                      <span className="text-xs font-bold text-forest-900">
                        {r.duration_formatted}
                      </span>
                    </div>

                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">
                      {r.name}
                    </h4>
                    <p className="text-[11px] text-terracotta-600 font-semibold mb-3">
                      {r.tag}
                    </p>

                    <div className="space-y-1.5 text-xs text-slate-800 border-t border-sandstone-200 pt-3">
                      <div className="flex justify-between">
                        <span>Distance:</span>
                        <span className="font-bold">{r.distance_km} km</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Fuel Required:</span>
                        <span className="font-bold">{r.fuel_litres} L</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Fuel Expense:</span>
                        <span className="font-bold">₹{Math.round(r.fuel_cost)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Toll Charges:</span>
                        <span className="font-bold">₹{Math.round(r.toll_cost)}</span>
                      </div>
                      <div className="flex justify-between text-forest-900 font-extrabold text-sm pt-1 border-t border-dashed border-sandstone-300">
                        <span>Total Cost:</span>
                        <span className="text-terracotta-600">₹{Math.round(r.total_estimated_cost)}</span>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 italic mt-3 bg-sandstone-100/60 p-2 rounded-lg">
                      "{r.cost_comparison_explanation}"
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Fatigue Management & Rest Schedule */}
          {plan.fatigue_plan && plan.fatigue_plan.length > 0 && (
            <div className="bg-white border border-sandstone-300 rounded-2xl p-5 adventure-shadow">
              <h4 className="font-display font-bold text-lg text-forest-900 mb-2 flex items-center space-x-2">
                <Clock className="w-4 h-4 text-terracotta-500" />
                <span>Fatigue-Aware Rest Recommendations</span>
              </h4>
              <div className="space-y-2">
                {plan.fatigue_plan.map((f, i) => (
                  <div key={i} className="text-xs text-slate-800 bg-ivory-50 p-2.5 rounded-xl border border-sandstone-200">
                    <span className="font-bold text-terracotta-600">Stop at {f.after_km} km:</span> {f.recommendation}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Add Custom Vehicle Modal */}
      <AddCustomVehicleModal
        isOpen={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        onVehicleAdded={(newV) => {
          setCustomVehicles(prev => [newV, ...prev]);
          setVehicle(newV.nickname);
          setMileage(newV.mileage_kmpl);
          fetchPlan(origin, dest, newV.nickname, newV.mileage_kmpl);
        }}
      />
    </div>
  );
};
