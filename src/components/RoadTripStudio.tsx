import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Copy,
  ExternalLink,
  Heart,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import {
  ALL_DESTINATION_LOOPS,
  ALL_VIBES,
  FULL_MONTH_NAMES,
  MONTH_NAMES,
  ROUTE_PRESETS,
  START_CITY_COORDS,
} from '../data/gujaratPlacesDB';
import type {
  DestinationLoop,
  GeneratedItinerary,
  GujaratPlace,
  MoodVibe,
  RoutePreferences,
  StartCity,
} from '../types/tourism';
import {
  formatCoords,
  generateCuratedItinerary,
  swapDayStops,
} from '../services/routeBuilder';
import { generateRouteWithFallback } from '../services/routeGenerator';
import { GujaratMap } from './GujaratMap';
import { useTrip } from '../context/TripContext';

interface RoadTripStudioProps {
  externalPreset: { id: string; nonce: number } | null;
  externalFocusPlace: { placeId: string; nonce: number } | null;
}

const DEFAULT_PREFS: RoutePreferences = {
  startCity: 'Ahmedabad',
  destination: 'Diu (Coastal Loop)',
  durationDays: 7,
  vibes: ['Coastal & Beaches', 'Untouched Ancient & Caves'],
  travelMonth: 11,
  includeHiddenGems: true,
  presetId: 'ahm-diu-7d',
};

const START_CITIES = Object.keys(START_CITY_COORDS) as StartCity[];

