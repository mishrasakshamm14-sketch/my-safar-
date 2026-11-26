export type VehicleCategory = 'Motorcycle' | 'Scooter' | 'Car' | 'SUV' | 'EV';
export type FuelType = 'Petrol' | 'Diesel' | 'Electric' | 'CNG';
export type SafetyTier = 'GREEN' | 'AMBER' | 'RED';
export type Language = 'en' | 'hi' | 'mr';

export interface VehicleSpec {
  id: number;
  make: string;
  model: string;
  variant?: string;
  category: VehicleCategory;
  fuel_type: FuelType;
  engine_capacity_cc?: number;
  transmission: string;
  claimed_mileage_kmpl: number;
  real_world_mileage_kmpl: number;
  fuel_tank_capacity_litres: number;
  tyre_type: string;
  cooling_system: string;
  image_url?: string;
}

export interface UserVehicle {
  id: number;
  nickname: string;
  make: string;
  model: string;
  registration_number: string;
  year: number;
  current_odometer_km: number;
  fuel_type: string;
  mileage_kmpl: number;
  claimed_mileage_kmpl: number;
  tank_capacity: number;
  insurance_expiry?: string;
  puc_expiry?: string;
  last_service_date?: string;
  photo_url?: string;
  notes?: string;
}

export interface RouteOption {
  id: string;
  name: string;
  tag: string;
  distance_km: number;
  duration_mins: number;
  duration_formatted: string;
  fuel_litres: number;
  fuel_cost: number;
  toll_cost: number;
  food_cost: number;
  total_estimated_cost: number;
  road_condition: string;
  fuel_stops_recommended: number;
  cost_comparison_explanation: string;
  geometry: [number, number][];
}

export interface JourneyPlan {
  origin: { name: string; lat: number; lng: number };
  destination: { name: string; lat: number; lng: number };
  distance_km: number;
  duration_mins: number;
  duration_formatted: string;
  vehicle: {
    model: string;
    type: string;
    fuel_type: string;
    mileage_kmpl: number;
    fuel_price_per_unit: number;
  };
  routes: RouteOption[];
  fuel_desert_alert?: {
    title: string;
    severity: string;
    segment: string;
    advice: string;
  };
  fatigue_plan: Array<{
    after_km: number;
    recommendation: string;
  }>;
  return_trip_estimate: {
    total_distance_km: number;
    total_fuel_cost: number;
    total_toll_cost: number;
    total_estimated_cost: number;
  };
  data_freshness: string;
}

export interface Facility {
  id: number;
  name: string;
  category: 'mechanic' | 'dhaba' | 'stay' | 'petrol_pump' | 'towing';
  sub_category?: string;
  latitude: number;
  longitude: number;
  address: string;
  city?: string;
  highway?: string;
  phone?: string;
  opening_hours: string;
  is_verified: boolean;
  is_family_friendly: boolean;
  has_clean_washrooms: boolean;
  has_motorcycle_parking: boolean;
  has_car_parking: boolean;
  is_pure_veg: boolean;
  price_indicator: string;
  avg_rating: number;
  review_count: number;
  photos: string[];
  services_offered: string[];
  detour_distance_km: number;
  data_source: string;
}

export interface Destination {
  id: number;
  name: string;
  tagline: string;
  description: string;
  category: string;
  terrain: string;
  latitude: number;
  longitude: number;
  nearest_city: string;
  distance_from_base_km: number;
  ideal_duration: string;
  best_season: string;
  travel_moods: string[];
  estimated_budget_inr: number;
  vehicle_suitability: string[];
  highlights: string[];
  road_condition: string;
  fuel_availability_note: string;
  photos: string[];
  is_hidden_gem: boolean;
  is_weekend_escape: boolean;
}

export interface RepairGuideStep {
  step: number;
  title: string;
  instruction: string;
  warning?: string;
  photo_ref?: string;
}

export interface RepairGuide {
  id: number;
  title: string;
  slug: string;
  vehicle_category: string;
  system_affected: string;
  safety_tier: SafetyTier;
  is_safe_to_inspect: boolean;
  required_tools: string[];
  required_materials: string[];
  estimated_time_mins: number;
  estimated_cost_inr: string;
  simple_explanation: string;
  standard_explanation: string;
  technical_explanation: string;
  guide_steps: RepairGuideStep[];
  verification_procedure: string;
  when_to_stop: string;
  when_to_call_mechanic: string;
  diagram_url?: string;
}

export interface EmergencyEvent {
  event_id: string;
  user_id: number;
  user_name: string;
  event_type: string;
  status: 'COUNTDOWN_ACTIVE' | 'CANCELLED_SAFE' | 'DISPATCHED_TEST_MODE';
  latitude: number;
  longitude: number;
  speed_at_impact?: number;
  g_force?: number;
  tilt_angle_deg?: number;
  countdown_seconds_remaining: number;
  notifications: Array<{
    channel: string;
    recipient: string;
    status: string;
    message_preview?: string;
  }>;
}

export interface CommunityRide {
  id: number;
  title: string;
  description: string;
  ride_type: string;
  start_city: string;
  destination_name: string;
  meeting_point: string;
  departure_time: string;
  expected_duration_hours: number;
  total_distance_km: number;
  vehicle_category: string;
  riding_pace: string;
  max_riders: number;
  current_riders_count: number;
  estimated_budget_per_rider: number;
  cover_photo?: string;
  status: string;
}

export interface ExpenseItem {
  id: number;
  category: string;
  amount: number;
  payment_mode: string;
  location_name: string;
  notes?: string;
  date_incurred: string;
  is_group_expense: boolean;
  split_details?: Array<{ user_name: string; amount: number; settled: boolean }>;
}
