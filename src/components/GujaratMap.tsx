import { useEffect, useMemo, useRef } from 'react';
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import { Heart, Navigation } from 'lucide-react';
import type { GeneratedItinerary, GujaratPlace } from '../types/tourism';
import { formatCoords } from '../services/routeBuilder';
import { useTrip } from '../context/TripContext';

interface GujaratMapProps {
  itinerary: GeneratedItinerary;
  activeDayNumber: number | null;
  activeStopId: string | null;
  flyRequestKey: number;
  onSelectStop: (place: GujaratPlace, dayNumber: number) => void;
}

interface FlatStop {
  order: number;
  dayNumber: number;
  place: GujaratPlace;
  arrivalWindow: string;
  legDriveLabel: string;
}

function createPinIcon(order: number, isActive: boolean, isHiddenGem: boolean): L.DivIcon {
  const bg = isActive ? '#C84B31' : isHiddenGem ? '#1E6F78' : '#161B26';
  const size = isActive ? 32 : 26;
  const ring = isActive ? '0 0 0 4px rgba(200,75,49,0.22)' : '0 2px 6px rgba(20,23,31,0.24)';
  return L.divIcon({
    className: 'custom-gujarat-pin',
    html: `<div style="width:${size}px;height:${size}px;border-radius:9999px;background:${bg};color:#FAF8F5;border:2px solid #FAF8F5;box-shadow:${ring};display:flex;align-items:center;justify-content:center;font-family:'JetBrains Mono',monospace;font-size:${isActive ? '12' : '11'}px;font-weight:500;transition:transform 160ms ease;">${order}</div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    popupAnchor: [0, -(size / 2 + 4)],
  });
}

function MapViewportSync({
  stops,
  activeStop,
  routeKey,
  flyRequestKey,
  markerRefs,
}: {
  stops: FlatStop[];
  activeStop: FlatStop | null;
  routeKey: string;
  flyRequestKey: number;
  markerRefs: React.MutableRefObject<Record<string, L.Marker | null>>;
}) {
  const map = useMap();
  const prevRouteKeyRef = useRef<string>('');
  const prevFlyKeyRef = useRef<number>(0);

  useEffect(() => {
    if (stops.length === 0) return;
    if (prevRouteKeyRef.current !== routeKey) {
      prevRouteKeyRef.current = routeKey;
      const bounds = L.latLngBounds(stops.map((s) => [s.place.lat, s.place.lng] as [number, number]));
      if (bounds.isValid()) {
        map.fitBounds(bounds, { padding: [46, 46], maxZoom: 9, animate: true, duration: 0.7 });
      }
    }
  }, [map, routeKey, stops]);

  useEffect(() => {
    if (!activeStop || flyRequestKey === 0 || flyRequestKey === prevFlyKeyRef.current) return;
    prevFlyKeyRef.current = flyRequestKey;
    map.flyTo([activeStop.place.lat, activeStop.place.lng], 9, {
      duration: 0.85,
      easeLinearity: 0.25,
    });
    const marker = markerRefs.current[activeStop.place.id];
    if (marker) {
      window.setTimeout(() => {
        marker.openPopup();
      }, 450);
    }
  }, [map, activeStop, flyRequestKey, markerRefs]);

  return null;
}

export function GujaratMap({
  itinerary,
  activeDayNumber,
  activeStopId,
  flyRequestKey,
  onSelectStop,
}: GujaratMapProps) {
  const { isSaved, toggleSavedItem } = useTrip();
  const markerRefs = useRef<Record<string, L.Marker | null>>({});

  const flatStops = useMemo<FlatStop[]>(() => {
    let order = 1;
    const list: FlatStop[] = [];
    for (const day of itinerary.days) {
      for (const stop of day.stops) {
        list.push({
          order: order++,
          dayNumber: day.dayNumber,
          place: stop.place,
          arrivalWindow: stop.arrivalWindow,
          legDriveLabel: stop.legDriveLabel,
        });
      }
    }
    return list;
  }, [itinerary]);

  const routePositions = useMemo<[number, number][]>(
    () => flatStops.map((s) => [s.place.lat, s.place.lng]),
    [flatStops]
  );

  const activeDayPositions = useMemo<[number, number][]>(() => {
    if (!activeDayNumber) return [];
    const dayStops = flatStops.filter((s) => s.dayNumber === activeDayNumber);
    if (dayStops.length === 0) return [];
    // Include last stop of previous day to draw connecting leg cleanly
    const firstOrder = dayStops[0].order;
    const prevStop = flatStops.find((s) => s.order === firstOrder - 1);
    const merged = prevStop ? [prevStop, ...dayStops] : dayStops;
    return merged.map((s) => [s.place.lat, s.place.lng]);
  }, [flatStops, activeDayNumber]);

  const activeStop = useMemo(
    () => flatStops.find((s) => s.place.id === activeStopId) ?? null,
    [flatStops, activeStopId]
  );

  const routeKey = `${itinerary.id}-${flatStops.map((s) => s.place.id).join(',')}`;

  return (
    <div
      data-testid="gujarat-map"
      className="relative w-full h-full min-h-[420px] bg-[#F0EBE1] border border-black/10 rounded-sm overflow-hidden gujarat-map-tiles"
    >
      <MapContainer
        center={[22.35, 71.15]}
        zoom={7}
        scrollWheelZoom={false}
        className="w-full h-full z-0"
        attributionControl={true}
      >
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}"
          attribution='Tiles &copy; Esri &mdash; Esri, DeLorme, NAVTEQ'
          maxZoom={16}
        />
        <TileLayer
          url="https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}"
          attribution=""
          maxZoom={16}
          opacity={0.75}
        />

        <MapViewportSync
          stops={flatStops}
          activeStop={activeStop}
          routeKey={routeKey}
          flyRequestKey={flyRequestKey}
          markerRefs={markerRefs}
        />

        {/* Animated dashed base route polyline */}
        {routePositions.length > 1 && (
          <Polyline
            positions={routePositions}
            pathOptions={{
              color: '#1E6F78',
              weight: 3,
              opacity: 0.85,
              dashArray: '8 8',
              className: 'route-polyline-animated',
            }}
          />
        )}

        {/* Active day leg highlight */}
        {activeDayPositions.length > 1 && (
          <Polyline
            positions={activeDayPositions}
            pathOptions={{
              color: '#C84B31',
              weight: 4,
              opacity: 0.95,
            }}
          />
        )}

        {/* Numbered stop markers */}
        {flatStops.map((stop) => {
          const isActive = stop.place.id === activeStopId;
          const saved = isSaved(stop.place.id);
          return (
            <Marker
              key={`${stop.order}-${stop.place.id}`}
              position={[stop.place.lat, stop.place.lng]}
              icon={createPinIcon(stop.order, isActive, stop.place.isHiddenGem)}
              ref={(ref) => {
                markerRefs.current[stop.place.id] = ref;
              }}
              eventHandlers={{
                click: () => onSelectStop(stop.place, stop.dayNumber),
              }}
            >
              <Popup className="gujarat-editorial-popup" maxWidth={270}>
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#161B26]/65 tabular-nums">
                    <span>
                      Day {stop.dayNumber} · Stop {stop.order}
                    </span>
                    <span>{stop.arrivalWindow}</span>
                  </div>

                  <h4 className="font-display text-[21px] font-medium leading-[1.15] text-[#161B26]">
                    {stop.place.name}
                  </h4>

                  <p className="font-mono text-[11px] text-[#1E6F78] tabular-nums">
                    {formatCoords(stop.place.lat, stop.place.lng)}
                    {stop.place.isHiddenGem ? ' · Offbeat Gem' : ''}
                  </p>

                  <p className="text-[12.5px] leading-[1.5] text-[#161B26]/80">
                    {stop.place.insiderTip}
                  </p>

                  <div className="pt-2 border-t border-black/10 flex items-center justify-between gap-2">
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
                      className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#C84B31] hover:underline cursor-pointer"
                    >
                      <Heart
                        className={`w-3.5 h-3.5 ${saved ? 'fill-[#C84B31]' : ''}`}
                      />
                      <span>{saved ? 'Saved' : 'Save Stop'}</span>
                    </button>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${stop.place.lat},${stop.place.lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#161B26]/75 hover:text-[#161B26]"
                    >
                      <Navigation className="w-3 h-3" aria-hidden="true" />
                      <span>Maps</span>
                    </a>
                  </div>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>

      {/* Minimal cartographic legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-[400] bg-[#FAF8F5]/95 backdrop-blur-sm border border-black/10 rounded-sm px-3.5 py-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-medium text-[#161B26]/80">
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full bg-[#161B26]" aria-hidden="true" />
          Iconic Stop
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full bg-[#1E6F78]" aria-hidden="true" />
          Hidden Gem
        </span>
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
          <span className="w-2.5 h-2.5 rounded-full bg-[#C84B31]" aria-hidden="true" />
          Selected
        </span>
      </div>

      {/* Subtle route distance readout */}
      <div className="pointer-events-none absolute top-3 right-3 z-[400] bg-[#FAF8F5]/95 backdrop-blur-sm border border-black/10 rounded-sm px-3 py-1.5 font-mono text-[11px] text-[#161B26] tabular-nums">
        {itinerary.totalDistanceKm} KM · {flatStops.length} STOPS
      </div>
    </div>
  );
}
