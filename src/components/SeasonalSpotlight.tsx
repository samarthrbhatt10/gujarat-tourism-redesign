import { useState } from 'react';
import { ArrowRight, Heart, Moon, Stars } from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/assets';
import { useTrip } from '../context/TripContext';

interface SeasonalSpotlightProps {
  onLoadKutchRoute: () => void;
}

type RannMode = 'full-moon' | 'dark-moon';

const MODE_CONTENT: Record<
  RannMode,
  {
    id: string;
    label: string;
    headline: string;
    description: string;
    windowLabel: string;
    bestHour: string;
    visibilityNote: string;
    tip: string;
    image: string;
    imageAlt: string;
    meta: { k: string; v: string }[];
  }
> = {
  'full-moon': {
    id: 'exp-rann-full-moon',
    label: 'Full Moon Nights',
    headline: 'Walk barefoot across silver salt flats lit by moonlight',
    description:
      'On Purnima nights from November through February, the crystalline crust reflects the moon like packed snow—letting you walk miles into the silence without a torch.',
    windowLabel: 'Nov – Feb · Purnima Dates',
    bestHour: '7:30 PM – 11:00 PM',
    visibilityNote: 'Natural silver glare across flat horizon; zero flashlight needed.',
    tip: 'Enter the salt flat before sunset to watch pastel pink turn instantly into electric moonlight. Carry a windproof jacket—desert lows drop to 6°C.',
    image: EDITORIAL_IMAGES.whiteRann,
    imageAlt: 'White Rann of Kutch salt flats glowing softly at dusk',
    meta: [
      { k: 'Permit', v: '₹100 Adult · Dhordo' },
      { k: 'Drive from Bhuj', v: '85 KM · 1H 45M' },
      { k: 'Peak Crowd', v: 'High · Book 3 weeks ahead' },
    ],
  },
  'dark-moon': {
    id: 'exp-rann-dark-moon',
    label: 'Dark Moon Stargazing',
    headline: 'Bortle-class darkness under the winter Milky Way',
    description:
      'Skip the busy festival dates during Amavasya (New Moon). Step 1.5 km past the Dhordo boundary lamps and the horizon dissolves straight into deep-sky constellations.',
    windowLabel: 'Nov – Feb · New Moon Week',
    bestHour: '10:30 PM – 3:30 AM',
    visibilityNote: 'Minimal sky glow; crisp naked-eye galactic core & meteor showers.',
    tip: 'Pack a tripod, red headlamp, and thermos—wide 14–24mm lenses at ISO 3200 capture hexagonal salt ridges illuminated by starlight alone.',
    image: EDITORIAL_IMAGES.rannStars,
    imageAlt: 'Milky Way stretching across dark-moon night sky above the Rann of Kutch',
    meta: [
      { k: 'Permit', v: '₹100 Adult · Dhordo' },
      { k: 'Night Temp', v: '5°C – 11°C in Dec/Jan' },
      { k: 'Peak Crowd', v: 'Low · Quiet photographers' },
    ],
  },
};

