import Dexie, { type Table } from 'dexie';

export interface OfflineJourney {
  id?: number;
  title: string;
  origin: string;
  destination: string;
  distance_km: number;
  geometry: [number, number][];
  route_details: any;
  saved_at: string;
}

export interface OfflineRepairGuide {
  id?: number;
  slug: string;
  title: string;
  safety_tier: string;
  guide_data: any;
}

export interface OfflineEmergencyRecord {
  id?: number;
  event_type: string;
  timestamp: string;
  lat: number;
  lng: number;
  status: string;
}

export class SafarOfflineDatabase extends Dexie {
  journeys!: Table<OfflineJourney>;
  repair_guides!: Table<OfflineRepairGuide>;
  emergency_events!: Table<OfflineEmergencyRecord>;

  constructor() {
    super('SafarOfflineDB');
    this.version(1).stores({
      journeys: '++id, title, origin, destination, saved_at',
      repair_guides: '++id, slug, title, safety_tier',
      emergency_events: '++id, event_type, timestamp'
    });
  }
}

export const offlineDb = new SafarOfflineDatabase();
