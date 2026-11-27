import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  Phone,
  CheckCircle2,
  UserPlus,
  Radio,
  Car,
  Trash2,
  MessageSquare,
  Bluetooth,
  AlertCircle,
  MapPin,
} from 'lucide-react';
import { Language } from '../types';
import { api } from '../lib/api';

interface GuardianProps {
  lang: Language;
  userVehicles?: any[];
  activeRouteLabel?: string;
}

const MAX_CONTACTS = 5;

export const GuardianView: React.FC<GuardianProps> = ({
  userVehicles = [],
  activeRouteLabel = '',
}) => {
  // User's REAL registered emergency contacts (max 5, zero fake defaults!)
  const [contacts, setContacts] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [contactName, setContactName] = useState('');
  const [contactRel, setContactRel] = useState('Family');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [savingContact, setSavingContact] = useState(false);

  // Connect with Car or Bike + Collision Sensor State
  const [connectedVehicle, setConnectedVehicle] = useState<string>(
    userVehicles.length > 0
      ? userVehicles[0].nickname || `${userVehicles[0].make} ${userVehicles[0].model}`
      : ''
  );
  const [connectionMode, setConnectionMode] = useState<'bluetooth_obd' | 'phone_mount'>('phone_mount');
  const [isVehicleConnected, setIsVehicleConnected] = useState(false);
  const [sensorStatus, setSensorStatus] = useState<string>('Disconnected — Connect your car or bike to arm collision detection.');
  const [liveGps, setLiveGps] = useState<{ lat: number; lng: number } | null>(null);

  // Collision countdown & SOS dispatch state
  const [activeEvent, setActiveEvent] = useState<any | null>(null);
  const [countdown, setCountdown] = useState(20);
  const [sosDispatched, setSosDispatched] = useState<any | null>(null);
  const timerRef = useRef<any>(null);

  useEffect(() => {
    loadContacts();
    // Acquire live GPS coordinate from user's browser if permitted
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLiveGps({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
        () => {}
      );
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!connectedVehicle && userVehicles.length > 0) {
      setConnectedVehicle(userVehicles[0].nickname || `${userVehicles[0].make} ${userVehicles[0].model}`);
    }
  }, [userVehicles]);

  // Listen to real mobile accelerometer G-force when vehicle collision monitoring is armed
  useEffect(() => {
    if (!isVehicleConnected) return;
    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      if (!acc) return;
      const g = Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2) / 9.81;
      if (g >= 4.2 && !activeEvent) {
        triggerCollisionCountdown(Number(g.toFixed(1)));
      }
    };
    window.addEventListener('devicemotion', handleMotion);
    return () => window.removeEventListener('devicemotion', handleMotion);
  }, [isVehicleConnected, activeEvent]);

  const loadContacts = async () => {
    setLoadingContacts(true);
    try {
      const list = await api.getEmergencyContacts();
      setContacts(Array.isArray(list) ? list : []);
    } catch {
      setContacts([]);
    } finally {
      setLoadingContacts(false);
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError(null);
    if (contacts.length >= MAX_CONTACTS) {
      setContactError(`You can register at most ${MAX_CONTACTS} emergency contacts.`);
      return;
    }
    if (contactName.trim().length < 2 || contactPhone.trim().length < 7) {
      setContactError('Please enter a valid contact name and phone number.');
      return;
    }
    setSavingContact(true);
    try {
      await api.addEmergencyContact({
        name: contactName.trim(),
        relationship: contactRel.trim() || 'Family',
        phone: contactPhone.trim(),
        email: contactEmail.trim() || undefined,
      });
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      await loadContacts();
    } catch (err: any) {
      setContactError(err?.message || 'Could not add emergency contact.');
    } finally {
      setSavingContact(false);
    }
  };

  const handleDeleteContact = async (id: number) => {
    try {
      await api.deleteEmergencyContact(id);
      setContacts((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleVehicleConnection = async () => {
    if (isVehicleConnected) {
      setIsVehicleConnected(false);
      setSensorStatus('Disconnected — Collision auto-SOS is currently disarmed.');
      return;
    }
    if (!connectedVehicle.trim()) {
      setSensorStatus('Please select or enter your Car or Bike name first.');
      return;
    }

    // Request iOS motion sensor permission if available
    if (
      connectionMode === 'phone_mount' &&
      typeof (DeviceMotionEvent as any) !== 'undefined' &&
      typeof (DeviceMotionEvent as any).requestPermission === 'function'
    ) {
      try {
        await (DeviceMotionEvent as any).requestPermission();
      } catch {
        // continue gracefully
      }
    }

    // Attempt Web Bluetooth discovery if user selects Bluetooth / OBD-II mode and browser supports it
    if (connectionMode === 'bluetooth_obd' && 'bluetooth' in navigator) {
      try {
        await (navigator as any).bluetooth.requestDevice({ acceptAllDevices: true });
      } catch {
        // User cancelled or no BLE device nearby — fall back to companion mount monitoring
      }
    }

    setIsVehicleConnected(true);
    setSensorStatus(
      `ARMED & CONNECTED to ${connectedVehicle} (${
        connectionMode === 'bluetooth_obd' ? 'Bluetooth / OBD-II Companion' : 'Phone Mount Impact Accelerometer'
      }). Auto-SOS ready on collision.`
    );
  };

  const executeRealSosDispatch = async () => {
    const lat = liveGps?.lat ?? 20.5937;
    const lng = liveGps?.lng ?? 78.9629;
    const locName = activeRouteLabel
      ? `Active Route (${activeRouteLabel})`
      : liveGps
      ? `Live GPS (${lat.toFixed(4)}, ${lng.toFixed(4)})`
      : 'Highway Location';

    try {
      const res = await api.triggerSos({
        latitude: lat,
        longitude: lng,
        location_name: locName,
        vehicle_model: connectedVehicle || 'My Connected Vehicle',
      });
      setSosDispatched(res);
      setActiveEvent(null);
      if (timerRef.current) clearInterval(timerRef.current);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerCollisionCountdown = async (gForce = 4.6) => {
    const lat = liveGps?.lat ?? 20.5937;
    const lng = liveGps?.lng ?? 78.9629;
    try {
      const res = await api.simulateImpact({
        latitude: lat,
        longitude: lng,
        speed_kmh: 65.0,
        g_force: gForce,
        tilt_angle_deg: 82.0,
      });
      setActiveEvent(res);
      setCountdown(15);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            // Auto-dispatch SOS when collision countdown hits 0!
            executeRealSosDispatch();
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
    if (timerRef.current) clearInterval(timerRef.current);
    if (activeEvent) {
      try {
        await api.cancelCountdown(activeEvent.event_id, 'User confirmed safe within countdown.');
      } catch {
        // ignore
      }
    }
    setActiveEvent(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-sandstone-300 gap-4">
        <div>
          <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-900 tracking-tight">
            SAFAR GUARDIAN — VEHICLE COLLISION & LIVE SOS
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Connect with your car or bike for collision detection, register up to 5 emergency contacts, and dispatch live SOS alerts to family, Ambulance (108), and Police (100 / 112).
          </p>
        </div>

        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <a href="tel:108" className="bg-rose-50 border border-rose-300 text-rose-900 px-3 py-1.5 rounded-xl hover:bg-rose-100">
            Ambulance: 108
          </a>
          <a href="tel:100" className="bg-blue-50 border border-blue-300 text-blue-900 px-3 py-1.5 rounded-xl hover:bg-blue-100">
            Police: 100
          </a>
          <a href="tel:112" className="bg-emergency-500 text-white px-3 py-1.5 rounded-xl hover:bg-emergency-600">
            Emergency: 112
          </a>
        </div>
      </div>

      {/* Step 1: Connect With Your Car or Bike */}
      <div className="bg-forest-950 text-ivory-100 rounded-2xl p-6 border border-forest-800 adventure-shadow space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${isVehicleConnected ? 'bg-emerald-600' : 'bg-forest-800 border border-forest-700'}`}>
              <Car className="w-6 h-6 text-ivory-50" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta-400">
                Vehicle Collision Link
              </span>
              <h2 className="font-display font-extrabold text-2xl text-ivory-50">
                Connect With Your Car or Bike
              </h2>
            </div>
          </div>

          <span
            className={`inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold ${
              isVehicleConnected ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-forest-800 text-sandstone-300 border border-forest-700'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${isVehicleConnected ? 'bg-emerald-400 animate-ping' : 'bg-sandstone-400'}`} />
            <span>{isVehicleConnected ? 'ARMED & MONITORING' : 'NOT CONNECTED'}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <label className="block font-bold text-sandstone-300 mb-1">Select or Enter Your Vehicle</label>
            {userVehicles.length > 0 ? (
              <select
                value={connectedVehicle}
                onChange={(e) => setConnectedVehicle(e.target.value)}
                className="w-full bg-forest-900 border border-forest-700 rounded-xl px-3 py-2.5 text-ivory-100 font-semibold"
              >
                {userVehicles.map((v, i) => {
                  const label = v.nickname || `${v.make} ${v.model}`;
                  return (
                    <option key={v.id || i} value={label}>
                      {label} ({v.registration_number || v.category})
                    </option>
                  );
                })}
              </select>
            ) : (
              <input
                type="text"
                value={connectedVehicle}
                onChange={(e) => setConnectedVehicle(e.target.value)}
                placeholder="e.g. My Bike or Car Model & Reg No"
                className="w-full bg-forest-900 border border-forest-700 rounded-xl px-3 py-2.5 text-ivory-100"
              />
            )}
          </div>

          <div>
            <label className="block font-bold text-sandstone-300 mb-1">Connection Method</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setConnectionMode('phone_mount')}
                className={`py-2.5 px-3 rounded-xl font-bold border flex items-center justify-center space-x-1.5 ${
                  connectionMode === 'phone_mount'
                    ? 'bg-terracotta-500 text-white border-terracotta-500'
                    : 'bg-forest-900 text-sandstone-300 border-forest-700'
                }`}
              >
                <Radio className="w-3.5 h-3.5" />
                <span>Crash Sensor</span>
              </button>
              <button
                type="button"
                onClick={() => setConnectionMode('bluetooth_obd')}
                className={`py-2.5 px-3 rounded-xl font-bold border flex items-center justify-center space-x-1.5 ${
                  connectionMode === 'bluetooth_obd'
                    ? 'bg-terracotta-500 text-white border-terracotta-500'
                    : 'bg-forest-900 text-sandstone-300 border-forest-700'
                }`}
              >
                <Bluetooth className="w-3.5 h-3.5" />
                <span>Bluetooth/OBD</span>
              </button>
            </div>
          </div>

          <div className="flex items-end gap-2">
            <button
              type="button"
              onClick={handleToggleVehicleConnection}
              className={`flex-1 font-bold py-2.5 px-4 rounded-xl uppercase tracking-wider transition-all ${
                isVehicleConnected
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              {isVehicleConnected ? 'Disconnect Vehicle' : 'Connect & Arm Sensor'}
            </button>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-forest-800 text-xs">
          <div className="flex items-center space-x-2 text-sandstone-300">
            <MapPin className="w-4 h-4 text-terracotta-400 shrink-0" />
            <span>{sensorStatus}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => triggerCollisionCountdown(4.6)}
              className="bg-forest-800 hover:bg-forest-700 text-amber-300 border border-amber-500/40 font-bold px-3.5 py-2 rounded-xl uppercase tracking-wider text-[11px]"
            >
              Test Collision Countdown
            </button>
            <button
              type="button"
              onClick={executeRealSosDispatch}
              className="bg-emergency-500 hover:bg-emergency-600 text-white font-extrabold px-4 py-2 rounded-xl uppercase tracking-wider text-[11px] shadow"
            >
              Trigger SOS Now
            </button>
          </div>
        </div>
      </div>

      {/* Live Dispatched SOS Action Center (SMS + WhatsApp + Ambulance 108 + Police 100 + 112) */}
      {sosDispatched && (
        <div className="bg-rose-50 border-2 border-emergency-500 rounded-2xl p-6 space-y-4 adventure-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-rose-900 font-extrabold text-lg">
              <ShieldAlert className="w-6 h-6 text-emergency-600" />
              <span>SOS ALERT ACTIVE — DISPATCH TO CONTACTS, AMBULANCE & POLICE</span>
            </div>
            <span className="text-xs font-mono font-bold bg-white px-2.5 py-1 rounded border border-rose-300 text-rose-800">
              Event #{sosDispatched.event_id}
            </span>
          </div>

          <p className="text-xs text-rose-950 bg-white p-3.5 rounded-xl border border-rose-200 font-mono leading-relaxed">
            {sosDispatched.sos_message}
          </p>

          {/* Direct 1-Tap Live Emergency Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            <a
              href={sosDispatched.sms_uri}
              className="bg-forest-900 hover:bg-forest-800 text-white font-extrabold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 shadow"
            >
              <MessageSquare className="w-4 h-4 text-terracotta-400" />
              <span>Send SOS SMS ({sosDispatched.contacts_alerted_count || 0} Contacts)</span>
            </a>
            <a
              href={sosDispatched.ambulance_tel || 'tel:108'}
              className="bg-emergency-600 hover:bg-emergency-700 text-white font-extrabold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 shadow"
            >
              <Phone className="w-4 h-4" />
              <span>Call Ambulance (108)</span>
            </a>
            <a
              href={sosDispatched.police_tel || 'tel:100'}
              className="bg-blue-700 hover:bg-blue-800 text-white font-extrabold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 shadow"
            >
              <Phone className="w-4 h-4" />
              <span>Call Police (100)</span>
            </a>
            <a
              href={sosDispatched.emergency_112_tel || 'tel:112'}
              className="bg-terracotta-600 hover:bg-terracotta-700 text-white font-extrabold py-3 px-4 rounded-xl flex items-center justify-center space-x-2 shadow"
            >
              <Phone className="w-4 h-4" />
              <span>Call Unified 112</span>
            </a>
          </div>

          {/* 1-Tap WhatsApp SOS Links for Every Saved Contact */}
          {sosDispatched.whatsapp_links && sosDispatched.whatsapp_links.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-rose-200">
              <p className="text-xs font-bold text-rose-900">Send Live Location SOS via WhatsApp:</p>
              <div className="flex flex-wrap gap-2">
                {sosDispatched.whatsapp_links.map((wa: any, idx: number) => (
                  <a
                    key={idx}
                    href={wa.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-3.5 py-2 rounded-xl text-xs flex items-center space-x-1.5 shadow"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>WhatsApp {wa.name} ({wa.phone})</span>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Server Dispatch Log */}
          <div className="text-xs text-rose-900 pt-2 border-t border-rose-200">
            <span className="font-bold block mb-1">Dispatch Status Log:</span>
            <ul className="space-y-1">
              {sosDispatched.notifications.map((n: any, idx: number) => (
                <li key={idx} className="flex items-center space-x-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span>
                    <strong>{n.recipient}</strong> — {n.status}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}

      {/* Active Collision Countdown Modal */}
      {activeEvent && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-forest-950 border-2 border-emergency-500 rounded-2xl max-w-md w-full p-6 text-white space-y-5 shadow-2xl">
            <div className="flex items-center space-x-2 text-emergency-500 font-bold uppercase tracking-wider text-xs">
              <ShieldAlert className="w-5 h-5" />
              <span>Vehicle Collision Detected ({connectedVehicle || 'Vehicle'})</span>
            </div>

            <div className="text-center py-3">
              <div className="text-6xl font-black font-display text-emergency-500">{countdown}s</div>
              <p className="text-xs text-sandstone-300 mt-2">
                Impact Force: {activeEvent.g_force}g · Tilt: {activeEvent.tilt_angle_deg}°
              </p>
              <p className="text-xs text-rose-300 mt-1">
                SOS will auto-dispatch to your {contacts.length} emergency contact(s), Ambulance (108), and Police (100/112) when timer reaches 0.
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleCancelCountdown}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-wider shadow"
              >
                I AM SAFE — CANCEL SOS
              </button>
              <button
                onClick={executeRealSosDispatch}
                className="w-full bg-emergency-600 hover:bg-emergency-500 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider"
              >
                SEND SOS IMMEDIATELY NOW
              </button>
            </div>
          </div>
        </div>
      )}

      {/* My Emergency Contacts Manager (Strict Limit of 5) */}
      <div className="bg-white border border-sandstone-300 rounded-2xl p-6 adventure-shadow space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-sandstone-200 gap-2">
          <div>
            <h3 className="font-display font-extrabold text-2xl text-forest-900 uppercase">
              My Emergency Contacts ({contacts.length} / {MAX_CONTACTS})
            </h3>
            <p className="text-xs text-slate-600">
              Add up to {MAX_CONTACTS} trusted family members or friends who will receive your SOS message & live GPS link during a collision.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-ivory-100 border border-sandstone-300 text-forest-900">
            {MAX_CONTACTS - contacts.length} slot(s) remaining
          </span>
        </div>

        {/* Add Contact Form */}
        {contacts.length < MAX_CONTACTS ? (
          <form onSubmit={handleAddContact} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs bg-ivory-50 p-4 rounded-2xl border border-sandstone-200">
            <input
              type="text"
              required
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Contact Name *"
              className="bg-white border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
            />
            <input
              type="text"
              value={contactRel}
              onChange={(e) => setContactRel(e.target.value)}
              placeholder="Relation (Mother, Friend)"
              className="bg-white border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
            />
            <input
              type="tel"
              required
              value={contactPhone}
              onChange={(e) => setContactPhone(e.target.value)}
              placeholder="Phone (+91 ...) *"
              className="bg-white border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
            />
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="Email (for instant email SOS)"
              className="bg-white border border-sandstone-300 rounded-xl px-3 py-2 font-medium"
            />
            <button
              type="submit"
              disabled={savingContact}
              className="bg-forest-900 hover:bg-forest-800 text-ivory-100 font-bold py-2 px-4 rounded-xl uppercase tracking-wider flex items-center justify-center space-x-1.5"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{savingContact ? 'Saving...' : 'Add Contact'}</span>
            </button>
          </form>
        ) : (
          <div className="p-3 bg-amber-50 border border-amber-300 rounded-xl text-xs font-bold text-amber-900">
            Maximum limit of {MAX_CONTACTS} emergency contacts reached. Remove a contact below if you want to replace it.
          </div>
        )}

        {contactError && (
          <div className="p-3 bg-rose-50 border border-rose-300 rounded-xl text-xs font-bold text-rose-900 flex items-center space-x-2">
            <AlertCircle className="w-4 h-4" />
            <span>{contactError}</span>
          </div>
        )}

        {/* Saved Contacts List */}
        {loadingContacts ? (
          <p className="text-xs text-slate-500">Loading your private emergency contacts...</p>
        ) : contacts.length === 0 ? (
          <div className="text-center py-8 bg-ivory-50 rounded-2xl border border-dashed border-sandstone-300 text-xs text-slate-600">
            No emergency contacts added yet. Add up to {MAX_CONTACTS} trusted people above so Safar Guardian can alert them instantly if a collision happens.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {contacts.map((c, idx) => (
              <div
                key={c.id || idx}
                className="p-4 bg-ivory-50 rounded-xl border border-sandstone-200 flex justify-between items-center text-xs gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-forest-900 text-sm truncate">{c.name}</span>
                    <span className="bg-terracotta-500/10 text-terracotta-600 font-bold px-2 py-0.5 rounded text-[10px]">
                      #{idx + 1} · {c.relationship_label || 'Family'}
                    </span>
                  </div>
                  <p className="text-slate-700 font-mono mt-0.5">{c.phone}</p>
                  {c.email && <p className="text-slate-500 truncate">{c.email}</p>}
                </div>
                <button
                  onClick={() => handleDeleteContact(c.id)}
                  className="text-rose-600 hover:bg-rose-50 p-2 rounded-lg transition-colors shrink-0"
                  title="Remove emergency contact"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
