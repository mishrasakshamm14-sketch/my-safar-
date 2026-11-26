import React, { useState, useEffect } from 'react';
import { 
  Building2, ShieldCheck, Activity, Database, 
  Fuel, CheckCircle2, AlertTriangle, Layers 
} from 'lucide-react';
import { Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface AdminProps {
  lang: Language;
}

export const AdminView: React.FC<AdminProps> = ({ lang }) => {
  const t = i18n[lang];
  const [stats, setStats] = useState<any | null>(null);
  const [health, setHealth] = useState<any | null>(null);

  useEffect(() => {
    loadAdminStats();
  }, []);

  const loadAdminStats = async () => {
    try {
      const s = await api.getAdminStats();
      setStats(s);
      const h = await api.getHealth();
      setHealth(h);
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
            SAFAR PARTNERS & ADMINISTRATION PORTAL
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Highway business verification, mechanic network management, fuel price state feeds, and emergency integration status.
          </p>
        </div>

        <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-800 border border-emerald-300 px-3 py-1.5 rounded-xl text-xs font-bold">
          <Activity className="w-4 h-4 text-emerald-600 animate-pulse" />
          <span>System Health: {health?.status || 'OPERATIONAL'}</span>
        </div>
      </div>

      {/* Metrics Row */}
      {stats && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-sandstone-300 p-5 rounded-2xl adventure-shadow">
            <span className="text-xs font-bold uppercase text-slate-500">Active Accounts</span>
            <div className="text-3xl font-extrabold font-display text-forest-900 mt-1">
              {stats.active_users}
            </div>
            <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
              Verified Travellers & Partners
            </span>
          </div>

          <div className="bg-white border border-sandstone-300 p-5 rounded-2xl adventure-shadow">
            <span className="text-xs font-bold uppercase text-slate-500">Planned Journeys</span>
            <div className="text-3xl font-extrabold font-display text-forest-900 mt-1">
              {stats.planned_journeys}
            </div>
            <span className="text-[11px] text-terracotta-600 font-semibold block mt-1">
              Multi-Route Optimizations
            </span>
          </div>

          <div className="bg-white border border-sandstone-300 p-5 rounded-2xl adventure-shadow">
            <span className="text-xs font-bold uppercase text-slate-500">Highway Facilities</span>
            <div className="text-3xl font-extrabold font-display text-forest-900 mt-1">
              {stats.verified_highway_businesses}
            </div>
            <span className="text-[11px] text-slate-600 font-semibold block mt-1">
              Mechanics, Dhabas & Fuel Pumps
            </span>
          </div>

          <div className="bg-white border border-sandstone-300 p-5 rounded-2xl adventure-shadow">
            <span className="text-xs font-bold uppercase text-slate-500">Community Rides</span>
            <div className="text-3xl font-extrabold font-display text-forest-900 mt-1">
              {stats.active_community_rides}
            </div>
            <span className="text-[11px] text-emerald-600 font-semibold block mt-1">
              Open Group Expeditions
            </span>
          </div>
        </div>
      )}

      {/* State Fuel Price Monitor Table */}
      {stats && stats.fuel_price_feed && (
        <div className="bg-white border border-sandstone-300 rounded-2xl overflow-hidden adventure-shadow">
          <div className="p-5 border-b border-sandstone-200 flex justify-between items-center">
            <div className="flex items-center space-x-2">
              <Fuel className="w-5 h-5 text-terracotta-500" />
              <h3 className="font-display font-bold text-xl text-forest-900 uppercase">
                Regional Fuel Price Aggregator Feed
              </h3>
            </div>
            <span className="text-xs text-slate-500 font-semibold">Live Simulated Transparency</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-ivory-50 text-forest-900 uppercase tracking-wider border-b border-sandstone-200">
                <tr>
                  <th className="px-5 py-3 font-extrabold">State</th>
                  <th className="px-5 py-3 font-extrabold">Petrol (₹/L)</th>
                  <th className="px-5 py-3 font-extrabold">Diesel (₹/L)</th>
                  <th className="px-5 py-3 font-extrabold">CNG (₹/kg)</th>
                  <th className="px-5 py-3 font-extrabold">EV Charging (₹/kWh)</th>
                  <th className="px-5 py-3 font-extrabold">Feed Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sandstone-200">
                {stats.fuel_price_feed.map((f: any) => (
                  <tr key={f.id} className="hover:bg-ivory-50/60">
                    <td className="px-5 py-3.5 font-bold text-forest-900">{f.state_name}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">₹{f.petrol_price}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">₹{f.diesel_price}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">₹{f.cng_price}</td>
                    <td className="px-5 py-3.5 font-semibold text-slate-800">₹{f.ev_kwh_price}</td>
                    <td className="px-5 py-3.5">
                      <span className="bg-emerald-50 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
                        {f.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Emergency Infrastructure Disclaimer & Safety Architecture */}
      <div className="bg-ivory-50 border border-sandstone-300 p-6 rounded-2xl space-y-3 text-xs adventure-shadow">
        <h4 className="font-display font-bold text-lg text-forest-900 uppercase flex items-center space-x-2">
          <ShieldCheck className="w-5 h-5 text-terracotta-500" />
          <span>Emergency Dispatch & Compliance Architecture</span>
        </h4>
        <p className="text-slate-700 leading-relaxed">
          Safar Guardian uses India's unified emergency number <strong>112</strong> as the national reference. Direct automated electronic dispatch to government emergency response services remains disabled until verified, legally authorized regional control room integrations are commissioned.
        </p>
        <p className="text-slate-700 leading-relaxed">
          The accident simulation sandbox generates safe test alerts exclusively to user-registered trusted emergency contacts and designated test recipients. Real emergency services are never contacted in test or demonstration mode.
        </p>
      </div>
    </div>
  );
};
