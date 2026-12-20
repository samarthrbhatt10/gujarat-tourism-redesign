export type GeographicZone =
  | 'Kutch'
  | 'Saurashtra'
  | 'Central & Heritage'
  | 'South & Narmada';

export type MoodVibe =
  | 'Coastal & Beaches'
  | 'Untouched Ancient & Caves'
  | 'Wildlife & Safaris'
  | 'UNESCO & Heritage'
  | 'Sacred Temples'
  | 'Adventure & Road Trips'
  | 'Living Crafts & Food';

export type StartCity =
  | 'Ahmedabad'
  | 'Rajkot'
  | 'Surat'
  | 'Vadodara'
  | 'Bhuj'
  | 'Jamnagar';

export type DestinationLoop =
  | 'Diu (Coastal Loop)'
  | 'White Rann (Kutch)'
  | 'Dwarka'
  | 'Gir & Somnath'
  | 'Statue of Unity'
  | 'Surprise Me (Best for Month)';

export type BestTimeOfDay =
  | 'Sunrise'
  | 'Morning'
  | 'Midday'
  | 'Afternoon'
  | 'Sunset'
  | 'Full Moon / Night'
  | 'Anytime';

export interface GujaratPlace {
  id: string;
  name: string;
  district: string;
  region: GeographicZone;
  lat: number;
  lng: number;
  categories: MoodVibe[];
  isHiddenGem: boolean;
  bestTimeOfDay: BestTimeOfDay;
  bestMonths: number[]; // 1..12
  durationHours: number;
  driveNotes: string;
  insiderTip: string;
  closedMonths?: number[]; // e.g. Gir core closed Jul-Sep + partial Jun/Oct
  closureNote?: string;
  moodImage?: string;
  shortTag: string;
}

export interface PermitInfo {
  id: string;
  title: string;
  shortFee: string;
  subtitle: string;
  officialPortalUrl: string;
  officialPortalLabel: string;
  processingTime: string;
  timingsOrClosure: string;
  fees: { label: string; amount: string }[];
  requiredDocs: string[];
  steps: string[];
  proTip: string;
  relatedPlaceId?: string;
}

export interface MoodBucket {
  id: string;
  title: string;
  subtitle: string;
  vibe: MoodVibe;
  presetId: string;
  destination: DestinationLoop;
  startCity: StartCity;
  durationDays: number;
  image?: string;
  accentTone: string;
  placesCountLabel: string;
}

export interface ReelHighlight {
  id: string;
  handle: string;
  caption: string;
  placeId: string;
  placeName: string;
  region: GeographicZone;
  duration: string;
  coords: string;
  image: string;
  aspectFocus: string;
}

export interface RoutePreferences {
  startCity: StartCity;
  destination: DestinationLoop;
  durationDays: number;
  vibes: MoodVibe[];
  travelMonth: number; // 1..12
  includeHiddenGems: boolean;
  presetId?: string;
}

export interface ItineraryStop {
  place: GujaratPlace;
  arrivalWindow: string;
  customTip?: string;
  legDistanceKm: number;
  legDriveLabel: string;
}

export interface ItineraryDay {
  dayNumber: number;
  title: string;
  summary: string;
  totalDistanceKm: number;
  driveDurationLabel: string;
  stops: ItineraryStop[];
  dayTip: string;
  googleMapsUrl: string;
}

export interface GeneratedItinerary {
  id: string;
  title: string;
  tagline: string;
  seasonStatus: 'Peak' | 'Shoulder' | 'Off-Season';
  seasonNote: string;
  warnings: string[];
  monsoonAlternativeNote?: string;
  totalDistanceKm: number;
  days: ItineraryDay[];
  source: 'ai' | 'curated';
  preferences: RoutePreferences;
}

export type SavedItemKind = 'place' | 'permit' | 'experience';

export interface SavedTripItem {
  id: string;
  kind: SavedItemKind;
  title: string;
  subtitle: string;
  coords?: string;
  lat?: number;
  lng?: number;
  notes?: string;
  savedAt: number;
  checked?: boolean;
}
