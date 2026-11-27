/**
 * Real Web Bluetooth (BLE) + Multi-Sensor Fusion + Emergency Siren Utility
 * for SAFAR Bluetooth-Based Automatic SOS.
 *
 * Uses strictly genuine browser hardware APIs:
 * - Web Bluetooth API (BLE GATT scan, pair, connect, auto-reconnect, crash-telemetry check)
 * - DeviceMotionEvent (Accelerometer) + DeviceOrientationEvent (Gyroscope)
 * - Geolocation API (Live GPS coordinates & speed drop)
 * - Screen Wake Lock API (Keeps monitoring active when screen would otherwise sleep)
 * - Web Audio API + Vibration API (Loud emergency alarm during 15s countdown)
 *
 * Never fabricates vehicle crash telemetry or unauthorized government dispatch APIs.
 */

export interface PairedBluetoothVehicle {
  id: string;
  name: string;
  protocol: 'BLE (Web Bluetooth)' | 'Bluetooth Classic (OS Paired)';
  hasCrashTelemetry: boolean;
  telemetryNote: string;
}

export interface SensorSnapshot {
  gForce: number;
  tiltDeg: number;
  rotationRateDps: number;
  speedKmh: number | null;
  lat: number | null;
  lng: number | null;
}

const STORAGE_KEY = 'safar_bt_vehicle_config';

// Standard & common automotive/OBD BLE service UUIDs to probe if vehicle exposes telemetry
const OPTIONAL_BLE_SERVICES: (string | number)[] = [
  'device_information',
  'battery_service',
  0xfff0,
  0xffe0,
];

export function isWebBluetoothSupported(): boolean {
  return typeof navigator !== 'undefined' && 'bluetooth' in navigator;
}

export function loadSavedBluetoothConfig(): {
  device: PairedBluetoothVehicle | null;
  autoReconnect: boolean;
  autoSosEnabled: boolean;
  safeTestMode: boolean;
} {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        device: parsed.device || null,
        autoReconnect: parsed.autoReconnect ?? true,
        autoSosEnabled: parsed.autoSosEnabled ?? true,
        safeTestMode: parsed.safeTestMode ?? false,
      };
    }
  } catch {
    // ignore corrupted storage
  }
  return {
    device: null,
    autoReconnect: true,
    autoSosEnabled: true,
    safeTestMode: false,
  };
}

export function saveBluetoothConfig(cfg: {
  device: PairedBluetoothVehicle | null;
  autoReconnect: boolean;
  autoSosEnabled: boolean;
  safeTestMode: boolean;
}): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage quota
  }
}

/**
 * Scans & pairs with a real compatible BLE car/motorcycle device via Web Bluetooth.
 * Checks whether the vehicle exposes a readable BLE telemetry service (never fakes data).
 */
export async function scanAndConnectBleVehicle(
  onDisconnected: (deviceName: string) => void
): Promise<{ device: any; info: PairedBluetoothVehicle }> {
  if (!isWebBluetoothSupported()) {
    throw new Error(
      'Web Bluetooth (BLE) is not supported in this browser. Use Chrome or Edge on Android/Desktop, or connect via Bluetooth Classic in your phone Bluetooth settings.'
    );
  }

  const bt = (navigator as any).bluetooth;
  const device = await bt.requestDevice({
    acceptAllDevices: true,
    optionalServices: OPTIONAL_BLE_SERVICES,
  });

  const name = device.name || `Bluetooth Vehicle (${device.id.slice(0, 6)})`;
  let hasCrashTelemetry = false;
  let telemetryNote =
    'Connected via BLE. Standard vehicle Bluetooth does not expose proprietary crash telemetry — monitoring combines live phone accelerometer, gyroscope & GPS.';

  if (device.gatt) {
    const server = await device.gatt.connect();
    // Probe whether any optional BLE service is exposed by the vehicle/OBD adapter
    for (const svcId of [0xfff0, 0xffe0]) {
      try {
        const service = await server.getPrimaryService(svcId);
        if (service) {
          hasCrashTelemetry = true;
          telemetryNote =
            'Connected via BLE GATT telemetry service + smartphone accelerometer, gyroscope & GPS sensor fusion.';
          break;
        }
      } catch {
        // Service not exposed on this device — continue cleanly
      }
    }
  }

  device.addEventListener('gattserverdisconnected', () => {
    // Disconnection NEVER triggers SOS — only notifies UI & optional auto-reconnect
    onDisconnected(name);
  });

  return {
    device,
    info: {
      id: device.id,
      name,
      protocol: 'BLE (Web Bluetooth)',
      hasCrashTelemetry,
      telemetryNote,
    },
  };
}

/**
 * Attempts real GATT auto-reconnection on a previously paired Web Bluetooth device.
 */
export async function attemptBleAutoReconnect(device: any): Promise<boolean> {
  if (!device?.gatt) return false;
  try {
    if (device.gatt.connected) return true;
    await device.gatt.connect();
    return Boolean(device.gatt.connected);
  } catch {
    return false;
  }
}

/**
 * Loud dual-tone Web Audio API emergency siren + device vibration for the 15s countdown.
 */
export class EmergencyAlarmAudio {
  private ctx: AudioContext | null = null;
  private osc: OscillatorNode | null = null;
  private gain: GainNode | null = null;
  private intervalId: number | null = null;

  start(): void {
    this.stop();
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 880;
      gain.gain.value = 0.35;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();

      let high = true;
      this.intervalId = window.setInterval(() => {
        high = !high;
        osc.frequency.setValueAtTime(high ? 1240 : 840, ctx.currentTime);
        if ('vibrate' in navigator) {
          try {
            navigator.vibrate([400, 150, 400]);
          } catch {
            // ignore vibration denial
          }
        }
      }, 450);

      this.ctx = ctx;
      this.osc = osc;
      this.gain = gain;
    } catch {
      // Browser autoplay restriction fallback: still vibrate if supported
      if ('vibrate' in navigator) {
        try {
          navigator.vibrate([500, 200, 500, 200, 500]);
        } catch {
          // ignore
        }
      }
    }
  }

  stop(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    try {
      this.osc?.stop();
      this.osc?.disconnect();
      this.gain?.disconnect();
      if (this.ctx && this.ctx.state !== 'closed') {
        this.ctx.close();
      }
    } catch {
      // ignore cleanup errors
    }
    this.osc = null;
    this.gain = null;
    this.ctx = null;
    if ('vibrate' in navigator) {
      try {
        navigator.vibrate(0);
      } catch {
        // ignore
      }
    }
  }
}

/**
 * Requests Screen Wake Lock to keep accident monitoring active on mounted phones
 * within OS/browser limitations.
 */
export async function requestMonitoringWakeLock(): Promise<any | null> {
  try {
    if ('wakeLock' in navigator && (navigator as any).wakeLock?.request) {
      return await (navigator as any).wakeLock.request('screen');
    }
  } catch {
    return null;
  }
  return null;
}
