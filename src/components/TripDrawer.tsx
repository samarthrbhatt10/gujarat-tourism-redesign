import { useEffect, useState } from 'react';
import { Check, Copy, Trash2, X } from 'lucide-react';
import { useTrip } from '../context/TripContext';

export function TripDrawer() {
  const {
    isDrawerOpen,
    closeDrawer,
    savedItems,
    removeSavedItem,
    toggleItemChecked,
    clearSavedItems,
    activeItinerary,
    copyWhatsAppPlan,
  } = useTrip();

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isDrawerOpen, closeDrawer]);

  if (!isDrawerOpen) return null;

  const permits = savedItems.filter((i) => i.kind === 'permit');
  const places = savedItems.filter((i) => i.kind === 'place');
  const experiences = savedItems.filter((i) => i.kind === 'experience');

  const handleCopy = async () => {
    const ok = await copyWhatsAppPlan();
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="trip-drawer-title"
      className="fixed inset-0 z-50 flex justify-end"
    >
      <div
        onClick={closeDrawer}
        className="absolute inset-0 bg-[#14171F]/60 backdrop-blur-[2px]"
      />

      <aside className="relative z-10 w-full max-w-md h-full bg-[#FAF8F5] text-[#161B26] border-l border-black/15 flex flex-col">
        {/* Header */}
        <div className="px-6 py-5 border-b border-black/10 flex items-center justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] tracking-[0.05em] text-[#161B26]/60 tabular-nums">
              My Saved Trip · {savedItems.length} items
            </p>
            <h2
              id="trip-drawer-title"
              className="font-display text-[28px] font-medium leading-none mt-1"
            >
              Field Checklist
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Close My Trip drawer"
            className="p-2 -mr-2 text-[#161B26]/65 hover:text-[#161B26] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto px-6 py-6 space-y-8">
          {/* Active route summary */}
          {activeItinerary && (
            <div className="p-4 bg-[#F0EBE1] rounded-sm">
              <div className="font-mono text-[11px] text-[#1E6F78] tabular-nums mb-1">
                Active Route · {activeItinerary.days.length} Days · {activeItinerary.totalDistanceKm} km
              </div>
              <div className="font-display text-[22px] font-medium leading-[1.15]">
                {activeItinerary.title}
              </div>
              <p className="text-[12.5px] text-[#161B26]/70 mt-1">
                Included automatically when you copy your WhatsApp itinerary.
              </p>
            </div>
          )}

          {savedItems.length === 0 ? (
            <div className="py-10 text-center space-y-2 border-t border-b border-black/10">
              <p className="font-display text-[22px] text-[#161B26]">
                No saved stops or permits yet
              </p>
              <p className="text-[13.5px] text-[#161B26]/65 max-w-[30ch] mx-auto">
                Tap the heart on any stop, permit, or Rann Utsav night to build your personal
                checklist without creating an account.
              </p>
            </div>
          ) : (
            <>
              {/* Permit Checklist */}
              {permits.length > 0 && (
                <div>
                  <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#161B26]/60 mb-3">
                    Permit Checklist ({permits.filter((p) => p.checked).length}/{permits.length})
                  </h3>
                  <ul className="divide-y divide-black/10 border-t border-b border-black/10">
                    {permits.map((item) => (
                      <li key={item.id} className="py-3 flex items-start justify-between gap-3">
                        <label className="flex items-start gap-3 cursor-pointer flex-1">
                          <button
                            type="button"
                            onClick={() => toggleItemChecked(item.id)}
                            aria-label={`Mark ${item.title} as ${item.checked ? 'incomplete' : 'done'}`}
                            className={`mt-0.5 w-4 h-4 rounded-[2px] border flex items-center justify-center shrink-0 cursor-pointer ${
                              item.checked
                                ? 'bg-[#1E6F78] border-[#1E6F78] text-white'
                                : 'border-black/30 bg-white'
                            }`}
                          >
                            {item.checked && <Check className="w-3 h-3" aria-hidden="true" />}
                          </button>
                          <div className={item.checked ? 'opacity-55 line-through' : ''}>
                            <div className="text-[14px] font-medium">{item.title}</div>
                            <div className="font-mono text-[11px] text-[#161B26]/60">
                              {item.subtitle}
                            </div>
                          </div>
                        </label>
                        <button
                          type="button"
                          onClick={() => removeSavedItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1.5 text-[#161B26]/45 hover:text-[#C84B31] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Saved Stops */}
              {places.length > 0 && (
                <div>
                  <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#161B26]/60 mb-3">
                    Saved Stops ({places.length})
                  </h3>
                  <ul className="divide-y divide-black/10 border-t border-b border-black/10">
                    {places.map((item) => (
                      <li key={item.id} className="py-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[14px] font-medium">{item.title}</div>
                          <div className="font-mono text-[11px] text-[#161B26]/60 tabular-nums">
                            {item.subtitle}
                            {item.coords ? ` · ${item.coords}` : ''}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSavedItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1.5 text-[#161B26]/45 hover:text-[#C84B31] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Saved Experiences */}
              {experiences.length > 0 && (
                <div>
                  <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#161B26]/60 mb-3">
                    Seasonal Experiences ({experiences.length})
                  </h3>
                  <ul className="divide-y divide-black/10 border-t border-b border-black/10">
                    {experiences.map((item) => (
                      <li key={item.id} className="py-3 flex items-start justify-between gap-3">
                        <div>
                          <div className="text-[14px] font-medium">{item.title}</div>
                          <div className="font-mono text-[11px] text-[#161B26]/60">
                            {item.subtitle}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeSavedItem(item.id)}
                          aria-label={`Remove ${item.title}`}
                          className="p-1.5 text-[#161B26]/45 hover:text-[#C84B31] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>

        {/* Sticky Footer CTA */}
        <div className="px-6 py-5 border-t border-black/10 bg-[#F0EBE1] space-y-2.5">
          <button
            type="button"
            onClick={handleCopy}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-[13.5px] font-semibold bg-[#C84B31] hover:bg-[#A63A23] text-white transition-colors rounded-sm cursor-pointer min-h-[44px]"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>Copied for WhatsApp</span>
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" aria-hidden="true" />
                <span>Copy WhatsApp Itinerary</span>
              </>
            )}
          </button>

          {savedItems.length > 0 && (
            <button
              type="button"
              onClick={clearSavedItems}
              className="w-full py-2 text-[12px] font-medium text-[#161B26]/65 hover:text-[#C84B31] transition-colors cursor-pointer"
            >
              Clear saved items
            </button>
          )}
        </div>
      </aside>
    </div>
  );
}
