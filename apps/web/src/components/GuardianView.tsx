import React, { useState } from 'react';
import { 
  ShieldAlert, Phone, AlertTriangle, CheckCircle2, 
  MapPin, Clock, Share2, UserPlus, Radio, ShieldCheck 
} from 'lucide-react';
import { EmergencyEvent, Language } from '../types';
import { api } from '../lib/api';
import { i18n } from '../lib/i18n';

interface GuardianProps {
  lang: Language;
}

export const GuardianView: React.FC<GuardianProps> = ({ lang }) => {
  const t = i18n[lang];
  const [activeEvent, setActiveEvent] = useState<EmergencyEvent | null>(null);
  const [countdown, setCountdown] = useState(30);
  const [sosSuccess, setSosSuccess] = useState<any | null>(null);
  const [shareLink, setShareLink] = useState<any | null>(null);
  const [contacts, setContacts] = useState<any[]>([
    { name: 'Rohit Roy', relationship: 'Brother', phone: '+91 98230 11223', priority: 1 },
    { name: 'Ananya Sharma', relationship: 'Spouse', phone: '+91 98221 44556', priority: 2 }
  ]);

  // Safe Telemetry Accident Simulation
  const handleSimulateImpact = async () => {
    try {
      const res = await api.simulateImpact({
        latitude: 21.3650,
        longitude: 77.3820,
        speed_kmh: 68.0,
        g_force: 4.5,
        tilt_angle_deg: 82.0
      });
      setActiveEvent(res);
      setCountdown(30);
      
      // Start 30s countdown timer
      const interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(interval);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCancelCountdown = async () => {
    if (!activeEvent) return;
    try {
      await api.cancelCountdown(activeEvent.event_id, "I am safe. Phone slipped from mount.");
      setActiveEvent(null);
      alert("Safety Confirmed: Countdown aborted and emergency notifications cancelled.");
    } catch (err) {
      console.error(err);
    }
  };

  const handleTriggerSos = async () => {
    try {
      const res = await api.triggerSos({
        latitude: 21.3650,
        longitude: 77.3820,
        location_name: "Paratwada Ghat Milestone 12, SH-24",
        vehicle_model: "Royal Enfield Himalayan 450 (MH-27-BZ-4509)"
      });
      setSosSuccess(res);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateShareLink = async () => {
    try {
      const res = await api.shareLiveLocation({
        journey_title: "Amravati to Chikhaldara Sunday Ride",
        duration_hours: 6
      });
      setShareLink(res);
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
            SAFAR GUARDIAN — EMERGENCY SAFETY SYSTEM
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Manual SOS, simulated collision detection, trusted contact dispatch, and consent-based Ride Guardian live sharing.
          </p>
        </div>

        <div className="bg-rose-50 border border-emergency-500/40 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-900 flex items-center space-x-1.5">
          <Phone className="w-3.5 h-3.5 text-emergency-500" />
          <span>India Unified Emergency: 112</span>
        </div>
      </div>

      {/* Prominent Emergency SOS Action */}
      <div className="bg-gradient-to-r from-emergency-600 to-rose-700 text-white rounded-2xl p-6 sm:p-8 shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <span className="bg-white/20 text-white text-[11px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
            Critical Road Emergency
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-white">
            Trigger Immediate Roadside SOS
          </h2>
          <p className="text-xs text-rose-100 leading-relaxed">
            Generates distress alert with exact GPS coordinates (21.3650, 77.3820), vehicle specifications, and medical notes (Blood Group B+) to your trusted guardians.
          </p>
        </div>

        <button
          onClick={handleTriggerSos}
          className="bg-white hover:bg-ivory-100 text-emergency-600 font-extrabold px-8 py-4 rounded-2xl text-sm uppercase tracking-wider shadow-2xl transition-all transform hover:scale-105 active:scale-95 whitespace-nowrap"
        >
          🚨 SEND SOS ALERT NOW
        </button>
      </div>

      {/* SOS Dispatched Feedback */}
      {sosSuccess && (
        <div className="bg-emerald-50 border border-emerald-300 p-5 rounded-2xl space-y-2 animate-fadeIn text-xs text-emerald-900">
          <div className="flex items-center space-x-2 font-bold text-emerald-800 text-sm">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <span>Emergency SOS Generated Successfully [Simulation Mode]</span>
          </div>
          <p>Location: {sosSuccess.location_name} (Lat: {sosSuccess.latitude}, Lng: {sosSuccess.longitude})</p>
          <div className="font-semibold pt-1">
            Notifications dispatched:
            <ul className="list-disc pl-5 mt-1 font-normal">
              {sosSuccess.notifications.map((n: any, idx: number) => (
                <li key={idx}>{n.channel}: {n.recipient} — <strong>{n.status}</strong></li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Active Accident Countdown Modal Simulation (Scenario 7) */}
      {activeEvent && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-forest-950 border-2 border-emergency-500 rounded-2xl max-w-md w-full p-6 text-white space-y-5 animate-pulse shadow-2xl">
            <div className="flex items-center space-x-2 text-emergency-500 font-bold uppercase tracking-wider text-xs">
              <ShieldAlert className="w-5 h-5" />
              <span>Suspected Collision / Abnormal Impact Detected</span>
            </div>

            <div className="text-center py-4">
              <div className="text-6xl font-black font-display text-emergency-500">
                {countdown}s
              </div>
              <p className="text-xs text-sandstone-300 mt-2 font-sans">
                G-Force: {activeEvent.g_force}g • Deceleration: {activeEvent.speed_at_impact} km/h • Tilt: {activeEvent.tilt_angle_deg}°
              </p>
              <p className="text-xs text-rose-300 mt-1">
                Emergency escalation will trigger automatically if you do not cancel.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleCancelCountdown}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-wider shadow"
              >
                ✓ I AM SAFE (CANCEL COUNTDOWN)
              </button>
              <button
                onClick={handleTriggerSos}
                className="w-full bg-emergency-600 hover:bg-emergency-500 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider"
              >
                IMMEDIATE DISPATCH NOW
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Sensor Simulation & Trusted Contacts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Safe Sensor Simulation Sandbox */}
        <div className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-4">
          <div className="flex items-center space-x-2 text-forest-900">
            <Radio className="w-5 h-5 text-terracotta-500" />
            <h3 className="font-display font-bold text-xl uppercase">
              Safe Telemetry Collision Simulator
            </h3>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Test and verify the 30-second accident confirmation countdown and false-alarm cancellation mechanism safely without triggering real emergency services.
          </p>

          <button
            onClick={handleSimulateImpact}
            className="w-full bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all shadow"
          >
            Simulate 4.5g Deceleration Event
          </button>
        </div>

        {/* Ride Guardian - Live Journey Sharing */}
        <div className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-4">
          <div className="flex items-center space-x-2 text-forest-900">
            <Share2 className="w-5 h-5 text-terracotta-500" />
            <h3 className="font-display font-bold text-xl uppercase">
              Ride Guardian: Trusted Location Sharing
            </h3>
          </div>
          <p className="text-xs text-slate-700 leading-relaxed">
            Create a time-limited consent-based link for family and riding companions to track your live highway progress.
          </p>

          <button
            onClick={handleCreateShareLink}
            className="w-full bg-terracotta-500 hover:bg-terracotta-600 text-white font-bold py-3 px-4 rounded-xl text-xs uppercase tracking-wider transition-all shadow"
          >
            Generate Time-Limited Tracking Link
          </button>

          {shareLink && (
            <div className="p-3 bg-ivory-50 rounded-xl border border-sandstone-300 text-xs text-forest-900 space-y-1">
              <div className="font-bold">Share URL: <span className="font-mono text-terracotta-600">{shareLink.share_url}</span></div>
              <div className="text-[11px] text-slate-600">{shareLink.privacy_notice}</div>
            </div>
          )}
        </div>
      </div>

      {/* Trusted Emergency Contacts */}
      <div className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-4">
        <div className="flex justify-between items-center pb-2 border-b border-sandstone-200">
          <h3 className="font-display font-bold text-xl text-forest-900 uppercase">
            Registered Emergency Contacts
          </h3>
          <span className="text-xs text-slate-500 font-semibold">Priority Escalation Order</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {contacts.map((c, i) => (
            <div key={i} className="p-4 bg-ivory-50 rounded-xl border border-sandstone-200 flex justify-between items-center text-xs">
              <div>
                <span className="font-bold text-forest-900 block text-sm">{c.name}</span>
                <span className="text-slate-600">{c.relationship} • {c.phone}</span>
              </div>
              <span className="bg-terracotta-500/10 text-terracotta-600 font-bold px-2 py-0.5 rounded text-[10px]">
                Priority #{c.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
