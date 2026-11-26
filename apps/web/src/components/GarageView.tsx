import React, { useState, useEffect } from 'react';
import { 
  Car, ShieldCheck, Calendar, Gauge, Wrench, 
  Plus, CheckCircle2, AlertCircle 
} from 'lucide-react';
import { UserVehicle, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface GarageProps {
  lang: Language;
}

export const GarageView: React.FC<GarageProps> = ({ lang }) => {
  const t = i18n[lang];
  const [vehicles, setVehicles] = useState<UserVehicle[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [nickname, setNickname] = useState('My New Ride');
  const [regNo, setRegNo] = useState('MH-27-AA-1234');
  const [mileage, setMileage] = useState(28.0);

  useEffect(() => {
    loadGarage();
  }, []);

  const loadGarage = async () => {
    try {
      const res = await api.getGarage();
      setVehicles(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.addVehicle({
        nickname,
        registration_number: regNo,
        custom_mileage_kmpl: mileage,
        fuel_type: 'Petrol',
        odometer: 1200.0,
        notes: 'Added from Safar Garage UI'
      });
      setShowAddModal(false);
      loadGarage();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR GARAGE — PERSONAL VEHICLE MANAGEMENT
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Maintain your personal fleet, real-world mileage logs, service histories, and insurance expiry reminders.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center space-x-2 bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider shadow transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add Vehicle</span>
        </button>
      </div>

      {/* Vehicle Fleet Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {vehicles.map((v) => (
          <div
            key={v.id}
            className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow adventure-card-hover"
          >
            {/* Vehicle Card Header */}
            <div className="h-48 w-full bg-forest-900 relative">
              <img
                src={v.photo_url || 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&auto=format&fit=crop&q=80'}
                alt={v.nickname}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-950 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-4 right-4 flex justify-between items-end text-ivory-100">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-terracotta-500 text-white">
                    {v.make} {v.model}
                  </span>
                  <h3 className="font-display font-extrabold text-2xl mt-1">
                    {v.nickname}
                  </h3>
                </div>
                <span className="font-mono text-xs bg-forest-900/90 px-2 py-1 rounded border border-forest-700 text-sandstone-300">
                  {v.registration_number}
                </span>
              </div>
            </div>

            {/* Specifications & Reminders */}
            <div className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-3 gap-2 bg-ivory-50 p-3 rounded-xl border border-sandstone-200 text-center">
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Odometer</span>
                  <strong className="text-forest-900 text-sm">{v.current_odometer_km} km</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Real Mileage</span>
                  <strong className="text-terracotta-600 text-sm">{v.mileage_kmpl} kmpl</strong>
                </div>
                <div>
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Fuel Tank</span>
                  <strong className="text-forest-900 text-sm">{v.tank_capacity} L</strong>
                </div>
              </div>

              {/* Maintenance & Document Reminders */}
              <div className="space-y-2 pt-2 border-t border-sandstone-200">
                <div className="flex justify-between items-center text-slate-700">
                  <span>Insurance Expiry:</span>
                  <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    {v.insurance_expiry || 'Valid till Apr 2027'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>PUC Expiry:</span>
                  <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                    {v.puc_expiry || 'Valid till Feb 2027'}
                  </span>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>Last Service Log:</span>
                  <span className="font-semibold text-slate-800">
                    {v.last_service_date || 'General Service at 8,000 km'}
                  </span>
                </div>
              </div>

              {v.notes && (
                <p className="text-[11px] text-slate-600 italic bg-sandstone-100/60 p-2.5 rounded-lg border border-sandstone-200">
                  Note: {v.notes}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 space-y-4 border border-sandstone-400 adventure-shadow animate-fadeIn">
            <div className="flex justify-between items-center pb-2 border-b border-sandstone-200">
              <h3 className="font-display font-extrabold text-xl text-forest-900 uppercase">
                Add Vehicle to Garage
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleAddVehicle} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-forest-900 mb-1">Nickname</label>
                <input
                  type="text"
                  value={nickname}
                  onChange={(e) => setNickname(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Registration Number</label>
                <input
                  type="text"
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-forest-900 mb-1">Observed Mileage (kmpl)</label>
                <input
                  type="number"
                  step="0.5"
                  value={mileage}
                  onChange={(e) => setMileage(parseFloat(e.target.value))}
                  className="w-full bg-ivory-50 border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-2.5 rounded-xl uppercase tracking-wider text-xs"
                >
                  Save Vehicle to Garage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
