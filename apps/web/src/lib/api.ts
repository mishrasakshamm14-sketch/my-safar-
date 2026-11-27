/**
 * Unified API base resolver:
 * - Uses VITE_API_URL when explicitly configured (e.g. separate frontend/backend domains).
 * - Automatically targets http://localhost:8000/api/v1 in local dev (ports 3000/5173).
 * - Automatically targets same-origin /api/v1 when deployed behind Nginx or unified server on the internet.
 */
export const API_BASE: string =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.port === '3000' || window.location.port === '5173') &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8000/api/v1'
    : '/api/v1');

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: () => void) {
  unauthorizedHandler = handler;
}

export async function fetchFromApi<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem('safar_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options?.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 && !endpoint.startsWith('/auth/login') && !endpoint.startsWith('/auth/register')) {
    localStorage.removeItem('safar_token');
    if (unauthorizedHandler) {
      unauthorizedHandler();
    }
  }

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`API error ${response.status}: ${errorBody}`);
  }

  return response.json();
}

export const api = {
  // Auth API
  login: (email: string, password: string) =>
    fetchFromApi<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
  register: (data: { email: string; password: string; full_name: string; home_city?: string }) =>
    fetchFromApi<any>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  forgotPassword: (email: string) =>
    fetchFromApi<any>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
  resetPassword: (data: { email: string; code: string; new_password: string }) =>
    fetchFromApi<any>('/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  changePassword: (data: { current_password: string; new_password: string }) =>
    fetchFromApi<any>('/auth/change-password', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getMe: () => fetchFromApi<any>('/auth/me'),
  updateProfile: (data: { full_name?: string; home_city?: string; home_state?: string; phone?: string; bio?: string }) =>
    fetchFromApi<any>('/auth/me', {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteAccount: (password: string) =>
    fetchFromApi<any>('/auth/me', {
      method: 'DELETE',
      body: JSON.stringify({ password }),
    }),

  // Vehicles & Garage
  getVehicleSpecs: (category?: string) =>
    fetchFromApi<any[]>(`/vehicles/specs${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  getGarage: () => fetchFromApi<any[]>('/vehicles/garage'),
  addVehicle: (data: any) =>
    fetchFromApi<any>('/vehicles/garage', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Journey Planning
  planJourney: (params: any) =>
    fetchFromApi<any>('/journeys/plan', {
      method: 'POST',
      body: JSON.stringify(params),
    }),
  naturalLanguagePlan: (query: string) =>
    fetchFromApi<any>('/journeys/natural-language-plan', {
      method: 'POST',
      body: JSON.stringify({ query }),
    }),
  saveJourney: (journeyData: any) =>
    fetchFromApi<any>('/journeys/save', {
      method: 'POST',
      body: JSON.stringify(journeyData),
    }),
  getSavedJourneys: () => fetchFromApi<any[]>('/journeys/saved'),

  // Facilities & Highway Corridor
  getCorridorFacilities: (category?: string) =>
    fetchFromApi<any[]>(`/facilities/corridor${category ? `?category=${encodeURIComponent(category)}` : ''}`),
  getRoutePlaces: (origin: string, destination: string, category = 'all') =>
    fetchFromApi<any>(
      `/facilities/route-places?origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&category=${encodeURIComponent(category)}`
    ),

  // Destinations & Explore
  getDestinations: (params?: { mood?: string; q?: string; budgetMax?: number }) => {
    const search = new URLSearchParams();
    if (params?.mood && params.mood !== 'all') search.append('mood', params.mood);
    if (params?.q && params.q.trim()) search.append('q', params.q.trim());
    if (params?.budgetMax && params.budgetMax < 30000) {
      search.append('budget_max', params.budgetMax.toString());
    }
    const qs = search.toString();
    return fetchFromApi<any[]>(`/destinations/${qs ? `?${qs}` : ''}`);
  },
  getSurpriseMe: (budget: number, city: string) =>
    fetchFromApi<any>(`/destinations/surprise-me?budget=${budget}&start_city=${encodeURIComponent(city)}`),
  getRoadReports: () => fetchFromApi<any[]>('/destinations/road-reports'),

  // Vehicle Doctor
  diagnoseSymptom: (query: string, vehicle_category = 'Motorcycle') =>
    fetchFromApi<any>('/doctor/diagnose', {
      method: 'POST',
      body: JSON.stringify({ query, vehicle_category }),
    }),
  getRepairGuides: () => fetchFromApi<any[]>('/doctor/guides'),
  analyzePhoto: (filename: string, vehicle_category = 'Motorcycle') =>
    fetchFromApi<any>('/doctor/analyze-photo', {
      method: 'POST',
      body: JSON.stringify({ filename, vehicle_category }),
    }),
  uploadBreakdownPhoto: async (file: File, vehicle_category = 'Motorcycle', problem_note = '') => {
    const token = localStorage.getItem('safar_token');
    const form = new FormData();
    form.append('file', file);
    form.append('vehicle_category', vehicle_category);
    form.append('problem_note', problem_note);
    const res = await fetch(`${API_BASE}/doctor/analyze-photo-upload`, {
      method: 'POST',
      headers: token ? { Authorization: `Bearer ${token}` } : {},
      body: form,
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Upload failed (${res.status}): ${text}`);
    }
    return res.json();
  },

  // Guardian Emergency SOS & Safety
  simulateImpact: (data: any) =>
    fetchFromApi<any>('/guardian/simulate-impact', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  cancelCountdown: (eventId: string, reason?: string) =>
    fetchFromApi<any>('/guardian/cancel-countdown', {
      method: 'POST',
      body: JSON.stringify({ event_id: eventId, reason }),
    }),
  triggerSos: (data: any) =>
    fetchFromApi<any>('/guardian/trigger-sos', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getEmergencyContacts: () => fetchFromApi<any[]>('/guardian/contacts'),
  addEmergencyContact: (data: { name: string; relationship: string; phone: string; email?: string }) =>
    fetchFromApi<any>('/guardian/contacts', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteEmergencyContact: (contactId: number) =>
    fetchFromApi<any>(`/guardian/contacts/${contactId}`, {
      method: 'DELETE',
    }),
  shareLiveLocation: (data: any) =>
    fetchFromApi<any>('/guardian/share-live-location', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  // Community Rides
  getRides: () => fetchFromApi<any[]>('/community/rides'),
  getRideDetails: (rideId: number) => fetchFromApi<any>(`/community/rides/${rideId}`),
  createRide: (data: any) =>
    fetchFromApi<any>('/community/rides', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  joinRide: (rideId: number) => fetchFromApi<any>(`/community/rides/${rideId}/join`, { method: 'POST' }),
  getRideMessages: (rideId: number) => fetchFromApi<any[]>(`/community/rides/${rideId}/messages`),
  sendRideMessage: (rideId: number, content: string) =>
    fetchFromApi<any>(`/community/rides/${rideId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),

  // Wallet
  getExpenses: () => fetchFromApi<any>('/wallet/'),
  addExpense: (data: any) =>
    fetchFromApi<any>('/wallet/', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  exportExpensesCsv: async () => {
    const token = localStorage.getItem('safar_token');
    const res = await fetch(`${API_BASE}/wallet/export-csv`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
    if (!res.ok) throw new Error('Unable to export CSV');
    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `safar-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },

  // Passport & Stories
  getPassport: () => fetchFromApi<any>('/passport/passport'),
  getJournals: () => fetchFromApi<any[]>('/passport/journals'),
  createJournal: (data: any) =>
    fetchFromApi<any>('/passport/journals', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getRoadStories: () => fetchFromApi<any[]>('/passport/stories'),

  // Admin
  getAdminStats: () => fetchFromApi<any>('/admin/stats'),
  getHealth: () => fetchFromApi<any>('/admin/health'),
};
