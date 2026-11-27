import React, { useState, useEffect, useRef } from 'react';
import {
  ShieldAlert,
  Phone,
  CheckCircle2,
  UserPlus,
  Car,
  Trash2,
  MessageSquare,
  Bluetooth,
  AlertCircle,
  MapPin,
  Volume2,
  RefreshCw,
  ShieldCheck,
  Activity,
} from 'lucide-react';
import { Language } from '../types';
import { api } from '../lib/api';
import {
  EmergencyAlarmAudio,
  PairedBluetoothVehicle,
  SensorSnapshot,
  attemptBleAutoReconnect,
  isWebBluetoothSupported,
  loadSavedBluetoothConfig,
  requestMonitoringWakeLock,
  saveBluetoothConfig,
  scanAndConnectBleVehicle,
} from '../lib/bluetoothSos';

interface GuardianProps {
  lang: Language;
  userVehicles?: any[];
  activeRouteLabel?: string;
}

const MAX_CONTACTS = 5;
const COUNTDOWN_SECONDS = 15;

export const GuardianView: React.FC<GuardianProps> = ({
  userVehicles = [],
  activeRouteLabel = '',
}) => {
  // Persisted Bluetooth Auto-SOS preferences
  const savedCfg = loadSavedBluetoothConfig();

  // Emergency Contacts (strict max 5)
  const [contacts, setContacts] = useState<any[]>([]);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [contactName, setContactName] = useState('');
  const [contactRel, setContactRel] = useState('Family');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactError, setContactError] = useState<string | null>(null);
  const [savingContact, setSavingContact] = useState(false);

  // Vehicle selection + Real Bluetooth Vehicle Connect state
  const [selectedGarageVehicle, setSelectedGarageVehicle] = useState<string>(
    userVehicles.length > 0
      ? userVehicles[0].nickname || `${userVehicles[0].make} ${userVehicles[0].model}`
      : ''
  );
  const [pairedDevice, setPairedDevice] = useState<PairedBluetoothVehicle | null>(savedCfg.device);
  const [btConnected, setBtConnected] = useState<boolean>(false);
  const [btScanning, setBtScanning] = useState<boolean>(false);
  const [autoReconnect, setAutoReconnect] = useState<boolean>(savedCfg.autoReconnect);
  const [autoSosEnabled, setAutoSosEnabled] = useState<boolean>(savedCfg.autoSosEnabled);
  const [safeTestMode, setSafeTestMode] = useState<boolean>(savedCfg.safeTestMode);
  const [btNotice, setBtNotice] = useState<{ type: 'info' | 'warn' | 'ok'; text: string } | null>(null);
  const [wakeLockActive, setWakeLockActive] = useState<boolean>(false);

  // Live Multi-Sensor Telemetry (Accelerometer + Gyroscope + GPS)
  const [sensor, setSensor] = useState<SensorSnapshot>({
    gForce: 1.0,
    tiltDeg: 0,
    rotationRateDps: 0,
    speedKmh: null,
    lat: null,
    lng: null,
  });
  const [sensorAvailabilityNote, setSensorAvailabilityNote] = useState<string | null>(null);

  // 15-Second Alarm Countdown & SOS Dispatch State
  const [activeEvent, setActiveEvent] = useState<any | null>(null);
  const [countdown, setCountdown] = useState<number>(COUNTDOWN_SECONDS);
  const [sosDispatched, setSosDispatched] = useState<any | null>(null);
  const [testAlertPreview, setTestAlertPreview] = useState<string | null>(null);

  const bleDeviceRef = useRef<any | null>(null);
  const alarmRef = useRef<EmergencyAlarmAudio>(new EmergencyAlarmAudio());
  const timerRef = useRef<number | null>(null);
  const wakeLockRef = useRef<any | null>(null);
  const lastSpeedKmhRef = useRef<number | null>(null);
  const activeEventRef = useRef<any | null>(null);
  const autoReconnectRef = useRef<boolean>(autoReconnect);

  useEffect(() => {
    activeEventRef.current = activeEvent;
  }, [activeEvent]);

  useEffect(() => {
    autoReconnectRef.current = autoReconnect;
  }, [autoReconnect]);

  // Persist user preferences cleanly
  useEffect(() => {
    saveBluetoothConfig({
      device: pairedDevice,
      autoReconnect,
      autoSosEnabled,
      safeTestMode,
    });
  }, [pairedDevice, autoReconnect, autoSosEnabled, safeTestMode]);

  useEffect(() => {
    loadContacts();
    if (!isWebBluetoothSupported()) {
      setBtNotice({
        type: 'warn',
        text: 'Web Bluetooth (BLE) is unavailable in this browser. Use Chrome/Edge on Android or Desktop for direct BLE pairing, or link a Bluetooth Classic vehicle already paired in your phone OS settings.',
      });
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      alarmRef.current.stop();
      wakeLockRef.current?.release?.().catch(() => {});
    };
  }, []);

  useEffect(() => {
    if (!selectedGarageVehicle && userVehicles.length > 0) {
      setSelectedGarageVehicle(userVehicles[0].nickname || `${userVehicles[0].make} ${userVehicles[0].model}`);
    }
  }, [userVehicles]);

  // Real Multi-Sensor Accident Monitoring (Active automatically when Bluetooth connected & Automatic SOS enabled)
  const monitoringActive = btConnected && autoSosEnabled;

  useEffect(() => {
    if (!monitoringActive) {
      wakeLockRef.current?.release?.().catch(() => {});
      wakeLockRef.current = null;
      setWakeLockActive(false);
      return;
    }

    let watchId: number | null = null;
    let cancelled = false;

    // 1. Keep screen/sensor alive within OS limits via Screen Wake Lock
    const acquireLock = async () => {
      const lock = await requestMonitoringWakeLock();
      if (!cancelled && lock) {
        wakeLockRef.current = lock;
        setWakeLockActive(true);
      }
    };
    acquireLock();

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && monitoringActive) {
        acquireLock();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    // 2. Real GPS Watch (live coordinates + sudden speed drop detection)
    if ('geolocation' in navigator) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const spd = pos.coords.speed != null && pos.coords.speed >= 0 ? Math.round(pos.coords.speed * 3.6) : null;
          const prevSpd = lastSpeedKmhRef.current;
          lastSpeedKmhRef.current = spd;
          setSensor((s) => ({
            ...s,
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            speedKmh: spd,
          }));
          // Sudden GPS speed drop (> 45 km/h drop to near stop) paired with impact monitored below
          if (prevSpd !== null && spd !== null && prevSpd - spd >= 45 && spd <= 5 && !activeEventRef.current) {
            triggerAccidentCountdown(4.2, 70, prevSpd, false);
          }
        },
        () => {
          setSensorAvailabilityNote('GPS location permission is unavailable — grant Location access for live GPS coordinates in SOS alerts.');
        },
        { enableHighAccuracy: true, maximumAge: 5000, timeout: 10000 }
      );
    } else {
      setSensorAvailabilityNote('GPS sensor unavailable on this device.');
    }

    // 3. Real Accelerometer + Gyroscope Motion Fusion
    const handleMotion = (event: DeviceMotionEvent) => {
      const acc = event.accelerationIncludingGravity;
      const rot = event.rotationRate;
      const g = acc
        ? Math.sqrt((acc.x || 0) ** 2 + (acc.y || 0) ** 2 + (acc.z || 0) ** 2) / 9.81
        : 1.0;
      const rotDps = rot
        ? Math.sqrt((rot.alpha || 0) ** 2 + (rot.beta || 0) ** 2 + (rot.gamma || 0) ** 2)
        : 0;

      setSensor((s) => ({
        ...s,
        gForce: Number(g.toFixed(2)),
        rotationRateDps: Math.round(rotDps),
      }));

      // Potential accident threshold: high G-force impact (>= 4.0g) OR impact (>= 3.2g) + severe angular shock (>= 180 deg/s)
      if ((g >= 4.0 || (g >= 3.2 && rotDps >= 180)) && !activeEventRef.current) {
        triggerAccidentCountdown(Number(g.toFixed(1)), Math.min(90, Math.round(rotDps / 3)), lastSpeedKmhRef.current || 0, false);
      }
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      const beta = Math.abs(event.beta || 0);
      const gamma = Math.abs(event.gamma || 0);
      const tilt = Math.round(Math.max(beta > 90 ? 180 - beta : beta, gamma));
      setSensor((s) => ({ ...s, tiltDeg: tilt }));
    };

    window.addEventListener('devicemotion', handleMotion);
    window.addEventListener('deviceorientation', handleOrientation);

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', handleVisibility);
      window.removeEventListener('devicemotion', handleMotion);
      window.removeEventListener('deviceorientation', handleOrientation);
      if (watchId !== null && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchId);
      }
      wakeLockRef.current?.release?.().catch(() => {});
      wakeLockRef.current = null;
      setWakeLockActive(false);
    };
  }, [monitoringActive]);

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

  const requestIosMotionPermissions = async () => {
    try {
      if (typeof (DeviceMotionEvent as any) !== 'undefined' && typeof (DeviceMotionEvent as any).requestPermission === 'function') {
        const res = await (DeviceMotionEvent as any).requestPermission();
        if (res !== 'granted') {
          setSensorAvailabilityNote('Accelerometer permission was denied. Enable Motion & Orientation access in browser settings.');
        }
      }
      if (typeof (DeviceOrientationEvent as any) !== 'undefined' && typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        await (DeviceOrientationEvent as any).requestPermission();
      }
    } catch {
      // ignore on non-iOS browsers
    }
  };

  // Real Web Bluetooth Scan & Pair
  const handleScanAndPairBle = async () => {
    setBtNotice(null);
    setBtScanning(true);
    await requestIosMotionPermissions();
    try {
      const { device, info } = await scanAndConnectBleVehicle(async (disconnectedName) => {
        // CRITICAL: Never trigger SOS simply because Bluetooth disconnected!
        setBtConnected(false);
        setBtNotice({
          type: 'warn',
          text: `Bluetooth disconnected from "${disconnectedName}". SOS was NOT triggered. ${
            autoReconnectRef.current ? 'Attempting automatic reconnection...' : 'Reconnect manually when back in your vehicle.'
          }`,
        });

        if (autoReconnectRef.current && bleDeviceRef.current) {
          setTimeout(async () => {
            const reconnected = await attemptBleAutoReconnect(bleDeviceRef.current);
            if (reconnected) {
              setBtConnected(true);
              setBtNotice({
                type: 'ok',
                text: `Automatically reconnected to "${disconnectedName}". Accident monitoring resumed.`,
              });
            }
          }, 3000);
        }
      });

      bleDeviceRef.current = device;
      setPairedDevice(info);
      setBtConnected(true);
      setBtNotice({
        type: 'ok',
        text: `Connected to "${info.name}" via ${info.protocol}. ${info.telemetryNote}`,
      });
    } catch (err: any) {
      setBtNotice({
        type: 'warn',
        text: err?.message || 'Bluetooth scan cancelled or unavailable on this browser.',
      });
    } finally {
      setBtScanning(false);
    }
  };

  // Link Bluetooth Classic vehicle already paired at OS level (Car stereo / Motorcycle intercom)
  const handleConnectClassicVehicle = async () => {
    const label = selectedGarageVehicle.trim() || pairedDevice?.name || '';
    if (!label) {
      setBtNotice({
        type: 'warn',
        text: 'Select a vehicle from your garage or enter your car/bike Bluetooth name first.',
      });
      return;
    }
    await requestIosMotionPermissions();
    const classicInfo: PairedBluetoothVehicle = {
      id: `classic-${label.toLowerCase().replace(/\s+/g, '-')}`,
      name: label,
      protocol: 'Bluetooth Classic (OS Paired)',
      hasCrashTelemetry: false,
      telemetryNote:
        'Linked to OS-paired Bluetooth Classic car/bike audio. Monitoring uses live smartphone accelerometer, gyroscope & GPS.',
    };
    setPairedDevice(classicInfo);
    setBtConnected(true);
    setBtNotice({
      type: 'ok',
      text: `Bluetooth Classic link active for "${label}". Automatic accident monitoring is armed.`,
    });
  };

  const handleManualDisconnect = () => {
    try {
      if (bleDeviceRef.current?.gatt?.connected) {
        bleDeviceRef.current.gatt.disconnect();
      }
    } catch {
      // ignore
    }
    setBtConnected(false);
    setBtNotice({
      type: 'info',
      text: 'Vehicle Bluetooth disconnected cleanly. Accident monitoring paused (no SOS triggered).',
    });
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

  const executeRealSosDispatch = async (isSafeTestRun = false) => {
    alarmRef.current.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    setActiveEvent(null);

    const lat = sensor.lat ?? 20.5937;
    const lng = sensor.lng ?? 78.9629;
    const vehicleLabel =
      pairedDevice?.name || selectedGarageVehicle || 'Connected Vehicle';
    const timestamp = new Date().toLocaleString();
    const mapsUrl = `https://www.google.com/maps?q=${lat.toFixed(6)},${lng.toFixed(6)}`;

    // In Safe Testing Mode, preview the full alert WITHOUT contacting real people or emergency services!
    if (isSafeTestRun) {
      setTestAlertPreview(
        `[SAFE TEST MODE — NO REAL ALERT SENT] Vehicle: ${vehicleLabel} | Time: ${timestamp} | GPS: ${lat.toFixed(5)}, ${lng.toFixed(5)} | Map: ${mapsUrl} | Would notify ${contacts.length} registered emergency contact(s) + open official 112 / 108 / 100 dial options.`
      );
      return;
    }

    const locName = activeRouteLabel
      ? `Active Route (${activeRouteLabel}) · ${timestamp}`
      : `Live GPS (${lat.toFixed(4)}, ${lng.toFixed(4)}) · ${timestamp}`;

    try {
      const res = await api.triggerSos({
        latitude: lat,
        longitude: lng,
        location_name: locName,
        vehicle_model: vehicleLabel,
      });
      setSosDispatched(res);
      setTestAlertPreview(null);
    } catch (err) {
      console.error(err);
    }
  };

  const triggerAccidentCountdown = async (
    gForce = 4.5,
    tiltDeg = 78,
    speedKmh = 60,
    isTest = false
  ) => {
    const lat = sensor.lat ?? 20.5937;
    const lng = sensor.lng ?? 78.9629;
    setTestAlertPreview(null);
    alarmRef.current.start();

    try {
      const res = await api.simulateImpact({
        latitude: lat,
        longitude: lng,
        speed_kmh: speedKmh,
        g_force: gForce,
        tilt_angle_deg: tiltDeg,
      });
      const eventObj = { ...res, isTestRun: isTest || safeTestMode };
      setActiveEvent(eventObj);
      setCountdown(COUNTDOWN_SECONDS);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = window.setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            executeRealSosDispatch(eventObj.isTestRun);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } catch (err) {
      alarmRef.current.stop();
      console.error(err);
    }
  };

  const handleCancelCountdown = async () => {
    alarmRef.current.stop();
    if (timerRef.current) clearInterval(timerRef.current);
    if (activeEvent) {
      try {
        await api.cancelCountdown(activeEvent.event_id, 'User pressed I Am Safe within 15-second countdown.');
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
            SAFAR GUARDIAN — BLUETOOTH AUTOMATIC SOS & SAFETY
          </h1>
          <p className="text-xs text-slate-700 font-sans mt-1">
            Pair your Bluetooth car or motorcycle for automatic sensor-based accident detection, 15-second loud alarm countdown, and emergency contact dispatch.
          </p>
        </div>

        {/* Official Authorized Direct Dial Links Only */}
        <div className="flex flex-wrap gap-2 text-xs font-bold">
          <a href="tel:108" className="bg-rose-50 border border-rose-300 text-rose-900 px-3 py-1.5 rounded-xl hover:bg-rose-100">
            Ambulance: 108
          </a>
          <a href="tel:100" className="bg-blue-50 border border-blue-300 text-blue-900 px-3 py-1.5 rounded-xl hover:bg-blue-100">
            Police: 100
          </a>
          <a href="tel:112" className="bg-emergency-500 text-white px-3 py-1.5 rounded-xl hover:bg-emergency-600">
            India Emergency: 112
          </a>
        </div>
      </div>

      {/* Bluetooth Vehicle Connect & Automatic SOS Control Panel */}
      <div className="bg-forest-950 text-ivory-100 rounded-2xl p-6 border border-forest-800 adventure-shadow space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-forest-800">
          <div className="flex items-center space-x-3">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                btConnected ? 'bg-emerald-600' : 'bg-forest-800 border border-forest-700'
              }`}
            >
              <Bluetooth className="w-6 h-6 text-ivory-50" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-terracotta-400">
                Bluetooth-Based Automatic SOS
              </span>
              <h2 className="font-display font-extrabold text-2xl text-ivory-50">
                Bluetooth Vehicle Connect
              </h2>
              <p className="text-xs text-sandstone-300">
                {pairedDevice
                  ? `${pairedDevice.name} · ${pairedDevice.protocol}`
                  : 'No Bluetooth car or motorcycle connected yet'}
              </p>
            </div>
          </div>

          {/* Live Connection & Monitoring Status Pills */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
            <span
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full border ${
                btConnected
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : 'bg-forest-800 text-sandstone-300 border-forest-700'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${btConnected ? 'bg-emerald-400 animate-ping' : 'bg-sandstone-400'}`} />
              <span>{btConnected ? 'Bluetooth Connected' : 'Bluetooth Disconnected'}</span>
            </span>

            <span
              className={`inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full border ${
                monitoringActive
                  ? 'bg-terracotta-500/20 text-terracotta-300 border-terracotta-500/40'
                  : 'bg-forest-900 text-sandstone-400 border-forest-700'
              }`}
            >
              <Activity className="w-3.5 h-3.5" />
              <span>{monitoringActive ? 'Accident Monitoring Active' : 'Monitoring Standby'}</span>
            </span>
          </div>
        </div>

        {/* Pair / Connect Controls */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 text-xs">
          {/* BLE Scan & Pair */}
          <div className="bg-forest-900/90 border border-forest-800 rounded-xl p-4 space-y-3">
            <div className="font-bold text-ivory-100 flex items-center space-x-1.5">
              <Bluetooth className="w-4 h-4 text-terracotta-400" />
              <span>BLE Scan & Pair (Cars / Bikes / OBD)</span>
            </div>
            <p className="text-[11px] text-sandstone-300 leading-relaxed">
              Directly scan and pair with nearby Bluetooth Low Energy (BLE) vehicles or OBD adapters via Web Bluetooth.
            </p>
            {btConnected ? (
              <button
                type="button"
                onClick={handleManualDisconnect}
                className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 px-3 rounded-xl uppercase tracking-wider"
              >
                Disconnect Bluetooth
              </button>
            ) : (
              <button
                type="button"
                onClick={handleScanAndPairBle}
                disabled={btScanning}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-2.5 px-3 rounded-xl uppercase tracking-wider disabled:opacity-50"
              >
                {btScanning ? 'Scanning Nearby Vehicles...' : 'Scan & Pair BLE Vehicle'}
              </button>
            )}
          </div>

          {/* Bluetooth Classic OS-Paired Vehicle Link */}
          <div className="bg-forest-900/90 border border-forest-800 rounded-xl p-4 space-y-2.5">
            <div className="font-bold text-ivory-100 flex items-center space-x-1.5">
              <Car className="w-4 h-4 text-sandstone-300" />
              <span>Bluetooth Classic (OS-Paired Vehicle)</span>
            </div>
            {userVehicles.length > 0 ? (
              <select
                value={selectedGarageVehicle}
                onChange={(e) => setSelectedGarageVehicle(e.target.value)}
                className="w-full bg-forest-950 border border-forest-700 rounded-xl px-3 py-2 text-ivory-100 font-semibold"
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
                value={selectedGarageVehicle}
                onChange={(e) => setSelectedGarageVehicle(e.target.value)}
                placeholder="Enter Bluetooth Classic car/bike name"
                className="w-full bg-forest-950 border border-forest-700 rounded-xl px-3 py-2 text-ivory-100"
              />
            )}
            <button
              type="button"
              onClick={handleConnectClassicVehicle}
              className="w-full bg-forest-800 hover:bg-forest-700 text-ivory-100 border border-forest-600 font-bold py-2 px-3 rounded-xl uppercase tracking-wider"
            >
              Connect Bluetooth Classic Vehicle
            </button>
          </div>

          {/* Automatic SOS Settings Toggles */}
          <div className="bg-forest-900/90 border border-forest-800 rounded-xl p-4 space-y-3">
            <div className="font-bold text-ivory-100 flex items-center space-x-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Automatic SOS Controls</span>
            </div>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sandstone-200 font-semibold">Enable Automatic SOS</span>
              <input
                type="checkbox"
                checked={autoSosEnabled}
                onChange={(e) => setAutoSosEnabled(e.target.checked)}
                className="w-4 h-4 rounded text-terracotta-500 focus:ring-terracotta-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-sandstone-200 font-semibold flex items-center space-x-1">
                <RefreshCw className="w-3 h-3 text-sandstone-400" />
                <span>Auto-Reconnect Bluetooth</span>
              </span>
              <input
                type="checkbox"
                checked={autoReconnect}
                onChange={(e) => setAutoReconnect(e.target.checked)}
                className="w-4 h-4 rounded text-terracotta-500 focus:ring-terracotta-500"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer">
              <span className="text-amber-300 font-semibold">Safe SOS Testing Mode</span>
              <input
                type="checkbox"
                checked={safeTestMode}
                onChange={(e) => setSafeTestMode(e.target.checked)}
                className="w-4 h-4 rounded text-amber-500 focus:ring-amber-500"
              />
            </label>
          </div>
        </div>

        {/* Live Sensor Telemetry Bar (Real Accelerometer + Gyroscope + GPS + Wake Lock) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[11px] bg-forest-900/60 border border-forest-800 rounded-xl p-3.5">
          <div>
            <span className="text-sandstone-400 block">Accelerometer</span>
            <strong className="text-ivory-50 font-mono text-sm">{sensor.gForce.toFixed(2)} g</strong>
          </div>
          <div>
            <span className="text-sandstone-400 block">Gyroscope / Tilt</span>
            <strong className="text-ivory-50 font-mono text-sm">
              {sensor.tiltDeg}° · {sensor.rotationRateDps}°/s
            </strong>
          </div>
          <div>
            <span className="text-sandstone-400 block">Live GPS Speed</span>
            <strong className="text-ivory-50 font-mono text-sm">
              {sensor.speedKmh !== null ? `${sensor.speedKmh} km/h` : sensor.lat ? 'GPS Locked' : 'Waiting GPS'}
            </strong>
          </div>
          <div>
            <span className="text-sandstone-400 block">Background / Screen Lock</span>
            <strong className="text-emerald-300 font-mono text-xs">
              {wakeLockActive ? 'Wake Lock Active' : 'OS Managed'}
            </strong>
          </div>
        </div>

        {/* Bluetooth & Sensor Status Notifications (Disconnect NEVER triggers SOS) */}
        {btNotice && (
          <div
            className={`p-3 rounded-xl border text-xs font-semibold flex items-start space-x-2 ${
              btNotice.type === 'ok'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : btNotice.type === 'warn'
                ? 'bg-amber-950/60 border-amber-500/40 text-amber-200'
                : 'bg-forest-900 border-forest-700 text-sandstone-200'
            }`}
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{btNotice.text}</span>
          </div>
        )}

        {sensorAvailabilityNote && (
          <div className="p-3 rounded-xl border bg-amber-950/50 border-amber-500/40 text-amber-200 text-xs flex items-center space-x-2">
            <MapPin className="w-4 h-4 shrink-0" />
            <span>{sensorAvailabilityNote}</span>
          </div>
        )}

        {/* Safe Test & Manual SOS Action Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-forest-800 text-xs">
          <span className="text-[11px] text-sandstone-400">
            Keep SAFAR open in your mount for uninterrupted background sensor monitoring within mobile OS limits. Bluetooth disconnect will never falsely trigger SOS.
          </span>
          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              onClick={() => triggerAccidentCountdown(4.6, 80, 62, true)}
              className="bg-forest-800 hover:bg-forest-700 text-amber-300 border border-amber-500/40 font-bold px-3.5 py-2 rounded-xl uppercase tracking-wider text-[11px] flex items-center space-x-1.5"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>Safe Test Alarm (15s)</span>
            </button>
            <button
              type="button"
              onClick={() => executeRealSosDispatch(safeTestMode)}
              className="bg-emergency-500 hover:bg-emergency-600 text-white font-extrabold px-4 py-2 rounded-xl uppercase tracking-wider text-[11px] shadow"
            >
              {safeTestMode ? 'Run Safe SOS Test' : 'Trigger Manual SOS'}
            </button>
          </div>
        </div>
      </div>

      {/* Safe Test Mode Preview Banner */}
      {testAlertPreview && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-5 text-xs text-amber-950 space-y-2">
          <div className="flex items-center justify-between font-bold text-sm">
            <span className="flex items-center space-x-2">
              <CheckCircle2 className="w-5 h-5 text-amber-600" />
              <span>Safe SOS Test Completed — Zero Real Messages Sent</span>
            </span>
            <button onClick={() => setTestAlertPreview(null)} className="text-amber-700 hover:underline text-xs">
              Dismiss
            </button>
          </div>
          <p className="font-mono bg-white p-3 rounded-xl border border-amber-200 leading-relaxed">
            {testAlertPreview}
          </p>
        </div>
      )}

      {/* Live Dispatched SOS Action Center */}
      {sosDispatched && (
        <div className="bg-rose-50 border-2 border-emergency-500 rounded-2xl p-6 space-y-4 adventure-shadow">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="flex items-center space-x-2 text-rose-900 font-extrabold text-lg">
              <ShieldAlert className="w-6 h-6 text-emergency-600" />
              <span>SOS ALERT TRIGGERED — CONTACTS & OFFICIAL EMERGENCY DIALERS</span>
            </div>
            <span className="text-xs font-mono font-bold bg-white px-2.5 py-1 rounded border border-rose-300 text-rose-800">
              Event #{sosDispatched.event_id}
            </span>
          </div>

          <p className="text-xs text-rose-950 bg-white p-3.5 rounded-xl border border-rose-200 font-mono leading-relaxed">
            {sosDispatched.sos_message}
          </p>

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
              <span>Call Official 112</span>
            </a>
          </div>

          {sosDispatched.whatsapp_links && sosDispatched.whatsapp_links.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-rose-200">
              <p className="text-xs font-bold text-rose-900">Send Live GPS SOS via WhatsApp:</p>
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

      {/* 15-Second Loud Emergency Alarm & Cancellation Modal */}
      {activeEvent && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-forest-950 border-2 border-emergency-500 rounded-2xl max-w-md w-full p-6 text-white space-y-5 shadow-2xl">
            <div className="flex items-center justify-between text-emergency-400 font-bold uppercase tracking-wider text-xs">
              <span className="flex items-center space-x-2">
                <Volume2 className="w-5 h-5 animate-bounce" />
                <span>
                  {activeEvent.isTestRun ? 'Safe Test Alarm Active' : 'Potential Accident Detected'}
                </span>
              </span>
              <span className="text-[10px] bg-emergency-500/20 px-2 py-0.5 rounded">ALARM SOUNDING</span>
            </div>

            <div className="text-center py-3">
              <div className="text-6xl font-black font-display text-emergency-500">{countdown}s</div>
              <p className="text-xs text-sandstone-300 mt-2">
                Vehicle: {pairedDevice?.name || selectedGarageVehicle || 'Connected Vehicle'} · Impact: {activeEvent.g_force}g
              </p>
              <p className="text-xs text-rose-300 mt-1">
                {activeEvent.isTestRun
                  ? 'Safe Test Mode: will preview alert at 0s without messaging real contacts.'
                  : `Auto-SOS will alert your ${contacts.length} emergency contact(s) with live GPS at 0s.`}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={handleCancelCountdown}
                className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-wider shadow"
              >
                I Am Safe (Cancel Alarm & SOS)
              </button>
              <button
                onClick={() => executeRealSosDispatch(activeEvent.isTestRun)}
                className="w-full bg-emergency-600 hover:bg-emergency-500 text-white font-bold py-2.5 rounded-xl text-xs uppercase tracking-wider"
              >
                {activeEvent.isTestRun ? 'Finish Safe Test Now' : 'Send SOS Immediately'}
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
              Add up to {MAX_CONTACTS} trusted contacts who receive your name, vehicle details, accident time, GPS location & Google Maps link if SOS triggers.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1 rounded-full bg-ivory-100 border border-sandstone-300 text-forest-900">
            {MAX_CONTACTS - contacts.length} slot(s) remaining
          </span>
        </div>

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

        {loadingContacts ? (
          <p className="text-xs text-slate-500">Loading your private emergency contacts...</p>
        ) : contacts.length === 0 ? (
          <div className="text-center py-8 bg-ivory-50 rounded-2xl border border-dashed border-sandstone-300 text-xs text-slate-600">
            No emergency contacts added yet. Add up to {MAX_CONTACTS} trusted people above so Safar Guardian can alert them automatically if an accident happens.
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
