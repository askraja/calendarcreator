import { LocationPreset } from '../types/panchangam';

export const LOCATION_PRESETS: LocationPreset[] = [
  // Default: Seattle, USA
  {
    id: 'seattle',
    name: 'Seattle',
    stateCountry: 'WA, USA (Default)',
    latitude: 47.6062,
    longitude: -122.3321,
    timezone: 'America/Los_Angeles',
    elevationMeters: 50,
  },
  // Major Indian Spiritual & Tech Centers
  {
    id: 'chennai',
    name: 'Chennai',
    stateCountry: 'Tamil Nadu, India',
    latitude: 13.0827,
    longitude: 80.2707,
    timezone: 'Asia/Kolkata',
    elevationMeters: 6,
  },
  {
    id: 'srirangam',
    name: 'Srirangam',
    stateCountry: 'Tamil Nadu, India',
    latitude: 10.8623,
    longitude: 78.6946,
    timezone: 'Asia/Kolkata',
    elevationMeters: 85,
  },
  {
    id: 'kanchipuram',
    name: 'Kanchipuram',
    stateCountry: 'Tamil Nadu, India',
    latitude: 12.8342,
    longitude: 79.7036,
    timezone: 'Asia/Kolkata',
    elevationMeters: 83,
  },
  {
    id: 'tirupati',
    name: 'Tirupati',
    stateCountry: 'Andhra Pradesh, India',
    latitude: 13.6288,
    longitude: 79.4192,
    timezone: 'Asia/Kolkata',
    elevationMeters: 161,
  },
  {
    id: 'bengaluru',
    name: 'Bengaluru',
    stateCountry: 'Karnataka, India',
    latitude: 12.9716,
    longitude: 77.5946,
    timezone: 'Asia/Kolkata',
    elevationMeters: 920,
  },
  {
    id: 'new_delhi',
    name: 'New Delhi',
    stateCountry: 'Delhi, India',
    latitude: 28.6139,
    longitude: 77.2090,
    timezone: 'Asia/Kolkata',
    elevationMeters: 216,
  },
  {
    id: 'mumbai',
    name: 'Mumbai',
    stateCountry: 'Maharashtra, India',
    latitude: 19.0760,
    longitude: 72.8777,
    timezone: 'Asia/Kolkata',
    elevationMeters: 14,
  },
  {
    id: 'hyderabad',
    name: 'Hyderabad',
    stateCountry: 'Telangana, India',
    latitude: 17.3850,
    longitude: 78.4867,
    timezone: 'Asia/Kolkata',
    elevationMeters: 542,
  },
  {
    id: 'kolkata',
    name: 'Kolkata',
    stateCountry: 'West Bengal, India',
    latitude: 22.5726,
    longitude: 88.3639,
    timezone: 'Asia/Kolkata',
    elevationMeters: 9,
  },
  // Major US Cities
  {
    id: 'sf_bay',
    name: 'San Francisco / Bay Area',
    stateCountry: 'CA, USA',
    latitude: 37.7749,
    longitude: -122.4194,
    timezone: 'America/Los_Angeles',
    elevationMeters: 16,
  },
  {
    id: 'los_angeles',
    name: 'Los Angeles',
    stateCountry: 'CA, USA',
    latitude: 34.0522,
    longitude: -118.2437,
    timezone: 'America/Los_Angeles',
    elevationMeters: 89,
  },
  {
    id: 'new_york',
    name: 'New York',
    stateCountry: 'NY, USA',
    latitude: 40.7128,
    longitude: -74.0060,
    timezone: 'America/New_York',
    elevationMeters: 10,
  },
  {
    id: 'dallas',
    name: 'Dallas',
    stateCountry: 'TX, USA',
    latitude: 32.7767,
    longitude: -96.7970,
    timezone: 'America/Chicago',
    elevationMeters: 131,
  },
  {
    id: 'chicago',
    name: 'Chicago',
    stateCountry: 'IL, USA',
    latitude: 41.8781,
    longitude: -87.6298,
    timezone: 'America/Chicago',
    elevationMeters: 181,
  },
  {
    id: 'atlanta',
    name: 'Atlanta',
    stateCountry: 'GA, USA',
    latitude: 33.7490,
    longitude: -84.3880,
    timezone: 'America/New_York',
    elevationMeters: 320,
  },
  {
    id: 'washington_dc',
    name: 'Washington DC',
    stateCountry: 'DC, USA',
    latitude: 38.9072,
    longitude: -77.0369,
    timezone: 'America/New_York',
    elevationMeters: 22,
  },
  {
    id: 'boston',
    name: 'Boston',
    stateCountry: 'MA, USA',
    latitude: 42.3601,
    longitude: -71.0589,
    timezone: 'America/New_York',
    elevationMeters: 43,
  },
  // Global Cities
  {
    id: 'london',
    name: 'London',
    stateCountry: 'United Kingdom',
    latitude: 51.5074,
    longitude: -0.1278,
    timezone: 'Europe/London',
    elevationMeters: 11,
  },
  {
    id: 'singapore',
    name: 'Singapore',
    stateCountry: 'Singapore',
    latitude: 1.3521,
    longitude: 103.8198,
    timezone: 'Asia/Singapore',
    elevationMeters: 15,
  },
  {
    id: 'sydney',
    name: 'Sydney',
    stateCountry: 'Australia',
    latitude: -33.8688,
    longitude: 151.2093,
    timezone: 'Australia/Sydney',
    elevationMeters: 19,
  },
  {
    id: 'toronto',
    name: 'Toronto',
    stateCountry: 'Canada',
    latitude: 43.6532,
    longitude: -79.3832,
    timezone: 'America/Toronto',
    elevationMeters: 76,
  }
];

