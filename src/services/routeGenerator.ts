import type { GeneratedItinerary, RoutePreferences } from '../types/tourism';
import {
  buildDaysFromPlaceIds,
  generateCuratedItinerary,
  getSeasonAssessment,
  PLACE_MAP,
} from './routeBuilder';

interface ApiRouteResponse {
  title?: string;
  tagline?: string;
  days?: {
    title: string;
    summary: string;
    dayTip: string;
    placeIds: string[];
  }[];
  source?: 'ai' | 'curated';
}

export async function generateRouteWithFallback(
  prefs: RoutePreferences,
  signal?: AbortSignal
): Promise<GeneratedItinerary> {
  // Always ready for zero-failure fallback
  const fallback = generateCuratedItinerary(prefs);

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 9000);
    const mergedSignal = signal;
    const onExternalAbort = () => controller.abort();
    if (mergedSignal) {
      mergedSignal.addEventListener('abort', onExternalAbort, { once: true });
    }

    const res = await fetch('/api/route', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(prefs),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);
    if (mergedSignal) {
      mergedSignal.removeEventListener('abort', onExternalAbort);
    }

    if (!res.ok) {
      return fallback;
    }

    const data = (await res.json()) as ApiRouteResponse;
    if (!data?.days || !Array.isArray(data.days) || data.days.length === 0) {
      return fallback;
    }

    // Strictly validate every returned ID against verified local coordinates
    const validatedGroups = data.days
      .map((d) => ({
        title: typeof d.title === 'string' && d.title.trim() ? d.title.trim() : 'Gujarat Day',
        summary:
          typeof d.summary === 'string' && d.summary.trim()
            ? d.summary.trim()
            : 'Curated Gujarat route segment.',
        dayTip: typeof d.dayTip === 'string' ? d.dayTip.trim() : '',
        placeIds: Array.isArray(d.placeIds)
          ? d.placeIds.filter((id) => typeof id === 'string' && Boolean(PLACE_MAP[id]))
          : [],
      }))
      .filter((g) => g.placeIds.length > 0);

    if (validatedGroups.length === 0) {
      return fallback;
    }

    const { days, totalDistanceKm } = buildDaysFromPlaceIds(validatedGroups);
    const season = getSeasonAssessment(prefs.travelMonth, prefs.destination, prefs.vibes);

    return {
      id: `ai-${prefs.startCity.toLowerCase()}-${days.length}d-${Date.now()}`,
      title: data.title?.trim() || fallback.title,
      tagline:
        data.tagline?.trim() ||
        `${days.length}-day tailored route · ${totalDistanceKm} km estimated road distance`,
      seasonStatus: season.status,
      seasonNote: season.note,
      warnings: season.warnings,
      monsoonAlternativeNote: season.monsoonAlternativeNote,
      totalDistanceKm,
      days,
      source: data.source === 'ai' ? 'ai' : 'curated',
      preferences: prefs,
    };
  } catch {
    return fallback;
  }
}
