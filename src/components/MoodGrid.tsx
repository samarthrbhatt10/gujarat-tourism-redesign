import { ArrowUpRight } from 'lucide-react';
import { MOOD_BUCKETS } from '../data/gujaratPlacesDB';
import type { MoodBucket } from '../types/tourism';

interface MoodGridProps {
  onSelectMood: (mood: MoodBucket) => void;
}

export function MoodGrid({ onSelectMood }: MoodGridProps) {
  return (
    <section
      id="explore"
      aria-labelledby="moods-heading"
      className="scroll-mt-[104px] bg-[#FAF8F5] text-[#161B26] py-20 lg:py-28"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="font-mono text-[12px] tracking-[0.06em] text-[#161B26]/60 mb-2">
              Six Moods · Four Geographic Zones
            </p>
            <h2
              id="moods-heading"
              className="font-display text-[clamp(2.2rem,4vw,3.3rem)] font-medium leading-[1.06] tracking-[-0.025em]"
            >
              Skip the district directory. Pick a feeling.
            </h2>
          </div>
          <p className="text-[15px] text-[#161B26]/72 max-w-[44ch]">
            Every mood loads a curated road corridor straight onto the live map—from Kutch salt
            flats and Saurashtra cliffs to Sahyadri monsoon mist.
          </p>
        </div>

        {/* Asymmetric editorial grid — alternating spans to prevent uniform card rows */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {MOOD_BUCKETS.map((mood, idx) => {
            const spanClass =
              idx === 0
                ? 'lg:col-span-7 min-h-[360px] lg:min-h-[420px]'
                : idx === 1
                  ? 'lg:col-span-5 min-h-[360px] lg:min-h-[420px]'
                  : idx === 2
                    ? 'lg:col-span-4 min-h-[320px]'
                    : idx === 3
                      ? 'lg:col-span-4 min-h-[320px]'
                      : idx === 4
                        ? 'lg:col-span-4 min-h-[320px]'
                        : 'md:col-span-2 lg:col-span-12 min-h-[260px] lg:min-h-[280px]';

            return (
              <button
                key={mood.id}
                type="button"
                onClick={() => onSelectMood(mood)}
                className={`group relative overflow-hidden rounded-sm text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C84B31] ${spanClass}`}
                style={{ backgroundColor: mood.accentTone }}
              >
                {mood.image ? (
                  <img
                    src={mood.image}
                    alt={mood.title}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="absolute inset-0"
                    style={{
                      backgroundImage:
                        'radial-gradient(circle at 20% 25%, rgba(250,248,245,0.14), transparent 55%), repeating-linear-gradient(-45deg, rgba(250,248,245,0.03) 0px, rgba(250,248,245,0.03) 1px, transparent 1px, transparent 18px)',
                    }}
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/25 to-black/82"
                />

                <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] tracking-[0.05em] text-white/85 tabular-nums">
                      0{idx + 1} · {mood.placesCountLabel}
                    </span>
                    <ArrowUpRight
                      className="w-5 h-5 text-white/80 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </div>

                  <div className="max-w-xl">
                    <h3 className="font-display text-[clamp(1.7rem,2.5vw,2.45rem)] font-medium leading-[1.08] tracking-[-0.02em] mb-2">
                      {mood.title}
                    </h3>
                    <p className="text-[14px] leading-[1.55] text-white/82">
                      {mood.subtitle}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
