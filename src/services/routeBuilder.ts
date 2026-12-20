import {
  FULL_MONTH_NAMES,
  GUJARAT_PLACES,
  START_CITY_COORDS,
} from '../data/gujaratPlacesDB';
import type {
  DestinationLoop,
  GeneratedItinerary,
  GujaratPlace,
  ItineraryDay,
  ItineraryStop,
  RoutePreferences,
  SavedTripItem,
} from '../types/tourism';

export const PLACE_MAP: Record<string, GujaratPlace> = Object.fromEntries(
  GUJARAT_PLACES.map((p) => [p.id, p])
);

const EARTH_RADIUS_KM = 6371;
const ROAD_TORTUOSITY_FACTOR = 1.28;
const AVG_SPEED_KMH = 48;

export function haversineRoadKm(
  a: { lat: number; lng: number },
  b: { lat: number; lng: number }
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h =
    sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  const straightKm = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(Math.min(1, h)));
  if (straightKm < 0.8) return 0;
  return Math.max(2, Math.round(straightKm * ROAD_TORTUOSITY_FACTOR));
}

export function formatDriveDuration(km: number): string {
  if (km <= 0) return '0 KM · LOCAL';
  const totalMinutes = Math.round((km / AVG_SPEED_KMH) * 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = Math.round((totalMinutes % 60) / 5) * 5;
  if (hours === 0) return `${km} KM · ${Math.max(10, minutes)}M`;
  if (minutes === 0) return `${km} KM · ${hours}H`;
  if (minutes === 60) return `${km} KM · ${hours + 1}H`;
  return `${km} KM · ${hours}H ${minutes}M`;
}

export function formatCoords(lat: number, lng: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lngDir = lng >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${latDir}, ${Math.abs(lng).toFixed(2)}° ${lngDir}`;
}

export function getSeasonAssessment(
  month: number,
  destination: DestinationLoop,
  vibes: RoutePreferences['vibes']
): {
  status: 'Peak' | 'Shoulder' | 'Off-Season';
  note: string;
  warnings: string[];
  monsoonAlternativeNote?: string;
} {
  const clamped = Math.max(1, Math.min(12, Math.round(month)));
  const monthName = FULL_MONTH_NAMES[clamped - 1];
  const warnings: string[] = [];
  let monsoonAlternativeNote: string | undefined;

  const isMonsoonGirClosure = clamped >= 6 && clamped <= 10;
  const caresAboutWildlife =
    destination === 'Gir & Somnath' ||
    vibes.includes('Wildlife & Safaris') ||
    destination === 'Diu (Coastal Loop)';

  if (isMonsoonGirClosure && caresAboutWildlife) {
    warnings.push(
      `Gir core jungle safari closes Jun 16 – Oct 15 (${monthName}). Devaliya Safari Park remains open except Wednesdays.`
    );
    monsoonAlternativeNote =
      'Monsoon alternative: swap wildlife days for misty Saputara Hill Station (Dang), Gira Waterfalls, and Polo Forest ruins.';
  }

  if (clamped >= 4 && clamped <= 6 && destination === 'White Rann (Kutch)') {
    warnings.push(
      `Daytime temperatures across Kutch exceed 40°C in ${monthName}; Rann Utsav tent city operates November – February.`
    );
  }

  if (clamped >= 7 && clamped <= 9 && destination === 'White Rann (Kutch)') {
    warnings.push(
      `The Great Rann salt basin floods under monsoon tides in ${monthName}. Consider visiting Dholavira or South Gujarat hills instead.`
    );
    monsoonAlternativeNote =
      'Monsoon alternative: Narmada Valley, Zarwani Waterfall, Saputara, and Polo Forest peak July – September.';
  }

  if ([11, 12, 1, 2].includes(clamped)) {
    return {
      status: 'Peak',
      note: `${monthName} offers crisp mornings (12–26°C), calm Arabian seas, open Gir trails, and peak Rann Utsav visibility.`,
      warnings,
      monsoonAlternativeNote,
    };
  }

  if ([3, 10].includes(clamped)) {
    return {
      status: 'Shoulder',
      note: `${monthName} brings thinner crowds and warm afternoons—start heritage walks and safaris right at sunrise.`,
      warnings,
      monsoonAlternativeNote,
    };
  }

  return {
    status: 'Off-Season',
    note:
      clamped >= 7 && clamped <= 9
        ? `${monthName} is monsoon season: coastal seas turn rough, but Dang hills, Narmada cascades, and Polo Forest turn lush green.`
        : `${monthName} runs hot across Gujarat plains. Prioritize dawn drives, subterranean stepwells, and evening beaches.`,
    warnings,
    monsoonAlternativeNote,
  };
}

export function buildGoogleMapsDirectionsUrl(stops: { place: GujaratPlace }[]): string {
  if (stops.length === 0) return 'https://www.google.com/maps/search/Gujarat+India';
  if (stops.length === 1) {
    const p = stops[0].place;
    return `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lng}`;
  }
  const origin = `${stops[0].place.lat},${stops[0].place.lng}`;
  const destination = `${stops[stops.length - 1].place.lat},${stops[stops.length - 1].place.lng}`;
  const waypoints = stops
    .slice(1, -1)
    .map((s) => `${s.place.lat},${s.place.lng}`)
    .join('|');
  const params = new URLSearchParams({
    api: '1',
    origin,
    destination,
    travelmode: 'driving',
  });
  if (waypoints) {
    params.set('waypoints', waypoints);
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

const CORRIDOR_SEEDS: Record<DestinationLoop, string[]> = {
  'Diu (Coastal Loop)': [
    'velavadar',
    'gopnath-beach',
    'mahuva-coast',
    'ghoghla-beach',
    'diu-fort',
    'naida-caves',
    'gangeshwar-mahadev',
    'nagoa-beach',
    'mul-dwarka',
    'somnath-temple',
    'chorwad-beach',
    'madhavpur-beach',
    'porbandar',
    'jambuvan-caves',
    'navlakha-ghumli',
    'miyani-harsiddhi',
    'okha-madhi',
    'shivrajpur-beach',
    'dwarka',
    'sudarshan-setu',
    'bet-dwarka',
    'uparkot-fort',
    'sasan-gir',
    'palitana',
    'bhavnagar-heritage',
    'alang-coast',
  ],
  'White Rann (Kutch)': [
    'bhuj-heritage',
    'bhujodi-crafts',
    'nirona-village',
    'white-rann-dhordo',
    'kalo-dungar',
    'road-to-heaven',
    'dholavira',
    'kutch-flamingo-city',
    'mandvi-beach',
    'mata-no-madh',
    'lakhpat-fort',
    'little-rann-kutch',
  ],
  Dwarka: [
    'marine-national-park',
    'khijadiya-sanctuary',
    'okha-madhi',
    'dwarka',
    'shivrajpur-beach',
    'sudarshan-setu',
    'bet-dwarka',
    'miyani-harsiddhi',
    'navlakha-ghumli',
    'jambuvan-caves',
    'porbandar',
    'madhavpur-beach',
  ],
  'Gir & Somnath': [
    'uparkot-fort',
    'girnar-hill',
    'sasan-gir',
    'somnath-temple',
    'chorwad-beach',
    'mul-dwarka',
    'diu-fort',
    'naida-caves',
    'gangeshwar-mahadev',
    'nagoa-beach',
    'madhavpur-beach',
    'porbandar',
    'palitana',
  ],
  'Statue of Unity': [
    'vadodara-laxmi-vilas',
    'champaner-pavagadh',
    'statue-of-unity',
    'zarwani-waterfall',
    'gira-waterfalls',
    'saputara',
    'dandi-beach',
    'tithal-beach',
    'surat-old-port',
  ],
  'Surprise Me (Best for Month)': [
    'ahmedabad-walled-city',
    'adalaj-stepwell',
    'modhera-sun-temple',
    'rani-ki-vav',
    'polo-forest',
    'champaner-pavagadh',
    'statue-of-unity',
    'zarwani-waterfall',
    'saputara',
    'gira-waterfalls',
    'velavadar',
    'white-rann-dhordo',
    'dholavira',
    'diu-fort',
    'shivrajpur-beach',
  ],
};

function getArrivalWindow(idx: number, place: GujaratPlace): string {
  if (place.bestTimeOfDay === 'Sunrise') return '6:30 AM';
  if (place.bestTimeOfDay === 'Sunset') return '4:30 PM';
  if (place.bestTimeOfDay === 'Full Moon / Night') return '7:30 PM';
  if (idx === 0) return '8:30 AM';
  if (idx === 1) return '12:30 PM';
  return '4:15 PM';
}

export function buildDaysFromPlaceIds(
  dayGroups: { title: string; summary: string; dayTip: string; placeIds: string[] }[]
): { days: ItineraryDay[]; totalDistanceKm: number } {
  let prevPlace: GujaratPlace | null = null;
  let totalDistanceKm = 0;

  const days: ItineraryDay[] = dayGroups.map((group, dayIndex) => {
    const validPlaces = group.placeIds
      .map((id) => PLACE_MAP[id])
      .filter((p): p is GujaratPlace => Boolean(p));

    let dayDistanceKm = 0;
    const stops: ItineraryStop[] = validPlaces.map((place, idx) => {
      const legDistanceKm = prevPlace ? haversineRoadKm(prevPlace, place) : 0;
      dayDistanceKm += legDistanceKm;
      prevPlace = place;
      return {
        place,
        arrivalWindow: getArrivalWindow(idx, place),
        legDistanceKm,
        legDriveLabel: formatDriveDuration(legDistanceKm),
      };
    });

    totalDistanceKm += dayDistanceKm;

    return {
      dayNumber: dayIndex + 1,
      title: group.title,
      summary: group.summary,
      totalDistanceKm: dayDistanceKm,
      driveDurationLabel: formatDriveDuration(dayDistanceKm),
      stops,
      dayTip: group.dayTip,
      googleMapsUrl: buildGoogleMapsDirectionsUrl(stops),
    };
  });

  return { days, totalDistanceKm };
}

function orderGeographically(
  places: GujaratPlace[],
  startCoords: { lat: number; lng: number }
): GujaratPlace[] {
  const remaining = [...places];
  const ordered: GujaratPlace[] = [];
  let current = startCoords;

  while (remaining.length > 0) {
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < remaining.length; i++) {
      const d = haversineRoadKm(current, remaining[i]);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }
    const [next] = remaining.splice(bestIdx, 1);
    ordered.push(next);
    current = { lat: next.lat, lng: next.lng };
  }
  return ordered;
}

function scorePlace(place: GujaratPlace, prefs: RoutePreferences, seedOrder: string[]): number {
  let score = 0;
  const seedIdx = seedOrder.indexOf(place.id);
  if (seedIdx !== -1) score += 12;

  const matchingVibes = place.categories.filter((c) => prefs.vibes.includes(c)).length;
  score += matchingVibes * 5;

  if (prefs.includeHiddenGems && place.isHiddenGem) score += 6;
  if (!prefs.includeHiddenGems && !place.isHiddenGem) score += 3;

  if (place.bestMonths.includes(prefs.travelMonth)) score += 4;
  if (place.closedMonths?.includes(prefs.travelMonth)) score -= 20;

  return score;
}

function deriveDayTitle(stops: GujaratPlace[], dayIndex: number): string {
  if (stops.length === 0) return `Day ${dayIndex + 1} · Open Horizon`;
  if (stops.length === 1) return stops[0].name.split('(')[0].trim();
  const first = stops[0].name.split('(')[0].split('&')[0].trim();
  const last = stops[stops.length - 1].name.split('(')[0].split('&')[0].trim();
  if (first === last) return first;
  return `${first} → ${last}`;
}

export function generateCuratedItinerary(prefs: RoutePreferences): GeneratedItinerary {
  const startInfo = START_CITY_COORDS[prefs.startCity];
  const startPlace = PLACE_MAP[startInfo.placeId];
  const duration = Math.max(2, Math.min(10, Math.round(prefs.durationDays)));
  const isMonsoon = prefs.travelMonth >= 7 && prefs.travelMonth <= 9;

  // Dynamic monsoon override for "Surprise Me"
  let activeSeed = [...CORRIDOR_SEEDS[prefs.destination]];
  if (prefs.destination === 'Surprise Me (Best for Month)' && isMonsoon) {
    activeSeed = [
      'polo-forest',
      'champaner-pavagadh',
      'statue-of-unity',
      'zarwani-waterfall',
      'gira-waterfalls',
      'saputara',
      'dandi-beach',
      'mahuva-coast',
      'navlakha-ghumli',
    ];
  }

  const desiredStopsCount = Math.min(GUJARAT_PLACES.length, duration * 2 + (duration <= 4 ? 1 : 2));
  const pool = GUJARAT_PLACES.filter((p) => p.id !== startPlace?.id).map((place) => ({
    place,
    score: scorePlace(place, prefs, activeSeed),
  }));

  pool.sort((a, b) => b.score - a.score);

  // Pick top corridor-relevant stops while allowing strong hidden gems
  const chosen: GujaratPlace[] = [];
  if (startPlace) chosen.push(startPlace);

  for (const item of pool) {
    if (chosen.length >= desiredStopsCount) break;
    if (item.place.closedMonths?.includes(prefs.travelMonth) && prefs.destination === 'Surprise Me (Best for Month)') {
      continue;
    }
    chosen.push(item.place);
  }

  // Keep start city first, order the remainder geographically for smooth coastal/desert progression
  const restOrdered = orderGeographically(
    chosen.slice(1),
    { lat: startInfo.lat, lng: startInfo.lng }
  );
  const fullOrdered = startPlace ? [startPlace, ...restOrdered] : restOrdered;

  // Partition into `duration` days cleanly
  const dayBuckets: GujaratPlace[][] = Array.from({ length: duration }, () => []);
  const perDayBase = Math.floor(fullOrdered.length / duration);
  let extra = fullOrdered.length % duration;
  let cursor = 0;

  for (let d = 0; d < duration; d++) {
    const count = Math.max(1, perDayBase + (extra > 0 ? 1 : 0));
    if (extra > 0) extra--;
    dayBuckets[d] = fullOrdered.slice(cursor, cursor + count);
    cursor += count;
  }

  const dayGroups = dayBuckets.map((stops, idx) => {
    const uniqueRegions = Array.from(new Set(stops.map((s) => s.region))).join(' · ');
    const hiddenCount = stops.filter((s) => s.isHiddenGem).length;
    const summary =
      hiddenCount > 0
        ? `${uniqueRegions} — includes ${hiddenCount} offbeat ${hiddenCount === 1 ? 'detour' : 'detours'} selected for pacing and coastal light.`
        : `${uniqueRegions} — iconic heritage and landscape corridor timed for low-crowd hours.`;
    const leadTip = stops[stops.length - 1]?.insiderTip ?? stops[0]?.insiderTip ?? '';
    return {
      title: deriveDayTitle(stops, idx),
      summary,
      dayTip: leadTip,
      placeIds: stops.map((s) => s.id),
    };
  });

  const { days, totalDistanceKm } = buildDaysFromPlaceIds(dayGroups);
  const season = getSeasonAssessment(prefs.travelMonth, prefs.destination, prefs.vibes);

  const title =
    prefs.destination === 'Surprise Me (Best for Month)'
      ? `${FULL_MONTH_NAMES[prefs.travelMonth - 1]} ${isMonsoon ? 'Highlands & Ruins' : 'Heritage & Horizons'}`
      : `${prefs.startCity} → ${prefs.destination.replace(' (Coastal Loop)', '')}`;

  const vibeSummary =
    prefs.vibes.length > 0 ? prefs.vibes.slice(0, 2).join(' + ') : 'Balanced Explorer';

  return {
    id: `route-${prefs.startCity.toLowerCase()}-${duration}d-${prefs.travelMonth}`,
    title,
    tagline: `${duration}-day ${vibeSummary} corridor · ${totalDistanceKm} km estimated road distance`,
    seasonStatus: season.status,
    seasonNote: season.note,
    warnings: season.warnings,
    monsoonAlternativeNote: season.monsoonAlternativeNote,
    totalDistanceKm,
    days,
    source: 'curated',
    preferences: prefs,
  };
}

export function swapDayStops(
  itinerary: GeneratedItinerary,
  dayNumber: number
): GeneratedItinerary {
  const targetIdx = itinerary.days.findIndex((d) => d.dayNumber === dayNumber);
  if (targetIdx === -1) return itinerary;

  const currentDay = itinerary.days[targetIdx];
  const usedOtherIds = new Set(
    itinerary.days
      .filter((d) => d.dayNumber !== dayNumber)
      .flatMap((d) => d.stops.map((s) => s.place.id))
  );
  const currentIds = new Set(currentDay.stops.map((s) => s.place.id));

  const anchor =
    itinerary.days[Math.max(0, targetIdx - 1)]?.stops[0]?.place ??
    currentDay.stops[0]?.place ??
    START_CITY_COORDS[itinerary.preferences.startCity];

  const candidates = GUJARAT_PLACES.filter(
    (p) => !usedOtherIds.has(p.id) && !currentIds.has(p.id)
  )
    .map((place) => {
      const dist = haversineRoadKm(anchor, place);
      const vibeHits = place.categories.filter((c) =>
        itinerary.preferences.vibes.includes(c)
      ).length;
      const hiddenBonus = itinerary.preferences.includeHiddenGems && place.isHiddenGem ? 4 : 0;
      const seasonBonus = place.bestMonths.includes(itinerary.preferences.travelMonth) ? 2 : 0;
      const closedPenalty = place.closedMonths?.includes(itinerary.preferences.travelMonth) ? -15 : 0;
      return {
        place,
        score: vibeHits * 4 + hiddenBonus + seasonBonus + closedPenalty - dist / 140,
      };
    })
    .sort((a, b) => b.score - a.score);

  const count = Math.max(1, currentDay.stops.length);
  const replacementPlaces = candidates.slice(0, count).map((c) => c.place);
  if (replacementPlaces.length === 0) return itinerary;

  const updatedDayGroups = itinerary.days.map((d) => {
    if (d.dayNumber !== dayNumber) {
      return {
        title: d.title,
        summary: d.summary,
        dayTip: d.dayTip,
        placeIds: d.stops.map((s) => s.place.id),
      };
    }
    return {
      title: deriveDayTitle(replacementPlaces, targetIdx),
      summary: `Swapped detour focusing on ${Array.from(new Set(replacementPlaces.map((p) => p.region))).join(' · ')}.`,
      dayTip: replacementPlaces[0].insiderTip,
      placeIds: replacementPlaces.map((p) => p.id),
    };
  });

  const { days, totalDistanceKm } = buildDaysFromPlaceIds(updatedDayGroups);

  return {
    ...itinerary,
    days,
    totalDistanceKm,
    tagline: `${days.length}-day corridor · ${totalDistanceKm} km estimated road distance`,
  };
}

export function formatWhatsAppItinerary(
  itinerary: GeneratedItinerary | null,
  savedItems: SavedTripItem[]
): string {
  const lines: string[] = [];
  lines.push('GUJARAT ROAD TRIP PLAN');
  lines.push('-----------------------');

  if (itinerary) {
    lines.push(`${itinerary.title} (${itinerary.days.length} Days · ${itinerary.totalDistanceKm} km)`);
    lines.push(`Season: ${itinerary.seasonStatus} — ${FULL_MONTH_NAMES[itinerary.preferences.travelMonth - 1]}`);
    if (itinerary.warnings.length > 0) {
      lines.push(`Note: ${itinerary.warnings[0]}`);
    }
    lines.push('');
    for (const day of itinerary.days) {
      lines.push(`Day ${day.dayNumber}: ${day.title} (${day.driveDurationLabel})`);
      for (const stop of day.stops) {
        lines.push(`  • ${stop.arrivalWindow} — ${stop.place.name}`);
      }
      lines.push(`  Map: ${day.googleMapsUrl}`);
      lines.push('');
    }
  }

  const permits = savedItems.filter((i) => i.kind === 'permit');
  const places = savedItems.filter((i) => i.kind === 'place');
  const experiences = savedItems.filter((i) => i.kind === 'experience');

  if (places.length > 0) {
    lines.push('SAVED STOPS');
    places.forEach((p) => lines.push(`  • ${p.title}${p.coords ? ` (${p.coords})` : ''}`));
    lines.push('');
  }

  if (permits.length > 0) {
    lines.push('PERMIT CHECKLIST');
    permits.forEach((p) => lines.push(`  [${p.checked ? 'x' : ' '}] ${p.title} — ${p.subtitle}`));
    lines.push('');
  }

  if (experiences.length > 0) {
    lines.push('EXPERIENCES');
    experiences.forEach((e) => lines.push(`  • ${e.title} — ${e.subtitle}`));
    lines.push('');
  }

  lines.push('Planned with Gujarat Tourism Editorial Guide');
  return lines.join('\n').trim();
}
