import React, { useState, useEffect } from 'react';
import {
  MapPin,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Download,
  Sparkles,
  CheckCircle2,
  Plus,
  Building2,
} from 'lucide-react';
import { Language } from '../types';
import { api } from '../lib/api';
import { offlineDb } from '../lib/offlineDb';
import { i18n } from '../lib/i18n';
import { GoogleRouteMap } from './GoogleRouteMap';
import { AddCustomVehicleModal } from './AddCustomVehicleModal';

interface PlanViewProps {
  initialOrigin?: string;
  initialDest?: string;
  initialVehicle?: string;
  initialMileage?: number;
  userVehicles?: any[];
  onVehicleAdded?: (vehicle: any) => void;
  onRouteChange?: (origin: string, dest: string) => void;
  onOpenHighwayAssist?: () => void;
  lang: Language;
}

export const PlanView: React.FC<PlanViewProps> = ({
  initialOrigin = '',
  initialDest = '',
  initialVehicle = '',
  initialMileage = 26.5,
  userVehicles = [],
  onVehicleAdded,
  onRouteChange,
  onOpenHighwayAssist,
  lang,
}) => {
  const t = i18n[lang];
  const [origin, setOrigin] = useState(initialOrigin);
  const [dest, setDest] = useState(initialDest);
  const [vehicle, setVehicle] = useState(
    initialVehicle ||
      (userVehicles.length > 0
        ? userVehicles[0].nickname || `${userVehicles[0].make} ${userVehicles[0].model}`
        : 'Royal Enfield Himalayan 450')
  );
  const [mileage, setMileage] = useState(initialMileage || 26.5);
  const [plan, setPlan] = useState<any | null>(null);
  const [selectedRouteId, setSelectedRouteId] = useState<string>('fastest');
  const [loading, setLoading] = useState(false);
  const [nlQuery, setNlQuery] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [showAddVehicleModal, setShowAddVehicleModal] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const resolveVehicleMileage = (selectedVal: string): number => {
    const customMatch = userVehicles.find(
      (cv) =>
        cv.nickname === selectedVal ||
        `${cv.make} ${cv.model}` === selectedVal ||
        cv.model === selectedVal
    );
    if (customMatch?.mileage_kmpl) return Number(customMatch.mileage_kmpl);
    if (selectedVal.includes('Swift')) return 18.0;
    if (selectedVal.includes('Classic')) return 32.0;
    if (selectedVal.includes('KTM')) return 23.5;
    if (selectedVal.includes('Nexon EV')) return 7.8;
    if (selectedVal.includes('Scorpio')) return 12.2;
    return 26.5;
  };

  const fetchPlan = async (
    startCity: string,
    endCity: string,
    vehicleModel: string,
    customMileage?: number
  ) => {
    const cleanStart = startCity.trim();
    const cleanEnd = endCity.trim();
    if (!cleanStart || !cleanEnd) {
      setErrorMsg('Please enter both a starting city/place and a destination.');
      return;
    }
    setErrorMsg(null);
    setLoading(true);
    setSavedSuccess(false);
    try {
      const m = customMileage || resolveVehicleMileage(vehicleModel);
      const customMatch = userVehicles.find(
        (cv) =>
          cv.nickname === vehicleModel ||
          `${cv.make} ${cv.model}` === vehicleModel ||
          cv.model === vehicleModel
      );
      const fuelType =
        customMatch?.fuel_type ||
        (vehicleModel.includes('EV') ? 'Electric' : vehicleModel.includes('Diesel') ? 'Diesel' : 'Petrol');
      const vType =
        customMatch?.category ||
        (vehicleModel.includes('Swift') || vehicleModel.includes('Nexon') || vehicleModel.includes('Scorpio')
          ? 'Car'
          : 'Motorcycle');

      const res = await api.planJourney({
        origin: cleanStart,
        destination: cleanEnd,
        vehicle_model: vehicleModel,
        vehicle_type: vType,
        mileage_kmpl: m,
        fuel_type: fuelType,
      });
      setPlan(res);
      if (onRouteChange) onRouteChange(cleanStart, cleanEnd);
      if (res.routes && res.routes.length > 0) {
        setSelectedRouteId(res.routes[0].id);
      }
    } catch (err) {
      console.error('Plan journey error:', err);
      setErrorMsg('Could not calculate route right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Only auto-fetch if user ALREADY navigated from Home/Explore with both origin & destination filled!
  useEffect(() => {
    if (initialOrigin && initialDest) {
      setOrigin(initialOrigin);
      setDest(initialDest);
      fetchPlan(initialOrigin, initialDest, vehicle, initialMileage);
    } else if (initialDest) {
      setDest(initialDest);
    }
  }, [initialOrigin, initialDest]);

  const handleNaturalLanguageSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nlQuery.trim()) return;
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await api.naturalLanguagePlan(nlQuery);
      if (res.plan) {
        setPlan(res.plan);
        setOrigin(res.parsed_parameters.origin);
        setDest(res.parsed_parameters.destination);
        setVehicle(res.parsed_parameters.vehicle);
        if (onRouteChange) onRouteChange(res.parsed_parameters.origin, res.parsed_parameters.destination);
        if (res.plan.routes?.length > 0) {
          setSelectedRouteId(res.plan.routes[0].id);
        }
      }
    } catch (err) {
      console.error('NL plan error:', err);
      setErrorMsg('Could not parse prompt. Try entering your Origin and Destination directly below.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveOffline = async () => {
    if (!plan) return;
    const selected = plan.routes.find((r: any) => r.id === selectedRouteId) || plan.routes[0];
    try {
      await api.saveJourney({
        origin_name: origin,
        destination_name: dest,
        distance_km: selected.distance_km,
        duration_mins: selected.duration_mins,
        total_cost: selected.total_estimated_cost,
        vehicle_name: vehicle,
      });
      await offlineDb.journeys.add({
        title: `${origin} to ${dest}`,
        origin,
        destination: dest,
        distance_km: selected.distance_km,
        geometry: selected.geometry || [],
        route_details: plan,
        saved_at: new Date().toISOString(),
      });
      setSavedSuccess(true);
    } catch (err) {
      console.error('Save journey error:', err);
    }
  };

  const selectedRoute = plan?.routes?.find((r: any) => r.id === selectedRouteId) || plan?.routes?.[0];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR PLAN — LIVE ROUTE, ROAD CONDITIONS & FUEL ENGINE
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Enter your own starting point and destination to view live Google Maps routing, road conditions, alternative roads, and real-world fuel math.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {plan && onOpenHighwayAssist && (
            <button
              onClick={onOpenHighwayAssist}
              className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-all"
            >
              <Building2 className="w-4 h-4" />
              <span>Dhabas, Pumps & Stays on This Route</span>
            </button>
          )}
          {plan && (
            <button
              onClick={handleSaveOffline}
              className="inline-flex items-center space-x-2 bg-forest-900 hover:bg-forest-800 text-ivory-100 px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider shadow transition-all"
            >
              {savedSuccess ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Saved Offline</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-terracotta-400" />
                  <span>Save Route Offline</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Natural Language Quick Planner */}
      <div className="bg-forest-900 text-ivory-100 p-5 rounded-2xl border border-sandstone-400/30 adventure-shadow">
        <div className="flex items-center space-x-2 text-terracotta-400 text-xs font-bold uppercase tracking-wider mb-2">
          <Sparkles className="w-4 h-4" />
          <span>Natural Language Route Planner</span>
        </div>
        <form onSubmit={handleNaturalLanguageSubmit} className="flex flex-col sm:flex-row gap-3">
          <input
            type="text"
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            placeholder="Describe your trip in plain words (e.g. Pune to Goa on a Diesel SUV with ₹8,000 budget)"
            className="flex-1 bg-forest-800 border border-forest-700 rounded-xl px-4 py-2.5 text-sm text-ivory-100 placeholder-sandstone-400 focus:outline-none focus:ring-2 focus:ring-terracotta-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50 whitespace-nowrap"
          >
            {loading ? 'Planning...' : 'Plan From Prompt'}
          </button>
        </form>
      </div>

      {/* Route & Vehicle Control Panel */}
      <div className="bg-ivory-50 border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider mb-1">
              From (Starting Point)
            </label>
            <input
              type="text"
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              placeholder="Enter starting city or place"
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
              placeholder="Enter destination city or place"
              className="w-full bg-white border border-sandstone-400/60 rounded-xl px-3 py-2 text-sm text-forest-900 font-semibold"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-xs font-bold text-forest-900 uppercase tracking-wider">
                Vehicle Selection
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
                setMileage(resolveVehicleMileage(selectedVal));
              }}
              className="w-full bg-white border border-sandstone-400/60 rounded-xl px-3 py-2 text-sm text-forest-900 font-semibold"
            >
              {userVehicles.length > 0 && (
                <optgroup label="★ My Personal Garage">
                  {userVehicles.map((cv, idx) => {
                    const label = cv.nickname || `${cv.make} ${cv.model}`;
                    return (
                      <option key={`plan-uv-${cv.id || idx}`} value={label}>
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
                <option value="Tata Nexon EV">Tata Nexon EV (7.8 km/kWh)</option>
                <option value="Mahindra Scorpio-N">Mahindra Scorpio-N (12.2 kmpl)</option>
              </optgroup>
            </select>
          </div>

          <div className="flex items-end">
            <button
              onClick={() => fetchPlan(origin, dest, vehicle, mileage)}
              disabled={loading}
              className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2.5 px-4 rounded-xl text-xs uppercase tracking-wider transition-all disabled:opacity-50"
            >
              {loading ? 'Calculating Live Route...' : 'Calculate Route & Map'}
            </button>
          </div>
        </div>

        {errorMsg && <p className="text-xs font-bold text-rose-700">{errorMsg}</p>}
      </div>

      {/* Empty Prompt State (Zero hardcoded default route!) */}
      {!plan && !loading && (
        <div className="bg-white border border-dashed border-sandstone-400 rounded-3xl p-10 text-center space-y-3">
          <MapPin className="w-10 h-10 text-terracotta-500 mx-auto" />
          <h3 className="font-display font-extrabold text-2xl text-forest-900">
            Where Are You Headed Today?
          </h3>
          <p className="text-xs text-slate-600 max-w-md mx-auto leading-relaxed">
            Enter your starting city and destination above and select your vehicle (or add your own) to generate live Google Maps navigation, real road conditions, alternative highway options, and transparent fuel + toll costs.
          </p>
        </div>
      )}

      {/* Main Results View */}
      {plan && selectedRoute && (
        <div className="space-y-8">
          <GoogleRouteMap
            origin={origin}
            destination={dest}
            selectedRoute={selectedRoute}
            distanceKm={selectedRoute.distance_km}
            durationFormatted={selectedRoute.duration_formatted}
            liveRoadCondition={plan.live_road_condition}
            alternativeRoadSuggestion={plan.alternative_road_suggestion}
            routingSource={plan.routing_source}
          />

          {/* 4 Route Profile Comparison Cards */}
          <div>
            <h3 className="font-display font-extrabold text-2xl text-forest-900 tracking-tight mb-4">
              Route Alternatives & Real-World Cost Breakdown
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              {plan.routes.map((r: any) => {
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
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                          isSelected ? 'bg-terracotta-500 text-white' : 'bg-sandstone-200 text-forest-900'
                        }`}
                      >
                        {r.id.toUpperCase()}
                      </span>
                      <span className="text-xs font-bold text-forest-900">{r.duration_formatted}</span>
                    </div>

                    <h4 className="font-display font-bold text-base text-forest-900 mb-1">{r.name}</h4>
                    <p className="text-[11px] text-terracotta-600 font-semibold mb-3">{r.tag}</p>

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

                    <p className="text-[11px] text-slate-600 mt-3 pt-2 border-t border-sandstone-200 italic leading-snug">
                      {r.road_condition}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Advisories & Packing Checklist */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-amber-50/70 border border-amber-300 rounded-2xl p-6 space-y-3">
              <div className="flex items-center space-x-2 text-amber-900 font-bold text-sm uppercase tracking-wider">
                <AlertTriangle className="w-5 h-5 text-amber-600" />
                <span>Road Conditions & Alternative Road Advisories</span>
              </div>
              <ul className="space-y-2 text-xs text-amber-950 font-sans">
                {plan.advisories.map((adv: string, i: number) => (
                  <li key={i} className="flex items-start space-x-2">
                    <span className="text-amber-600 font-bold">•</span>
                    <span>{adv}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-ivory-50 border border-sandstone-300 rounded-2xl p-6 space-y-3">
              <div className="flex items-center space-x-2 text-forest-900 font-bold text-sm uppercase tracking-wider">
                <ShieldCheck className="w-5 h-5 text-olive-600" />
                <span>Pre-Ride Packing & Safety Checklist</span>
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-800">
                {plan.packing_checklist.map((item: string, i: number) => (
                  <li key={i} className="flex items-center space-x-2 bg-white p-2 rounded-lg border border-sandstone-200">
                    <input type="checkbox" className="rounded text-terracotta-500 focus:ring-terracotta-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Custom Vehicle Creation Modal */}
      <AddCustomVehicleModal
        isOpen={showAddVehicleModal}
        onClose={() => setShowAddVehicleModal(false)}
        onVehicleAdded={(newV) => {
          const label = newV.nickname || `${newV.make} ${newV.model}`;
          setVehicle(label);
          setMileage(Number(newV.mileage_kmpl) || 26.5);
          if (onVehicleAdded) onVehicleAdded(newV);
          if (origin.trim() && dest.trim()) {
            fetchPlan(origin, dest, label, Number(newV.mileage_kmpl) || 26.5);
          }
        }}
      />
    </div>
  );
};