export const DEFAULT_LOCATION = LOCATION_PRESETS[0]; // Seattle

export const EXTRA_CITY_DIRECTORY: LocationPreset[] = [
  // India — Divya Desams & Major Cities
  { id: 'madurai', name: 'Madurai', stateCountry: 'Tamil Nadu, India', latitude: 9.9252, longitude: 78.1198, timezone: 'Asia/Kolkata', elevationMeters: 134 },
  { id: 'coimbatore', name: 'Coimbatore', stateCountry: 'Tamil Nadu, India', latitude: 11.0168, longitude: 76.9558, timezone: 'Asia/Kolkata', elevationMeters: 411 },
  { id: 'trichy', name: 'Tiruchirappalli', stateCountry: 'Tamil Nadu, India', latitude: 10.7905, longitude: 78.7047, timezone: 'Asia/Kolkata', elevationMeters: 88 },
  { id: 'kumbakonam', name: 'Kumbakonam', stateCountry: 'Tamil Nadu, India', latitude: 10.9617, longitude: 79.3881, timezone: 'Asia/Kolkata', elevationMeters: 26 },
  { id: 'thanjavur', name: 'Thanjavur', stateCountry: 'Tamil Nadu, India', latitude: 10.7870, longitude: 79.1378, timezone: 'Asia/Kolkata', elevationMeters: 59 },
  { id: 'thiruvallikeni', name: 'Triplicane (Chennai)', stateCountry: 'Tamil Nadu, India', latitude: 13.0587, longitude: 80.2756, timezone: 'Asia/Kolkata', elevationMeters: 8 },
  { id: 'ahobilam', name: 'Ahobilam', stateCountry: 'Andhra Pradesh, India', latitude: 15.1342, longitude: 78.7252, timezone: 'Asia/Kolkata', elevationMeters: 320 },
  { id: 'melkote', name: 'Melkote', stateCountry: 'Karnataka, India', latitude: 12.6606, longitude: 76.6475, timezone: 'Asia/Kolkata', elevationMeters: 930 },
  { id: 'mysuru', name: 'Mysuru', stateCountry: 'Karnataka, India', latitude: 12.2958, longitude: 76.6394, timezone: 'Asia/Kolkata', elevationMeters: 763 },
  { id: 'mangaluru', name: 'Mangaluru', stateCountry: 'Karnataka, India', latitude: 12.9141, longitude: 74.8560, timezone: 'Asia/Kolkata', elevationMeters: 22 },
  { id: 'udupi', name: 'Udupi', stateCountry: 'Karnataka, India', latitude: 13.3409, longitude: 74.7421, timezone: 'Asia/Kolkata', elevationMeters: 27 },
  { id: 'thiruvananthapuram', name: 'Thiruvananthapuram', stateCountry: 'Kerala, India', latitude: 8.5241, longitude: 76.9366, timezone: 'Asia/Kolkata', elevationMeters: 10 },
  { id: 'kochi', name: 'Kochi', stateCountry: 'Kerala, India', latitude: 9.9312, longitude: 76.2673, timezone: 'Asia/Kolkata', elevationMeters: 6 },
  { id: 'palakkad', name: 'Palakkad', stateCountry: 'Kerala, India', latitude: 10.7867, longitude: 76.6548, timezone: 'Asia/Kolkata', elevationMeters: 84 },
  { id: 'vijayawada', name: 'Vijayawada', stateCountry: 'Andhra Pradesh, India', latitude: 16.5062, longitude: 80.6480, timezone: 'Asia/Kolkata', elevationMeters: 23 },
  { id: 'visakhapatnam', name: 'Visakhapatnam', stateCountry: 'Andhra Pradesh, India', latitude: 17.6868, longitude: 83.2185, timezone: 'Asia/Kolkata', elevationMeters: 45 },
  { id: 'pune', name: 'Pune', stateCountry: 'Maharashtra, India', latitude: 18.5204, longitude: 73.8567, timezone: 'Asia/Kolkata', elevationMeters: 560 },
  { id: 'ahmedabad', name: 'Ahmedabad', stateCountry: 'Gujarat, India', latitude: 23.0225, longitude: 72.5714, timezone: 'Asia/Kolkata', elevationMeters: 53 },
  { id: 'jaipur', name: 'Jaipur', stateCountry: 'Rajasthan, India', latitude: 26.9124, longitude: 75.7873, timezone: 'Asia/Kolkata', elevationMeters: 431 },
  { id: 'varanasi', name: 'Varanasi', stateCountry: 'Uttar Pradesh, India', latitude: 25.3176, longitude: 82.9739, timezone: 'Asia/Kolkata', elevationMeters: 81 },
  // US & Canada Cities
  { id: 'san_jose', name: 'San Jose', stateCountry: 'CA, USA', latitude: 37.3382, longitude: -121.8863, timezone: 'America/Los_Angeles', elevationMeters: 25 },
  { id: 'cupertino', name: 'Cupertino', stateCountry: 'CA, USA', latitude: 37.3230, longitude: -122.0322, timezone: 'America/Los_Angeles', elevationMeters: 72 },
  { id: 'fremont', name: 'Fremont', stateCountry: 'CA, USA', latitude: 37.5485, longitude: -121.9886, timezone: 'America/Los_Angeles', elevationMeters: 17 },
  { id: 'sunnyvale', name: 'Sunnyvale', stateCountry: 'CA, USA', latitude: 37.3688, longitude: -122.0363, timezone: 'America/Los_Angeles', elevationMeters: 39 },
  { id: 'san_diego', name: 'San Diego', stateCountry: 'CA, USA', latitude: 32.7157, longitude: -117.1611, timezone: 'America/Los_Angeles', elevationMeters: 19 },
  { id: 'bellevue', name: 'Bellevue', stateCountry: 'WA, USA', latitude: 47.6101, longitude: -122.2015, timezone: 'America/Los_Angeles', elevationMeters: 86 },
  { id: 'redmond', name: 'Redmond', stateCountry: 'WA, USA', latitude: 47.6740, longitude: -122.1215, timezone: 'America/Los_Angeles', elevationMeters: 13 },
  { id: 'portland', name: 'Portland', stateCountry: 'OR, USA', latitude: 45.5152, longitude: -122.6784, timezone: 'America/Los_Angeles', elevationMeters: 15 },
  { id: 'austin', name: 'Austin', stateCountry: 'TX, USA', latitude: 30.2672, longitude: -97.7431, timezone: 'America/Chicago', elevationMeters: 149 },
  { id: 'houston', name: 'Houston', stateCountry: 'TX, USA', latitude: 29.7604, longitude: -95.3698, timezone: 'America/Chicago', elevationMeters: 15 },
  { id: 'plano', name: 'Plano', stateCountry: 'TX, USA', latitude: 33.0198, longitude: -96.6989, timezone: 'America/Chicago', elevationMeters: 205 },
  { id: 'phoenix', name: 'Phoenix', stateCountry: 'AZ, USA', latitude: 33.4484, longitude: -112.0740, timezone: 'America/Phoenix', elevationMeters: 331 },
  { id: 'denver', name: 'Denver', stateCountry: 'CO, USA', latitude: 39.7392, longitude: -104.9903, timezone: 'America/Denver', elevationMeters: 1609 },
  { id: 'minneapolis', name: 'Minneapolis', stateCountry: 'MN, USA', latitude: 44.9778, longitude: -93.2650, timezone: 'America/Chicago', elevationMeters: 264 },
  { id: 'detroit', name: 'Detroit', stateCountry: 'MI, USA', latitude: 42.3314, longitude: -83.0458, timezone: 'America/Detroit', elevationMeters: 183 },
  { id: 'charlotte', name: 'Charlotte', stateCountry: 'NC, USA', latitude: 35.2271, longitude: -80.8431, timezone: 'America/New_York', elevationMeters: 229 },
  { id: 'raleigh', name: 'Raleigh', stateCountry: 'NC, USA', latitude: 35.7796, longitude: -78.6382, timezone: 'America/New_York', elevationMeters: 96 },
  { id: 'edison', name: 'Edison', stateCountry: 'NJ, USA', latitude: 40.5187, longitude: -74.4121, timezone: 'America/New_York', elevationMeters: 29 },
  { id: 'philadelphia', name: 'Philadelphia', stateCountry: 'PA, USA', latitude: 39.9526, longitude: -75.1652, timezone: 'America/New_York', elevationMeters: 12 },
  { id: 'pittsburgh', name: 'Pittsburgh', stateCountry: 'PA, USA', latitude: 40.4406, longitude: -79.9959, timezone: 'America/New_York', elevationMeters: 256 },
  { id: 'tampa', name: 'Tampa', stateCountry: 'FL, USA', latitude: 27.9506, longitude: -82.4572, timezone: 'America/New_York', elevationMeters: 15 },
  { id: 'orlando', name: 'Orlando', stateCountry: 'FL, USA', latitude: 28.5383, longitude: -81.3792, timezone: 'America/New_York', elevationMeters: 25 },
  { id: 'vancouver', name: 'Vancouver', stateCountry: 'BC, Canada', latitude: 49.2827, longitude: -123.1207, timezone: 'America/Vancouver', elevationMeters: 70 },
  { id: 'ottawa', name: 'Ottawa', stateCountry: 'ON, Canada', latitude: 45.4215, longitude: -75.6972, timezone: 'America/Toronto', elevationMeters: 70 },
  // International Cities
  { id: 'melbourne', name: 'Melbourne', stateCountry: 'Australia', latitude: -37.8136, longitude: 144.9631, timezone: 'Australia/Melbourne', elevationMeters: 31 },
  { id: 'brisbane', name: 'Brisbane', stateCountry: 'Australia', latitude: -27.4698, longitude: 153.0251, timezone: 'Australia/Brisbane', elevationMeters: 27 },
  { id: 'perth', name: 'Perth', stateCountry: 'Australia', latitude: -31.9505, longitude: 115.8605, timezone: 'Australia/Perth', elevationMeters: 32 },
  { id: 'auckland', name: 'Auckland', stateCountry: 'New Zealand', latitude: -36.8485, longitude: 174.7633, timezone: 'Pacific/Auckland', elevationMeters: 26 },
  { id: 'dubai', name: 'Dubai', stateCountry: 'UAE', latitude: 25.2048, longitude: 55.2708, timezone: 'Asia/Dubai', elevationMeters: 5 },
  { id: 'abu_dhabi', name: 'Abu Dhabi', stateCountry: 'UAE', latitude: 24.4539, longitude: 54.3773, timezone: 'Asia/Dubai', elevationMeters: 27 },
  { id: 'kuala_lumpur', name: 'Kuala Lumpur', stateCountry: 'Malaysia', latitude: 3.1390, longitude: 101.6869, timezone: 'Asia/Kuala_Lumpur', elevationMeters: 66 },
  { id: 'tokyo', name: 'Tokyo', stateCountry: 'Japan', latitude: 35.6762, longitude: 139.6503, timezone: 'Asia/Tokyo', elevationMeters: 40 },
  { id: 'paris', name: 'Paris', stateCountry: 'France', latitude: 48.8566, longitude: 2.3522, timezone: 'Europe/Paris', elevationMeters: 35 },
  { id: 'frankfurt', name: 'Frankfurt', stateCountry: 'Germany', latitude: 50.1109, longitude: 8.6821, timezone: 'Europe/Berlin', elevationMeters: 112 },
  { id: 'zurich', name: 'Zurich', stateCountry: 'Switzerland', latitude: 47.3769, longitude: 8.5417, timezone: 'Europe/Zurich', elevationMeters: 408 },
];