export function SeasonalSpotlight({ onLoadKutchRoute }: SeasonalSpotlightProps) {
  const [mode, setMode] = useState<RannMode>('dark-moon');
  const { isSaved, toggleSavedItem } = useTrip();

  const content = MODE_CONTENT[mode];
  const saved = isSaved(content.id);

  return (
    <section
      id="experiences"
      aria-labelledby="spotlight-heading"
      className="scroll-mt-[104px] bg-[#14171F] text-[#FAF8F5] py-20 lg:py-28 overflow-hidden"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          {/* Left editorial copy column */}
          <div className="lg:col-span-5 flex flex-col justify-between py-2">
            <div>
              <div className="font-mono text-[12px] tracking-[0.06em] text-[#D99B26] mb-3">
                Seasonal Spotlight · {content.windowLabel}
              </div>

              <h2
                id="spotlight-heading"
                className="font-display text-[clamp(2.3rem,4.2vw,3.5rem)] font-medium leading-[1.04] tracking-[-0.025em] text-[#FAF8F5] mb-6"
              >
                Rann Utsav: choose your night sky
              </h2>

              {/* Interactive Full Moon vs Dark Moon segmented switch */}
              <div
                role="tablist"
                aria-label="Rann Utsav sky phase"
                className="inline-flex p-1 bg-white/8 border border-white/12 rounded-sm mb-8"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'full-moon'}
                  onClick={() => setMode('full-moon')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                    mode === 'full-moon'
                      ? 'bg-[#FAF8F5] text-[#14171F]'
                      : 'text-[#FAF8F5]/75 hover:text-[#FAF8F5]'
                  }`}
                >
                  <Moon className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Full Moon Nights</span>
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={mode === 'dark-moon'}
                  onClick={() => setMode('dark-moon')}
                  className={`inline-flex items-center gap-2 px-4 py-2 text-[12.5px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                    mode === 'dark-moon'
                      ? 'bg-[#FAF8F5] text-[#14171F]'
                      : 'text-[#FAF8F5]/75 hover:text-[#FAF8F5]'
                  }`}
                >
                  <Stars className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Dark Moon Stargazing</span>
                </button>
              </div>

              <h3 className="font-display text-[26px] font-normal leading-[1.2] text-[#FAF8F5] mb-3">
                {content.headline}
              </h3>

              <p className="text-[15px] leading-[1.68] text-[#FAF8F5]/78 max-w-[50ch] mb-6">
                {content.description}
              </p>

              <p className="text-[13.5px] leading-[1.6] text-[#FAF8F5]/68 border-t border-white/12 pt-5 mb-8">
                <strong className="text-[#FAF8F5] font-medium">Optimal window: </strong>
                <span className="font-mono text-[#D99B26] tabular-nums">{content.bestHour}</span>
                {' — '}
                {content.tip}
              </p>
            </div>

            <div className="space-y-6">
              <dl className="grid grid-cols-1 sm:grid-cols-3 gap-5 border-t border-white/12 pt-5">
                {content.meta.map((item) => (
                  <div key={item.k}>
                    <dt className="text-[11px] font-medium tracking-[0.04em] text-[#FAF8F5]/55 mb-1">
                      {item.k}
                    </dt>
                    <dd className="font-mono text-[12.5px] text-[#FAF8F5] tabular-nums">
                      {item.v}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={onLoadKutchRoute}
                  className="inline-flex items-center gap-2 px-5 py-3 text-[13.5px] font-semibold bg-[#C84B31] hover:bg-[#A63A23] text-white transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>Load Kutch 4-Day Route</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    toggleSavedItem({
                      id: content.id,
                      kind: 'experience',
                      title: `Rann Utsav — ${content.label}`,
                      subtitle: `${content.windowLabel} · ${content.bestHour}`,
                      coords: '23.81° N, 69.52° E',
                      lat: 23.8168,
                      lng: 69.5205,
                    })
                  }
                  className="inline-flex items-center gap-2 px-4 py-3 text-[13.5px] font-medium border border-white/20 hover:bg-white/10 text-[#FAF8F5] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <Heart
                    className={`w-4 h-4 ${saved ? 'fill-[#C84B31] text-[#C84B31]' : ''}`}
                  />
                  <span>{saved ? 'Saved to Trip' : 'Save Experience'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Right full-bleed photographic canvas */}
          <div className="lg:col-span-7 relative min-h-[340px] sm:min-h-[440px] lg:min-h-full overflow-hidden rounded-sm bg-[#0E1117]">
            <img
              key={content.image}
              src={content.image}
              alt={content.imageAlt}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-center transition-opacity duration-500"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent"
            />
            <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2 text-[12px] font-mono text-white/85 tabular-nums">
              <span>{content.label} · 23.81° N, 69.52° E</span>
              <span>{content.visibilityNote}</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
