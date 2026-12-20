import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { GeneratedItinerary, SavedTripItem } from '../types/tourism';
import { formatWhatsAppItinerary } from '../services/routeBuilder';

const STORAGE_KEY = 'gujarat_tourism_saved_trip_v1';

interface TripContextValue {
  savedItems: SavedTripItem[];
  savedCount: number;
  lastPulseAt: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleSavedItem: (item: Omit<SavedTripItem, 'savedAt'>) => void;
  removeSavedItem: (id: string) => void;
  toggleItemChecked: (id: string) => void;
  clearSavedItems: () => void;
  isSaved: (id: string) => boolean;
  activeItinerary: GeneratedItinerary | null;
  setActiveItinerary: (itinerary: GeneratedItinerary | null) => void;
  copyWhatsAppPlan: () => Promise<boolean>;
  toastMessage: string | null;
  showToast: (message: string) => void;
}

const TripContext = createContext<TripContextValue | null>(null);

function loadInitialItems(): SavedTripItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TripProvider({ children }: { children: ReactNode }) {
  const [savedItems, setSavedItems] = useState<SavedTripItem[]>(loadInitialItems);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [lastPulseAt, setLastPulseAt] = useState(0);
  const [activeItinerary, setActiveItinerary] = useState<GeneratedItinerary | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(savedItems));
    } catch {
      // Ignore storage quota errors in restricted browsing modes
    }
  }, [savedItems]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const toggleSavedItem = useCallback(
    (item: Omit<SavedTripItem, 'savedAt'>) => {
      setSavedItems((prev) => {
        const exists = prev.some((i) => i.id === item.id);
        if (exists) {
          showToast(`Removed ${item.title}`);
          return prev.filter((i) => i.id !== item.id);
        }
        setLastPulseAt(Date.now());
        showToast(`Saved ${item.title}`);
        return [{ ...item, savedAt: Date.now(), checked: item.checked ?? false }, ...prev];
      });
    },
    [showToast]
  );

  const removeSavedItem = useCallback((id: string) => {
    setSavedItems((prev) => prev.filter((i) => i.id !== id));
  }, []);

  const toggleItemChecked = useCallback((id: string) => {
    setSavedItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))
    );
  }, []);

  const clearSavedItems = useCallback(() => {
    setSavedItems([]);
    showToast('Cleared saved trip list');
  }, [showToast]);

  const isSaved = useCallback(
    (id: string) => savedItems.some((item) => item.id === id),
    [savedItems]
  );

  const copyWhatsAppPlan = useCallback(async (): Promise<boolean> => {
    const text = formatWhatsAppItinerary(activeItinerary, savedItems);
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast('Copied WhatsApp itinerary to clipboard');
      return true;
    } catch {
      showToast('Could not copy automatically — select text from My Trip');
      return false;
    }
  }, [activeItinerary, savedItems, showToast]);

  const value = useMemo<TripContextValue>(
    () => ({
      savedItems,
      savedCount: savedItems.length,
      lastPulseAt,
      isDrawerOpen,
      openDrawer: () => setIsDrawerOpen(true),
      closeDrawer: () => setIsDrawerOpen(false),
      toggleSavedItem,
      removeSavedItem,
      toggleItemChecked,
      clearSavedItems,
      isSaved,
      activeItinerary,
      setActiveItinerary,
      copyWhatsAppPlan,
      toastMessage,
      showToast,
    }),
    [
      savedItems,
      lastPulseAt,
      isDrawerOpen,
      toggleSavedItem,
      removeSavedItem,
      toggleItemChecked,
      clearSavedItems,
      isSaved,
      activeItinerary,
      copyWhatsAppPlan,
      toastMessage,
      showToast,
    ]
  );

  return <TripContext.Provider value={value}>{children}</TripContext.Provider>;
}

export function useTrip() {
  const ctx = useContext(TripContext);
  if (!ctx) throw new Error('useTrip must be used within TripProvider');
  return ctx;
}
