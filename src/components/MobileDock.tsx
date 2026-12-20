import { Compass, FileCheck2, Heart } from 'lucide-react';
import { useTrip } from '../context/TripContext';

interface MobileDockProps {
  onNavigateSection?: (hash: string) => void;
}

export function MobileDock({ onNavigateSection }: MobileDockProps) {
  const { savedCount, openDrawer } = useTrip();

  const handleSectionClick = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (!onNavigateSection) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateSection(hash);
  };

  return (
    <nav
      aria-label="Mobile quick actions"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-[58px] bg-[#FAF8F5]/95 backdrop-blur-md border-t border-black/12 grid grid-cols-3 text-[#161B26]"
    >
      <a
        href="/#road-trips"
        onClick={(e) => handleSectionClick(e, '#road-trips')}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium hover:text-[#C84B31] transition-colors min-h-[44px]"
      >
        <Compass className="w-[18px] h-[18px]" aria-hidden="true" />
        <span>Explore</span>
      </a>

      <a
        href="/#permits"
        onClick={(e) => handleSectionClick(e, '#permits')}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium hover:text-[#C84B31] transition-colors min-h-[44px]"
      >
        <FileCheck2 className="w-[18px] h-[18px]" aria-hidden="true" />
        <span>Permits</span>
      </a>

      <button
        type="button"
        onClick={openDrawer}
        aria-label={`Open My Trip (${savedCount} saved)`}
        className="flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium hover:text-[#C84B31] transition-colors min-h-[44px] cursor-pointer"
      >
        <Heart
          className={`w-[18px] h-[18px] ${savedCount > 0 ? 'fill-[#C84B31] text-[#C84B31]' : ''}`}
          aria-hidden="true"
        />
        <span className="tabular-nums">My Trip ({savedCount})</span>
      </button>
    </nav>
  );
}
