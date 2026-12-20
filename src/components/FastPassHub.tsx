import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, ExternalLink, Heart, X } from 'lucide-react';
import { PERMITS_DATA } from '../data/gujaratPlacesDB';
import type { PermitInfo } from '../types/tourism';
import { useTrip } from '../context/TripContext';

export function FastPassHub() {
  const { isSaved, toggleSavedItem } = useTrip();
  const [activePermit, setActivePermit] = useState<PermitInfo | null>(null);

  useEffect(() => {
    if (!activePermit) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActivePermit(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePermit]);

  return (
    <section
      id="permits"
      aria-labelledby="permits-heading"
      className="scroll-mt-[104px] bg-[#F0EBE1] text-[#161B26] py-20 lg:py-24"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div>
            <p className="text-[12px] font-mono tracking-[0.06em] text-[#161B26]/65 mb-2">
              Fast-Pass Permit &amp; Booking Hub
            </p>
            <h2
              id="permits-heading"
              className="font-display text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.08] tracking-[-0.02em]"
            >
              Clear every checkpoint before you pack
            </h2>
          </div>
          <p className="text-[15px] text-[#161B26]/75 max-w-[46ch]">
            Official portals, verified fees, and required IDs for Gujarat’s five most requested
            permits—save directly to your trip checklist.
          </p>
        </div>

        {/* Clean hairline-separated permit strip — zero boxed shadows or pill clutter */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 border-t border-black/12">
          {PERMITS_DATA.map((permit, idx) => {
            const saved = isSaved(permit.id);
            return (
              <div
                key={permit.id}
                className="flex flex-col justify-between py-7 lg:py-8 lg:px-6 first:lg:pl-0 last:lg:pr-0 border-b lg:border-b-0 lg:border-r last:lg:border-r-0 border-black/10 group"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span className="font-mono text-[11px] text-[#161B26]/55 tabular-nums">
                      0{idx + 1}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        toggleSavedItem({
                          id: permit.id,
                          kind: 'permit',
                          title: permit.title,
                          subtitle: permit.shortFee,
                          notes: permit.officialPortalLabel,
                        })
                      }
                      aria-label={
                        saved
                          ? `Remove ${permit.title} from trip checklist`
                          : `Save ${permit.title} to trip checklist`
                      }
                      className="p-2 -mr-2 text-[#161B26]/65 hover:text-[#C84B31] transition-colors cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${saved ? 'fill-[#C84B31] text-[#C84B31]' : ''}`}
                      />
                    </button>
                  </div>

                  <h3 className="font-display text-[23px] font-medium leading-[1.15] tracking-[-0.01em] mb-2">
                    {permit.title}
                  </h3>
                  <p className="font-mono text-[12px] text-[#1E6F78] tabular-nums mb-3">
                    {permit.shortFee}
                  </p>
                  <p className="text-[13.5px] leading-[1.55] text-[#161B26]/72 mb-6">
                    {permit.subtitle}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 pt-4 border-t border-black/8">
                  <button
                    type="button"
                    onClick={() => setActivePermit(permit)}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#161B26] hover:text-[#C84B31] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Fees &amp; Steps</span>
                    <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  {saved && (
                    <span className="text-[11px] font-medium text-[#1E6F78]">
                      In checklist
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Accessible Permit Detail Modal */}
      {activePermit && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="permit-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
        >
          <div
            onClick={() => setActivePermit(null)}
            className="absolute inset-0 bg-[#14171F]/65 backdrop-blur-[2px]"
          />

          <div className="relative z-10 w-full max-w-2xl max-h-[88vh] overflow-y-auto bg-[#FAF8F5] text-[#161B26] rounded-sm border border-black/15">
            <div className="sticky top-0 bg-[#FAF8F5] px-6 sm:px-8 py-5 border-b border-black/10 flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.05em] text-[#1E6F78] mb-1">
                  {activePermit.processingTime} · {activePermit.timingsOrClosure}
                </p>
                <h3
                  id="permit-modal-title"
                  className="font-display text-[30px] font-medium leading-[1.1]"
                >
                  {activePermit.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActivePermit(null)}
                aria-label="Close permit details"
                className="p-2 -mr-2 text-[#161B26]/65 hover:text-[#161B26] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 sm:px-8 py-6 space-y-7">
              {/* Fee Table */}
              <div>
                <h4 className="text-[12px] font-semibold tracking-[0.04em] text-[#161B26]/60 mb-3">
                  Official Fee Structure
                </h4>
                <dl className="divide-y divide-black/10 border-t border-b border-black/10">
                  {activePermit.fees.map((fee) => (
                    <div
                      key={fee.label}
                      className="flex items-center justify-between gap-4 py-3 text-[14px]"
                    >
                      <dt className="text-[#161B26]/80">{fee.label}</dt>
                      <dd className="font-mono text-[13px] text-[#161B26] tabular-nums whitespace-nowrap shrink-0">
                        {fee.amount}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              {/* Required IDs */}
              <div>
                <h4 className="text-[12px] font-semibold tracking-[0.04em] text-[#161B26]/60 mb-3">
                  Required Documents
                </h4>
                <ul className="space-y-2 text-[14px] text-[#161B26]/85">
                  {activePermit.requiredDocs.map((doc) => (
                    <li key={doc} className="flex items-start gap-2.5">
                      <Check
                        className="w-4 h-4 text-[#1E6F78] mt-1 shrink-0"
                        aria-hidden="true"
                      />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Steps */}
              <div>
                <h4 className="text-[12px] font-semibold tracking-[0.04em] text-[#161B26]/60 mb-3">
                  How to Complete It
                </h4>
                <ol className="space-y-2.5 text-[14px] text-[#161B26]/85">
                  {activePermit.steps.map((step, i) => (
                    <li key={step} className="flex items-start gap-3">
                      <span className="font-mono text-[12px] text-[#C84B31] tabular-nums mt-0.5 shrink-0">
                        0{i + 1}
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="bg-[#F0EBE1] px-5 py-4 rounded-sm text-[13.5px] leading-[1.6] text-[#161B26]/85">
                <strong className="font-semibold text-[#161B26]">Field note: </strong>
                {activePermit.proTip}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-black/10">
                <a
                  href={activePermit.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#1E6F78] hover:underline"
                >
                  <span>Open {activePermit.officialPortalLabel}</span>
                  <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={() =>
                    toggleSavedItem({
                      id: activePermit.id,
                      kind: 'permit',
                      title: activePermit.title,
                      subtitle: activePermit.shortFee,
                      notes: activePermit.officialPortalLabel,
                    })
                  }
                  className={`inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] ${
                    isSaved(activePermit.id)
                      ? 'bg-[#1E6F78] text-white hover:bg-[#175860]'
                      : 'bg-[#C84B31] text-white hover:bg-[#A63A23]'
                  }`}
                >
                  <Heart
                    className={`w-4 h-4 ${isSaved(activePermit.id) ? 'fill-white' : ''}`}
                  />
                  <span>
                    {isSaved(activePermit.id)
                      ? 'Saved to Trip Checklist'
                      : 'Add to Trip Checklist'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
