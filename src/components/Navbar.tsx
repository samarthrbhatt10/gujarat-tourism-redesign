import { useEffect, useState } from 'react';
import { Heart, ArrowRight } from 'lucide-react';
import { useTrip } from '../context/TripContext';

interface NavbarProps {
  currentPath?: string;
  onNavigate?: (path: string, hash?: string) => void;
  onBuildTripClick: () => void;
  onSelectUtilityLink: (title: string) => void;
}

const UTILITY_LINKS = [
  'MICE & Conventions',
  'Destination Weddings',
  'Heal in Gujarat ↗',
  'Investor Policies',
  'Governance',
] as const;

export function Navbar({
  currentPath = '/',
  onNavigate,
  onBuildTripClick,
  onSelectUtilityLink,
}: NavbarProps) {
  const { savedCount, openDrawer, lastPulseAt } = useTrip();
  const [isScrolled, setIsScrolled] = useState(false);
  const [pulse, setPulse] = useState(false);
  const isHealRoute = currentPath === '/heal';
  const useLightSurface = isScrolled || isHealRoute;

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!lastPulseAt) return;
    setPulse(true);
    const t = window.setTimeout(() => setPulse(false), 320);
    return () => window.clearTimeout(t);
  }, [lastPulseAt]);

  const handleLinkClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    path: string,
    hash?: string
  ) => {
    if (!onNavigate) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigate(path, hash);
  };

  return (
    <div className="fixed top-0 left-0 right-0 z-40">
      {/* Quarantined 36px B2G & Governance utility strip — desktop only */}
      <div
        className={`hidden lg:flex h-9 items-center justify-between px-8 xl:px-14 text-[11px] tracking-[0.04em] transition-colors duration-200 ${
          useLightSurface
            ? 'bg-[#14171F] text-[#FAF8F5]/75'
            : 'bg-black/45 backdrop-blur-sm text-white/80 border-b border-white/10'
        }`}
      >
        <span className="whitespace-nowrap shrink-0">
          Trade, Hospitality &amp; Institutional Desk
        </span>
        <div className="flex items-center gap-6">
          {UTILITY_LINKS.map((label) =>
            label === 'Heal in Gujarat ↗' ? (
              <a
                key={label}
                href="/heal"
                onClick={(e) => handleLinkClick(e, '/heal')}
                aria-current={isHealRoute ? 'page' : undefined}
                className={`transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isHealRoute
                    ? 'text-white font-semibold underline underline-offset-4 decoration-[#C84B31]'
                    : 'hover:text-white'
                }`}
              >
                {label}
              </a>
            ) : (
              <button
                key={label}
                type="button"
                onClick={() => onSelectUtilityLink(label)}
                className="hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {label}
              </button>
            )
          )}
        </div>
      </div>

      {/* Primary 3-zone leisure navigation bar */}
      <header
        className={`h-[68px] flex items-center justify-between gap-6 md:gap-8 px-5 sm:px-8 xl:px-14 transition-colors duration-200 ${
          useLightSurface
            ? 'bg-[#FAF8F5]/95 backdrop-blur-md text-[#161B26] border-b border-black/10'
            : 'bg-gradient-to-b from-black/55 to-transparent text-white'
        }`}
      >
        {/* Zone 1: Single-line brand wordmark */}
        <a
          href={isHealRoute ? '/' : '#top'}
          onClick={(e) => handleLinkClick(e, '/', isHealRoute ? undefined : '#top')}
          className="font-display text-[28px] font-medium leading-none tracking-[-0.03em] whitespace-nowrap shrink-0"
        >
          Gujarat
        </a>

        {/* Zone 2: 4 leisure pillars */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 lg:gap-9 text-[14px] font-medium"
        >
          <a
            href={isHealRoute ? '/#explore' : '#explore'}
            onClick={(e) => handleLinkClick(e, '/', '#explore')}
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 py-2"
          >
            Explore
          </a>
          <a
            href={isHealRoute ? '/#road-trips' : '#road-trips'}
            onClick={(e) => handleLinkClick(e, '/', '#road-trips')}
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 py-2"
          >
            Road Trips
          </a>
          <a
            href={isHealRoute ? '/#experiences' : '#experiences'}
            onClick={(e) => handleLinkClick(e, '/', '#experiences')}
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 py-2"
          >
            Experiences
          </a>
          <a
            href={isHealRoute ? '/#permits' : '#permits'}
            onClick={(e) => handleLinkClick(e, '/', '#permits')}
            className="hover:opacity-70 transition-opacity whitespace-nowrap shrink-0 py-2"
          >
            Permits
          </a>
        </nav>

        {/* Zone 3: Saved Trip Drawer button + Primary CTA */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            aria-label={`Open My Trip drawer (${savedCount} saved items)`}
            className={`hidden sm:inline-flex items-center gap-2 px-3 py-2 text-[13px] font-medium rounded-md transition-transform duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
              pulse ? 'scale-110' : 'scale-100'
            } ${
              useLightSurface
                ? 'text-[#161B26] hover:bg-black/5'
                : 'text-white hover:bg-white/10'
            }`}
          >
            <Heart
              className={`w-4 h-4 ${savedCount > 0 ? 'fill-[#C84B31] text-[#C84B31]' : ''}`}
            />
            <span className="tabular-nums">My Trip ({savedCount})</span>
          </button>

          <button
            type="button"
            onClick={onBuildTripClick}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-[13px] font-semibold text-white bg-[#C84B31] hover:bg-[#A63A23] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
          >
            <span>Build Your Trip</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </header>
    </div>
  );
}
