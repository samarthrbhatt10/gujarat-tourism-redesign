import { Heart, MapPin, Play } from 'lucide-react';
import { AUTHORITY_METRICS, REEL_HIGHLIGHTS } from '../data/gujaratPlacesDB';
import { useTrip } from '../context/TripContext';

interface AuthorityAndReelsProps {
  onFocusPlace: (placeId: string) => void;
}

export function AuthorityAndReels({ onFocusPlace }: AuthorityAndReelsProps) {
  const { isSaved, toggleSavedItem } = useTrip();

  return (
    <section
      aria-label="State highlights and traveler reels"
      className="bg-[#F0EBE1] text-[#161B26] py-20 lg:py-24"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
        {/* Scannable Authority Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-16 mb-16 border-b border-black/12">
          {AUTHORITY_METRICS.map((metric) => (
            <div key={metric.label} className="space-y-1.5">
              <div className="font-display text-[44px] sm:text-[50px] font-medium leading-none tracking-[-0.03em] text-[#161B26] tabular-nums">
                {metric.value}
              </div>
              <div className="text-[15px] font-semibold text-[#161B26]">
                {metric.label}
              </div>
              <div className="text-[13px] text-[#161B26]/65">{metric.detail}</div>
            </div>
          ))}
        </div>

        {/* #GujaratTourism 9:16 UGC Reels Strip */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-mono text-[12px] tracking-[0.06em] text-[#1E6F78] mb-2">
              #GujaratTourism · Vertical Field Notes
            </p>
            <h2 className="font-display text-[clamp(2rem,3.4vw,2.85rem)] font-medium leading-[1.08] tracking-[-0.02em]">
              Shot on the road across Gujarat
            </h2>
          </div>
          <p className="text-[13.5px] text-[#161B26]/70 max-w-[38ch]">
            Tap any location marker to jump straight to that coordinate inside the live route
            map.
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
          {REEL_HIGHLIGHTS.map((reel) => {
            const saved = isSaved(reel.placeId);
            return (
              <div
                key={reel.id}
                className="group relative aspect-[9/16] rounded-sm overflow-hidden bg-[#14171F] text-white"
              >
                <img
                  src={reel.image}
                  alt={`${reel.placeName} captured by ${reel.handle}`}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.05]"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-black/35"
                />

                {/* Top handle & save toggle */}
                <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 z-10">
                  <span className="font-mono text-[11px] text-white/90 truncate">
                    {reel.handle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      toggleSavedItem({
                        id: reel.placeId,
                        kind: 'place',
                        title: reel.placeName,
                        subtitle: `${reel.region} · ${reel.handle}`,
                        coords: reel.coords,
                      })
                    }
                    aria-label={
                      saved
                        ? `Remove ${reel.placeName} from My Trip`
                        : `Save ${reel.placeName} to My Trip`
                    }
                    className="p-2 -mr-1 rounded-full bg-black/35 hover:bg-black/55 text-white transition-colors cursor-pointer"
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${saved ? 'fill-[#C84B31] text-[#C84B31]' : ''}`}
                    />
                  </button>
                </div>

                {/* Subtle center play indicator */}
                <button
                  type="button"
                  onClick={() => onFocusPlace(reel.placeId)}
                  aria-label={`Jump to ${reel.placeName} on the Gujarat map`}
                  className="absolute inset-0 flex items-center justify-center z-0 cursor-pointer"
                >
                  <span className="w-11 h-11 rounded-full bg-black/30 backdrop-blur-[2px] border border-white/35 flex items-center justify-center opacity-85 group-hover:opacity-100 group-hover:scale-105 transition-all">
                    <Play className="w-4 h-4 fill-white text-white ml-0.5" aria-hidden="true" />
                  </span>
                </button>

                {/* Bottom clickable location action */}
                <div className="absolute bottom-3 left-3 right-3 z-10 space-y-2">
                  <p className="text-[12.5px] leading-[1.4] text-white/90 line-clamp-2">
                    {reel.caption}
                  </p>
                  <button
                    type="button"
                    onClick={() => onFocusPlace(reel.placeId)}
                    className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-white hover:text-[#D99B26] transition-colors cursor-pointer"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span className="truncate">{reel.placeName}</span>
                    <span className="font-mono text-white/60 tabular-nums shrink-0">
                      {reel.duration}
                    </span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