export function RoadTripStudio({
  externalPreset,
  externalFocusPlace,
}: RoadTripStudioProps) {
  const { isSaved, toggleSavedItem, setActiveItinerary, copyWhatsAppPlan } = useTrip();

  const [prefs, setPrefs] = useState<RoutePreferences>(DEFAULT_PREFS);
  const [itinerary, setItinerary] = useState<GeneratedItinerary>(() =>
    generateCuratedItinerary(DEFAULT_PREFS)
  );
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeDayNumber, setActiveDayNumber] = useState<number | null>(1);
  const [activeStopId, setActiveStopId] = useState<string | null>(
    () => generateCuratedItinerary(DEFAULT_PREFS).days[0]?.stops[0]?.place.id ?? null
  );
  const [flyRequestKey, setFlyRequestKey] = useState(0);
  const stopCardRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const abortRef = useRef<AbortController | null>(null);

  // Sync generated itinerary with TripContext for WhatsApp export
  useEffect(() => {
    setActiveItinerary(itinerary);
  }, [itinerary, setActiveItinerary]);

  // Fast instant recalculation helper (runs local geographic builder immediately, optional AI upgrade on button click)
  const applyLocalRoute = (nextPrefs: RoutePreferences) => {
    setPrefs(nextPrefs);
    const local = generateCuratedItinerary(nextPrefs);
    setItinerary(local);
    setActiveDayNumber(local.days[0]?.dayNumber ?? null);
    setActiveStopId(local.days[0]?.stops[0]?.place.id ?? null);
  };

  // Run hybrid Gemini + instant fallback generation
  const runHybridGeneration = async (nextPrefs: RoutePreferences) => {
    if (abortRef.current) abortRef.current.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    // Immediately show responsive curated route so the map never stalls
    setPrefs(nextPrefs);
    const instant = generateCuratedItinerary(nextPrefs);
    setItinerary(instant);
    setActiveDayNumber(instant.days[0]?.dayNumber ?? null);
    setActiveStopId(instant.days[0]?.stops[0]?.place.id ?? null);

    setIsGenerating(true);
    try {
      const generated = await generateRouteWithFallback(nextPrefs, controller.signal);
      if (!controller.signal.aborted) {
        setItinerary(generated);
        setActiveDayNumber(generated.days[0]?.dayNumber ?? null);
        setActiveStopId(generated.days[0]?.stops[0]?.place.id ?? null);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsGenerating(false);
      }
    }
  };

  // Respond to Hero / Mood Grid preset selection
  useEffect(() => {
    if (!externalPreset) return;
    const match = ROUTE_PRESETS.find((p) => p.id === externalPreset.id);
    if (!match) return;
    applyLocalRoute({ ...match.preferences, presetId: match.id });
  }, [externalPreset]);

  // Respond to Reel / spotlight focus place clicks
  useEffect(() => {
    if (!externalFocusPlace) return;
    const { placeId } = externalFocusPlace;
    const foundDay = itinerary.days.find((d) =>
      d.stops.some((s) => s.place.id === placeId)
    );
    if (foundDay) {
      setActiveDayNumber(foundDay.dayNumber);
      setActiveStopId(placeId);
      setFlyRequestKey((k) => k + 1);
      window.setTimeout(() => {
        stopCardRefs.current[placeId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 200);
    } else {
      // Load the matching preset that includes this destination
      let targetPresetId = 'ahm-diu-7d';
      if (['white-rann-dhordo', 'dholavira', 'kalo-dungar'].includes(placeId)) {
        targetPresetId = 'rann-crafts-4d';
      } else if (placeId === 'rani-ki-vav') {
        targetPresetId = 'heritage-stepwells-4d';
      } else if (placeId === 'sasan-gir') {
        targetPresetId = 'gir-forts-5d';
      } else if (placeId === 'statue-of-unity') {
        targetPresetId = 'narmada-monsoon-4d';
      }
      const match = ROUTE_PRESETS.find((p) => p.id === targetPresetId);
      if (match) {
        const nextRoute = generateCuratedItinerary({
          ...match.preferences,
          presetId: match.id,
        });
        setPrefs({ ...match.preferences, presetId: match.id });
        setItinerary(nextRoute);
        const targetDay = nextRoute.days.find((d) =>
          d.stops.some((s) => s.place.id === placeId)
        );
        setActiveDayNumber(targetDay?.dayNumber ?? 1);
        setActiveStopId(placeId);
        setFlyRequestKey((k) => k + 1);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalFocusPlace]);

  const toggleVibe = (vibe: MoodVibe) => {
    const exists = prefs.vibes.includes(vibe);
    const nextVibes = exists
      ? prefs.vibes.filter((v) => v !== vibe)
      : [...prefs.vibes, vibe];
    applyLocalRoute({ ...prefs, vibes: nextVibes, presetId: undefined });
  };

  const handleSwapDay = (dayNumber: number) => {
    const updated = swapDayStops(itinerary, dayNumber);
    setItinerary(updated);
    const targetDay = updated.days.find((d) => d.dayNumber === dayNumber);
    if (targetDay?.stops[0]) {
      setActiveDayNumber(dayNumber);
      setActiveStopId(targetDay.stops[0].place.id);
      setFlyRequestKey((k) => k + 1);
    }
  };

  const handleSelectStopFromList = (place: GujaratPlace, dayNumber: number) => {
    setActiveDayNumber(dayNumber);
    setActiveStopId(place.id);
    setFlyRequestKey((k) => k + 1);
  };

  const handleSelectStopFromMap = (place: GujaratPlace, dayNumber: number) => {
    setActiveDayNumber(dayNumber);
    setActiveStopId(place.id);
    stopCardRefs.current[place.id]?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  };

  const handleMonsoonEscape = () => {
    const monsoonPreset = ROUTE_PRESETS.find((p) => p.id === 'narmada-monsoon-4d');
    if (monsoonPreset) {
      applyLocalRoute({
        ...monsoonPreset.preferences,
        travelMonth: prefs.travelMonth,
        presetId: monsoonPreset.id,
      });
    }
  };

  const seasonTone =
    itinerary.seasonStatus === 'Peak'
      ? 'text-[#1E6F78]'
      : itinerary.seasonStatus === 'Shoulder'
        ? 'text-[#9A6810]'
        : 'text-[#C84B31]';

  return (
    <section
      id="road-trips"
      aria-labelledby="studio-heading"
      className="scroll-mt-[104px] bg-[#FAF8F5] text-[#161B26] py-20 lg:py-24"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="font-mono text-[12px] tracking-[0.06em] text-[#161B26]/60 mb-2">
              Dynamic Road-Trip Studio
            </p>
            <h2
              id="studio-heading"
              className="font-display text-[clamp(2.25rem,4vw,3.4rem)] font-medium leading-[1.05] tracking-[-0.025em]"
            >
              Build your Gujarat drive in real geography
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={copyWhatsAppPlan}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold border border-black/15 text-[#161B26] hover:bg-[#F0EBE1] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
            >
              <Copy className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Copy WhatsApp Plan</span>
            </button>
          </div>
        </div>

        {/* 1-Click Preset Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-3 mb-5">
          <span className="text-[12px] font-medium text-[#161B26]/55 mr-1 whitespace-nowrap shrink-0">
            Quick routes:
          </span>
          {ROUTE_PRESETS.slice(0, 3).map((preset) => {
            const active = prefs.presetId === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() =>
                  applyLocalRoute({ ...preset.preferences, presetId: preset.id })
                }
                className={`px-3.5 py-2 text-[12.5px] font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[36px] ${
                  active
                    ? 'bg-[#161B26] text-[#FAF8F5] border-[#161B26]'
                    : 'bg-transparent text-[#161B26]/80 border-black/15 hover:border-black/40'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        {/* Preference Studio Control Bar */}
        <div className="bg-[#F0EBE1] rounded-sm p-5 sm:p-6 mb-8 space-y-5 border border-black/8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <label className="block">
              <span className="block text-[11px] font-semibold tracking-[0.04em] text-[#161B26]/65 mb-1.5">
                Start City
              </span>
              <select
                value={prefs.startCity}
                onChange={(e) =>
                  applyLocalRoute({
                    ...prefs,
                    startCity: e.target.value as StartCity,
                    presetId: undefined,
                  })
                }
                className="w-full h-11 px-3 bg-[#FAF8F5] border border-black/15 rounded-sm text-[14px] text-[#161B26] focus:outline-none focus:border-[#C84B31]"
              >
                {START_CITIES.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </label>

            <label className="block lg:col-span-2">
              <span className="block text-[11px] font-semibold tracking-[0.04em] text-[#161B26]/65 mb-1.5">
                Destination / Loop
              </span>
              <select
                value={prefs.destination}
                onChange={(e) =>
                  applyLocalRoute({
                    ...prefs,
                    destination: e.target.value as DestinationLoop,
                    presetId: undefined,
                  })
                }
                className="w-full h-11 px-3 bg-[#FAF8F5] border border-black/15 rounded-sm text-[14px] text-[#161B26] focus:outline-none focus:border-[#C84B31]"
              >
                {ALL_DESTINATION_LOOPS.map((dest) => (
                  <option key={dest} value={dest}>
                    {dest}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="flex items-center justify-between text-[11px] font-semibold tracking-[0.04em] text-[#161B26]/65 mb-1.5">
                <span>Duration</span>
                <span className="font-mono text-[#161B26] tabular-nums">
                  {prefs.durationDays} Days
                </span>
              </span>
              <div className="h-11 px-3 bg-[#FAF8F5] border border-black/15 rounded-sm flex items-center gap-3">
                <span className="font-mono text-[11px] text-[#161B26]/55 tabular-nums">2</span>
                <input
                  type="range"
                  min={2}
                  max={10}
                  step={1}
                  value={prefs.durationDays}
                  onChange={(e) =>
                    applyLocalRoute({
                      ...prefs,
                      durationDays: Number(e.target.value),
                      presetId: undefined,
                    })
                  }
                  aria-label="Trip duration in days"
                  className="w-full accent-[#C84B31] cursor-pointer"
                />
                <span className="font-mono text-[11px] text-[#161B26]/55 tabular-nums">10</span>
              </div>
            </label>

            <label className="block">
              <span className="flex items-center justify-between text-[11px] font-semibold tracking-[0.04em] text-[#161B26]/65 mb-1.5">
                <span>Travel Month</span>
                <span className={`font-mono ${seasonTone}`}>{itinerary.seasonStatus}</span>
              </span>
              <select
                value={prefs.travelMonth}
                onChange={(e) =>
                  applyLocalRoute({
                    ...prefs,
                    travelMonth: Number(e.target.value),
                    presetId: undefined,
                  })
                }
                className="w-full h-11 px-3 bg-[#FAF8F5] border border-black/15 rounded-sm text-[14px] text-[#161B26] focus:outline-none focus:border-[#C84B31]"
              >
                {MONTH_NAMES.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {FULL_MONTH_NAMES[idx]}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {/* Vibes Multi-Select + Hidden Gems + Generate CTA */}
          <div className="pt-4 border-t border-black/10 space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {ALL_VIBES.map((vibe) => {
                const selected = prefs.vibes.includes(vibe);
                return (
                  <button
                    key={vibe}
                    type="button"
                    onClick={() => toggleVibe(vibe)}
                    aria-pressed={selected}
                    className={`px-3 py-1.5 text-[12px] font-medium rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[34px] ${
                      selected
                        ? 'bg-[#1E6F78] text-white border-[#1E6F78]'
                        : 'bg-[#FAF8F5] text-[#161B26]/78 border-black/12 hover:border-black/35'
                    }`}
                  >
                    {vibe}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
              <label className="inline-flex items-center gap-2.5 text-[13px] font-medium text-[#161B26] cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={prefs.includeHiddenGems}
                  onChange={(e) =>
                    applyLocalRoute({
                      ...prefs,
                      includeHiddenGems: e.target.checked,
                      presetId: undefined,
                    })
                  }
                  className="w-4 h-4 accent-[#C84B31] cursor-pointer"
                />
                <span>Include Untouched &amp; Offbeat Detours</span>
              </label>

              <button
                type="button"
                disabled={isGenerating}
                onClick={() => runHybridGeneration(prefs)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold bg-[#C84B31] hover:bg-[#A63A23] disabled:opacity-65 text-white transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[42px]"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                    <span>Refining Route...</span>
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Generate Route</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Active Season Warning Banner (Gir monsoon closure / Kutch heat) */}
        {itinerary.warnings.length > 0 && (
          <div
            role="status"
            className="mb-8 px-5 py-4 bg-[#FAF3E4] border border-[#D99B26]/45 rounded-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle
                className="w-5 h-5 text-[#9A6810] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div className="space-y-1 text-[13.5px] leading-[1.55] text-[#161B26]">
                <p className="font-semibold">{itinerary.warnings[0]}</p>
                {itinerary.monsoonAlternativeNote && (
                  <p className="text-[#161B26]/78">{itinerary.monsoonAlternativeNote}</p>
                )}
              </div>
            </div>
            {itinerary.monsoonAlternativeNote && (
              <button
                type="button"
                onClick={handleMonsoonEscape}
                className="px-4 py-2 text-[12.5px] font-semibold bg-[#161B26] text-[#FAF8F5] hover:bg-[#2a3142] rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[38px]"
              >
                Switch to Monsoon Hills
              </button>
            )}
          </div>
        )}

        {/* Split-Screen Workspace: Left 45% Scrollable Timeline | Right 55% Sticky Map */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT 45% (~5 cols) */}
          <div className="lg:col-span-5">
            <div className="pb-5 mb-5 border-b border-black/12">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#161B26]/60 tabular-nums mb-1.5">
                <span className={seasonTone}>{itinerary.seasonStatus} Season</span>
                <span aria-hidden="true">·</span>
                <span>{itinerary.days.length} Days</span>
                <span aria-hidden="true">·</span>
                <span>{itinerary.totalDistanceKm} KM Est.</span>
                <span aria-hidden="true">·</span>
                <span>{itinerary.source === 'ai' ? 'AI-Refined' : 'Curated Graph'}</span>
              </div>
              <h3 className="font-display text-[30px] font-medium leading-[1.1] tracking-[-0.02em] mb-1.5">
                {itinerary.title}
              </h3>
              <p className="text-[13.5px] text-[#161B26]/72">{itinerary.seasonNote}</p>
            </div>

            <div className="lg:max-h-[680px] lg:overflow-y-auto lg:pr-3 space-y-8">
              {itinerary.days.map((day) => {
                const isDayActive = activeDayNumber === day.dayNumber;
                return (
                  <article
                    key={day.dayNumber}
                    className={`border-b border-black/10 pb-7 transition-opacity ${
                      isDayActive ? 'opacity-100' : 'opacity-90'
                    }`}
                  >
                    {/* Day Header */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveDayNumber(day.dayNumber);
                          if (day.stops[0]) {
                            setActiveStopId(day.stops[0].place.id);
                            setFlyRequestKey((k) => k + 1);
                          }
                        }}
                        className="text-left cursor-pointer group"
                      >
                        <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums mb-1">
                          <span
                            className={`font-semibold ${
                              isDayActive ? 'text-[#C84B31]' : 'text-[#161B26]/60'
                            }`}
                          >
                            DAY {String(day.dayNumber).padStart(2, '0')}
                          </span>
                          <span className="text-[#161B26]/35">·</span>
                          <span className="text-[#1E6F78]">{day.driveDurationLabel}</span>
                        </div>
                        <h4 className="font-display text-[24px] font-medium leading-[1.15] text-[#161B26] group-hover:text-[#C84B31] transition-colors">
                          {day.title}
                        </h4>
                      </button>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleSwapDay(day.dayNumber)}
                          title="Swap or regenerate this day's stops"
                          aria-label={`Swap Day ${day.dayNumber} stops`}
                          className="p-2 text-[#161B26]/60 hover:text-[#C84B31] hover:bg-[#F0EBE1] rounded-sm transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <a
                          href={day.googleMapsUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          title={`Open Day ${day.dayNumber} in Google Maps`}
                          aria-label={`Open Day ${day.dayNumber} in Google Maps`}
                          className="p-2 text-[#161B26]/60 hover:text-[#1E6F78] hover:bg-[#F0EBE1] rounded-sm transition-colors"
                        >
                          <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                      </div>
                    </div>

                    <p className="text-[13px] text-[#161B26]/68 mb-4">{day.summary}</p>

                    {/* Stops inside Day */}
                    <div className="space-y-3">
                      {day.stops.map((stop) => {
                        const isSelected = activeStopId === stop.place.id;
                        const saved = isSaved(stop.place.id);
                        return (
                          <div
                            key={`${day.dayNumber}-${stop.place.id}`}
                            ref={(el) => {
                              stopCardRefs.current[stop.place.id] = el;
                            }}
                            className={`p-4 rounded-sm transition-colors border ${
                              isSelected
                                ? 'bg-[#F0EBE1] border-[#C84B31]/45'
                                : 'bg-transparent border-black/8 hover:bg-[#F0EBE1]/60'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <button
                                type="button"
                                onClick={() =>
                                  handleSelectStopFromList(stop.place, day.dayNumber)
                                }
                                className="text-left flex-1 cursor-pointer"
                              >
                                <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[#161B26]/55 tabular-nums mb-1">
                                  <span>{stop.arrivalWindow}</span>
                                  <span aria-hidden="true">·</span>
                                  <span>{formatCoords(stop.place.lat, stop.place.lng)}</span>
                                  {stop.place.isHiddenGem && (
                                    <>
                                      <span aria-hidden="true">·</span>
                                      <span className="text-[#1E6F78]">Offbeat Gem</span>
                                    </>
                                  )}
                                </div>

                                <div className="flex items-center gap-1.5">
                                  <MapPin
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isSelected ? 'text-[#C84B31]' : 'text-[#161B26]/45'
                                    }`}
                                    aria-hidden="true"
                                  />
                                  <span className="text-[15px] font-semibold text-[#161B26]">
                                    {stop.place.name}
                                  </span>
                                </div>
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  toggleSavedItem({
                                    id: stop.place.id,
                                    kind: 'place',
                                    title: stop.place.name,
                                    subtitle: `${stop.place.region} · ${stop.place.bestTimeOfDay}`,
                                    coords: formatCoords(stop.place.lat, stop.place.lng),
                                    lat: stop.place.lat,
                                    lng: stop.place.lng,
                                  })
                                }
                                aria-label={
                                  saved
                                    ? `Remove ${stop.place.name} from My Trip`
                                    : `Save ${stop.place.name} to My Trip`
                                }
                                className="p-2 -mr-1 text-[#161B26]/55 hover:text-[#C84B31] transition-colors cursor-pointer shrink-0"
                              >
                                <Heart
                                  className={`w-4 h-4 ${
                                    saved ? 'fill-[#C84B31] text-[#C84B31]' : ''
                                  }`}
                                />
                              </button>
                            </div>

                            <p className="mt-2 text-[13px] leading-[1.55] text-[#161B26]/78">
                              {stop.place.insiderTip}
                            </p>

                            <div className="mt-2.5 flex flex-wrap items-center gap-3 text-[11.5px] font-mono text-[#161B26]/55 tabular-nums">
                              <span>{stop.place.durationHours}h visit</span>
                              <span aria-hidden="true">·</span>
                              <span>Best: {stop.place.bestTimeOfDay}</span>
                              {stop.legDistanceKm > 0 && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{stop.legDriveLabel} leg</span>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Day action row */}
                    <div className="mt-3 flex items-center justify-between gap-4 text-[12.5px]">
                      <button
                        type="button"
                        onClick={() => handleSwapDay(day.dayNumber)}
                        className="text-[#161B26]/65 hover:text-[#C84B31] font-medium transition-colors cursor-pointer"
                      >
                        Swap / Regenerate Day
                      </button>
                      <a
                        href={day.googleMapsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1E6F78] hover:underline font-medium inline-flex items-center gap-1"
                      >
                        <span>Open Day in Google Maps</span>
                        <ExternalLink className="w-3 h-3" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          {/* RIGHT 55% (~7 cols) Sticky Real Leaflet Map */}
          <div className="lg:col-span-7 lg:sticky lg:top-[122px] h-[440px] sm:h-[520px] lg:h-[740px]">
            <GujaratMap
              itinerary={itinerary}
              activeDayNumber={activeDayNumber}
              activeStopId={activeStopId}
              flyRequestKey={flyRequestKey}
              onSelectStop={handleSelectStopFromMap}
            />
          </div>
        </div>
      </div>
    </section>
  );
}