export const ALL_KNOWN_CITIES: LocationPreset[] = [...LOCATION_PRESETS, ...EXTRA_CITY_DIRECTORY];

export function searchOfflineCities(query: string, limit = 8): LocationPreset[] {
  const q = query.trim().toLowerCase();
  if (!q) return LOCATION_PRESETS.slice(0, limit);
  const exact: LocationPreset[] = [];
  const startsWith: LocationPreset[] = [];
  const contains: LocationPreset[] = [];
  for (const city of ALL_KNOWN_CITIES) {
    const nameLower = city.name.toLowerCase();
    const fullLower = `${city.name} ${city.stateCountry}`.toLowerCase();
    if (nameLower === q) exact.push(city);
    else if (nameLower.startsWith(q)) startsWith.push(city);
    else if (fullLower.includes(q)) contains.push(city);
  }
  return [...exact, ...startsWith, ...contains].slice(0, limit);
}

export async function resolveCityGeoLocation(cityQuery: string): Promise<LocationPreset[]> {
  const trimmed = cityQuery.trim();
  if (!trimmed) return [];

  // Check offline database first for exact / strong matches
  const offlineMatches = searchOfflineCities(trimmed, 6);
  const qLower = trimmed.toLowerCase();
  const hasExactOffline = offlineMatches.some((c) => c.name.toLowerCase() === qLower);
  if (hasExactOffline) {
    return offlineMatches;
  }

  // Attempt online geocoding (no API key needed, includes exact IANA timezone)
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(trimmed)}&count=6&language=en&format=json`;
    const res = await fetch(url, { signal: controller.signal });
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data?.results) && data.results.length > 0) {
        const remoteMatches: LocationPreset[] = data.results
          .filter((r: any) => typeof r.latitude === 'number' && typeof r.longitude === 'number')
          .map((r: any) => {
            const regionParts = [r.admin1, r.country].filter(Boolean);
            return {
              id: `geo_${r.id || `${r.latitude.toFixed(3)}_${r.longitude.toFixed(3)}`}`,
              name: String(r.name || trimmed),
              stateCountry: regionParts.join(', ') || 'Custom Location',
              latitude: Number(r.latitude),
              longitude: Number(r.longitude),
              timezone: String(r.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'),
              elevationMeters: typeof r.elevation === 'number' ? Number(r.elevation) : undefined,
            };
          });
        if (remoteMatches.length > 0) {
          // Deduplicate by name + rounded coords against offline matches
          const seen = new Set(remoteMatches.map((m) => `${m.name.toLowerCase()}_${m.latitude.toFixed(1)}`));
          const merged = [...remoteMatches];
          for (const off of offlineMatches) {
            const key = `${off.name.toLowerCase()}_${off.latitude.toFixed(1)}`;
            if (!seen.has(key)) merged.push(off);
          }
          return merged.slice(0, 8);
        }
      }
    }
  } catch {
    // Offline or blocked — cleanly fall back to offline directory matches
  }

  return offlineMatches;
}

export const DEFAULT_LOCATION_STORAGE_KEY = 'sri_vaishnava_panchangam_default_location';
export const DEFAULT_LOCATION_STICKY_KEY = 'sri_vaishnava_panchangam_default_location_sticky';

export function loadSavedDefaultLocation(): LocationPreset | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(DEFAULT_LOCATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (
      parsed &&
      typeof parsed.id === 'string' &&
      typeof parsed.name === 'string' &&
      typeof parsed.latitude === 'number' &&
      typeof parsed.longitude === 'number' &&
      typeof parsed.timezone === 'string'
    ) {
      return parsed as LocationPreset;
    }
  } catch {
    // Ignore storage parse/access errors
  }
  return null;
}

export function saveDefaultLocation(location: LocationPreset | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (!location) {
      window.localStorage.removeItem(DEFAULT_LOCATION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(DEFAULT_LOCATION_STORAGE_KEY, JSON.stringify(location));
    }
  } catch {
    // Ignore storage quota/access errors
  }
}

export function loadDefaultLocationSticky(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const flag = window.localStorage.getItem(DEFAULT_LOCATION_STICKY_KEY);
    if (flag === 'true') return true;
    if (flag === 'false') return false;
    return loadSavedDefaultLocation() !== null;
  } catch {
    return false;
  }
}

export function saveDefaultLocationSticky(sticky: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DEFAULT_LOCATION_STICKY_KEY, sticky ? 'true' : 'false');
  } catch {
    // Ignore storage quota/access errors
  }
}

export function isSameLocation(a: LocationPreset | null | undefined, b: LocationPreset | null | undefined): boolean {
  if (!a || !b) return false;
  return (
    a.id === b.id &&
    a.name === b.name &&
    Math.abs(a.latitude - b.latitude) < 0.0001 &&
    Math.abs(a.longitude - b.longitude) < 0.0001
  );
}

