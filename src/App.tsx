import { useEffect, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { TripProvider, useTrip } from './context/TripContext';
import { Navbar } from './components/Navbar';
import { VideoHero } from './components/VideoHero';
import { FastPassHub } from './components/FastPassHub';
import { RoadTripStudio } from './components/RoadTripStudio';
import { SeasonalSpotlight } from './components/SeasonalSpotlight';
import { MoodGrid } from './components/MoodGrid';
import { AuthorityAndReels } from './components/AuthorityAndReels';
import { TripDrawer } from './components/TripDrawer';
import { MobileDock } from './components/MobileDock';
import { Footer } from './components/Footer';
import { HealInGujaratPage } from './components/HealInGujaratPage';
import type { MoodBucket } from './types/tourism';

const HOME_TITLE = 'Gujarat Tourism — Wild Lions, White Salt & Stepwells';
const HEAL_TITLE = 'Heal in Gujarat — Medical & Wellness Travel';

const B2G_DESCRIPTIONS: Record<string, { summary: string; url: string }> = {
  'MICE & Conventions': {
    summary:
      'Convention halls, summit venues, and hospitality facilitation across Gandhinagar (Mahatma Mandir), Ahmedabad, and Ekta Nagar.',
    url: 'https://www.gujarattourism.com',
  },
  'Destination Weddings': {
    summary:
      'Heritage palaces, private salt-flat tent setups, and coastal resorts vetted for multi-day wedding buyouts across Gujarat.',
    url: 'https://www.gujarattourism.com',
  },
  'Investor Policies': {
    summary:
      'Capital subsidy guidelines, land-bank parcels, and tourism development incentives managed separately from leisure travel.',
    url: 'https://www.gujarattourism.com',
  },
  Governance: {
    summary:
      'Tourism department directories, board reports, and public procurement notices quarantined from the traveler experience.',
    url: 'https://www.gujarattourism.com',
  },
  'Governance & Tourism Board': {
    summary:
      'Tourism department directories, board reports, and public procurement notices quarantined from the traveler experience.',
    url: 'https://www.gujarattourism.com',
  },
};

function ToastBanner() {
  const { toastMessage } = useTrip();
  if (!toastMessage) return null;
  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 bg-[#14171F] text-[#FAF8F5] text-[13px] font-medium rounded-sm border border-white/15 whitespace-nowrap max-w-[92vw] truncate"
    >
      {toastMessage}
    </div>
  );
}

function normalizePath(pathname: string): string {
  return pathname.replace(/\/+$/, '') || '/';
}

function GujaratPortal() {
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [pendingHash, setPendingHash] = useState<string | null>(() =>
    window.location.hash ? window.location.hash : null
  );
  const [presetTrigger, setPresetTrigger] = useState<{ id: string; nonce: number } | null>(null);
  const [focusPlaceTrigger, setFocusPlaceTrigger] = useState<{
    placeId: string;
    nonce: number;
  } | null>(null);
  const [utilityModalTitle, setUtilityModalTitle] = useState<string | null>(null);

  const isHealRoute = currentPath === '/heal';

  useEffect(() => {
    const onPopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
      setPendingHash(window.location.hash || null);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.title = isHealRoute ? HEAL_TITLE : HOME_TITLE;
  }, [isHealRoute]);

  useEffect(() => {
    if (!pendingHash || isHealRoute) return;
    const id = pendingHash.replace(/^#/, '');
    if (!id || id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setPendingHash(null);
      return;
    }
    const raf = window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      setPendingHash(null);
    });
    return () => window.cancelAnimationFrame(raf);
  }, [pendingHash, isHealRoute]);

  useEffect(() => {
    if (!utilityModalTitle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUtilityModalTitle(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [utilityModalTitle]);

  const navigate = (path: string, hash?: string) => {
    const normalized = normalizePath(path);
    const targetUrl = `${normalized}${hash ?? ''}`;
    const currentUrl = `${window.location.pathname}${window.location.hash}`;

    if (currentUrl !== targetUrl) {
      window.history.pushState({}, '', targetUrl);
    }

    const pathChanged = normalized !== currentPath;
    setCurrentPath(normalized);

    if (hash) {
      if (pathChanged) {
        setPendingHash(hash);
      } else if (hash === '#top') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        const el = document.getElementById(hash.replace(/^#/, ''));
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setPendingHash(null);
      window.scrollTo({ top: 0, behavior: pathChanged ? 'auto' : 'smooth' });
    }
  };

  const scrollToStudio = () => {
    if (isHealRoute) {
      navigate('/', '#road-trips');
      return;
    }
    const el = document.getElementById('road-trips');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleLoadPreset = (presetId: string) => {
    setPresetTrigger({ id: presetId, nonce: Date.now() });
    if (isHealRoute) {
      navigate('/', '#road-trips');
    } else {
      scrollToStudio();
    }
  };

  const handleSelectMood = (mood: MoodBucket) => {
    handleLoadPreset(mood.presetId);
  };

  const handleFocusPlace = (placeId: string) => {
    setFocusPlaceTrigger({ placeId, nonce: Date.now() });
    scrollToStudio();
  };

  const activeB2g = utilityModalTitle ? B2G_DESCRIPTIONS[utilityModalTitle] : null;

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#161B26] overflow-x-clip">
      <Navbar
        currentPath={currentPath}
        onNavigate={navigate}
        onBuildTripClick={scrollToStudio}
        onSelectUtilityLink={(title) => setUtilityModalTitle(title)}
      />

      <main>
        {isHealRoute ? (
          <HealInGujaratPage onBackHome={() => navigate('/')} />
        ) : (
          <>
            <VideoHero onStartPreset={handleLoadPreset} />

            <FastPassHub />

            <RoadTripStudio
              externalPreset={presetTrigger}
              externalFocusPlace={focusPlaceTrigger}
            />

            <SeasonalSpotlight onLoadKutchRoute={() => handleLoadPreset('rann-crafts-4d')} />

            <MoodGrid onSelectMood={handleSelectMood} />

            <AuthorityAndReels onFocusPlace={handleFocusPlace} />
          </>
        )}
      </main>

      <Footer
        onSelectZonePreset={handleLoadPreset}
        onSelectUtilityLink={(title) => setUtilityModalTitle(title)}
        onNavigateHeal={() => navigate('/heal')}
        onNavigateHomeSection={(hash) => navigate('/', hash)}
      />

      <TripDrawer />
      <MobileDock onNavigateSection={(hash) => navigate('/', hash)} />
      <ToastBanner />

      {/* Quiet B2G / Institutional desk dialog */}
      {utilityModalTitle && activeB2g && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="b2g-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={() => setUtilityModalTitle(null)}
            className="absolute inset-0 bg-[#14171F]/65 backdrop-blur-[2px]"
          />
          <div className="relative z-10 w-full max-w-md bg-[#FAF8F5] text-[#161B26] p-7 rounded-sm border border-black/15 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] text-[#161B26]/55 mb-1">
                  Institutional &amp; Trade Desk
                </p>
                <h3
                  id="b2g-dialog-title"
                  className="font-display text-[28px] font-medium leading-[1.1]"
                >
                  {utilityModalTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setUtilityModalTitle(null)}
                aria-label="Close institutional info"
                className="p-1.5 -mr-1.5 text-[#161B26]/60 hover:text-[#161B26] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[14px] leading-[1.6] text-[#161B26]/80">
              {activeB2g.summary}
            </p>
            <div className="pt-2 flex items-center justify-between gap-3">
              <a
                href={activeB2g.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E6F78] hover:underline"
              >
                <span>Visit official portal</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => setUtilityModalTitle(null)}
                className="px-4 py-2 text-[13px] font-medium bg-[#161B26] text-[#FAF8F5] rounded-sm cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <TripProvider>
      <GujaratPortal />
    </TripProvider>
  );
}
