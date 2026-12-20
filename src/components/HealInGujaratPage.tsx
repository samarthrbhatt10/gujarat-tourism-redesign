import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUpRight,
  Heart,
  Mail,
} from 'lucide-react';
import { EDITORIAL_IMAGES } from '../data/assets';
import {
  CLINICAL_SPECIALTIES,
  GMVTPS_EMAIL,
  GMVTPS_HOSPITALS_URL,
  GMVTPS_PORTAL_URL,
  HEAL_AUTHORITY_METRICS,
  PATIENT_JOURNEY_STEPS,
  RECOVERY_PAIRINGS,
} from '../data/healData';
import { useTrip } from '../context/TripContext';

interface HealInGujaratPageProps {
  onBackHome: () => void;
}

type HealTab = 'specialties' | 'recovery';

export function HealInGujaratPage({ onBackHome }: HealInGujaratPageProps) {
  const [activeTab, setActiveTab] = useState<HealTab>('specialties');
  const { isSaved, toggleSavedItem } = useTrip();

  const scrollToJourney = () => {
    const el = document.getElementById('patient-journey');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="bg-[#FAF8F5] text-[#161B26]">
      {/* 1. Calm Editorial Hero (Asymmetric 2-Column Split) */}
      <section
        aria-labelledby="heal-hero-heading"
        className="pt-[110px] lg:pt-[148px] pb-20 lg:pb-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#161B26]/65 hover:text-[#C84B31] transition-colors mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Gujarat Leisure Guide</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
            {/* Left Copy Column */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="font-mono text-[12px] tracking-[0.06em] text-[#1E6F78] mb-4">
                Heal in Gujarat · Medical &amp; Wellness Travel
              </p>

              <h1
                id="heal-hero-heading"
                className="font-display font-medium text-[clamp(2.85rem,5.2vw,4.5rem)] leading-[1.03] tracking-[-0.03em] text-[#161B26] mb-6"
              >
                World-Class Care. Restorative Recovery.
              </h1>

              <p className="text-[16px] sm:text-[17.5px] leading-[1.68] text-[#161B26]/78 max-w-[52ch] mb-9">
                From NABH &amp; JCI-accredited super-specialty hospitals in Ahmedabad to gentle
                Ayurvedic recuperation—plan your medical journey and family stay with official
                state-backed coordination.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href={GMVTPS_HOSPITALS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-[14px] font-semibold bg-[#C84B31] hover:bg-[#A63A23] text-white transition-colors rounded-sm whitespace-nowrap shrink-0 min-h-[44px]"
                >
                  <span>Find Accredited Hospitals on GMVTPS</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </a>

                <button
                  type="button"
                  onClick={scrollToJourney}
                  className="inline-flex items-center gap-2 px-5 py-3.5 text-[14px] font-medium border border-black/15 text-[#161B26] hover:bg-[#F0EBE1] transition-colors rounded-sm whitespace-nowrap shrink-0 cursor-pointer min-h-[44px]"
                >
                  <span>View 4-Step Patient Journey</span>
                  <ArrowDown className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Right Calm Editorial Photograph */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="relative flex-1 min-h-[320px] sm:min-h-[420px] rounded-sm overflow-hidden bg-[#F0EBE1]">
                <img
                  src={EDITORIAL_IMAGES.healCourtyard}
                  alt="Serene sandstone wellness courtyard and modern recovery atrium in Gujarat with reflecting pool and morning light"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-center"
                />
              </div>
              <p className="mt-3 font-mono text-[11px] tracking-[0.04em] text-[#161B26]/60 tabular-nums">
                AMD INTL AIRPORT → TERTIARY CARE HUBS · 20–35 MIN
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Clinical Authority & Logistics Strip (Full-Bleed #14171F Dark Surface) */}
      <section
        aria-label="Clinical authority and medical travel logistics"
        className="bg-[#14171F] text-[#FAF8F5] py-16 lg:py-20"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-white/12">
            {HEAL_AUTHORITY_METRICS.map((metric) => (
              <div
                key={metric.code}
                className="py-7 lg:py-8 lg:px-6 first:lg:pl-0 last:lg:pr-0 border-b lg:border-b-0 lg:border-r last:lg:border-r-0 border-white/12"
              >
                <div className="font-mono text-[15px] font-medium tracking-[0.04em] text-[#D99B26] tabular-nums mb-2">
                  {metric.code}
                </div>
                <div className="text-[16px] font-semibold text-[#FAF8F5] mb-1.5">
                  {metric.title}
                </div>
                <p className="text-[13.5px] leading-[1.58] text-[#FAF8F5]/72">
                  {metric.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. The 4-Step Patient & Attendant Journey */}
      <section
        id="patient-journey"
        aria-labelledby="journey-heading"
        className="scroll-mt-[104px] bg-[#FAF8F5] py-20 lg:py-24"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
          <div className="max-w-2xl mb-14">
            <p className="font-mono text-[12px] tracking-[0.06em] text-[#161B26]/60 mb-2">
              Patient &amp; Attendant Coordination
            </p>
            <h2
              id="journey-heading"
              className="font-display text-[clamp(2.2rem,3.8vw,3.2rem)] font-medium leading-[1.06] tracking-[-0.025em]"
            >
              Four calm steps from first enquiry to home follow-up
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-black/12">
            {PATIENT_JOURNEY_STEPS.map((step) => (
              <div
                key={step.index}
                className="flex flex-col justify-between py-8 lg:px-6 first:lg:pl-0 last:lg:pr-0 border-b lg:border-b-0 lg:border-r last:lg:border-r-0 border-black/10"
              >
                <div>
                  <div className="font-mono text-[12px] text-[#C84B31] tabular-nums mb-5">
                    {step.index}
                  </div>
                  <h3 className="font-display text-[25px] font-medium leading-[1.15] tracking-[-0.01em] mb-3">
                    {step.title}
                  </h3>
                  <p className="text-[14px] leading-[1.65] text-[#161B26]/76 mb-6">
                    {step.description}
                  </p>
                </div>
                <p className="pt-4 border-t border-black/8 font-mono text-[11px] text-[#1E6F78] tabular-nums">
                  {step.logisticsNote}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Specialty Hubs & Recovery Pairings (Interactive 2-Tab Switcher) */}
      <section
        id="specialties"
        aria-labelledby="specialties-heading"
        className="scroll-mt-[104px] bg-[#FAF8F5] py-16 lg:py-24 border-t border-black/10"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-[12px] tracking-[0.06em] text-[#161B26]/60 mb-2">
                Clinical Network &amp; Recuperation
              </p>
              <h2
                id="specialties-heading"
                className="font-display text-[clamp(2.1rem,3.6vw,3.1rem)] font-medium leading-[1.06] tracking-[-0.02em]"
              >
                Specialty hubs &amp; gentle recovery stays
              </h2>
            </div>

            {/* Clean segmented 2-tab control */}
            <div
              role="tablist"
              aria-label="Medical specialties and recovery stays"
              className="inline-flex p-1 bg-[#F0EBE1] border border-black/10 rounded-sm self-start lg:self-auto"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'specialties'}
                onClick={() => setActiveTab('specialties')}
                className={`px-4 py-2 text-[13px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                  activeTab === 'specialties'
                    ? 'bg-[#161B26] text-[#FAF8F5]'
                    : 'text-[#161B26]/75 hover:text-[#161B26]'
                }`}
              >
                Clinical Specialties
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'recovery'}
                onClick={() => setActiveTab('recovery')}
                className={`px-4 py-2 text-[13px] font-medium rounded-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[38px] ${
                  activeTab === 'recovery'
                    ? 'bg-[#161B26] text-[#FAF8F5]'
                    : 'text-[#161B26]/75 hover:text-[#161B26]'
                }`}
              >
                Heal + Recuperate Stays
              </button>
            </div>
          </div>

          {activeTab === 'specialties' ? (
            <div
              role="tabpanel"
              aria-label="Clinical Specialties"
              className="border-t border-black/12 divide-y divide-black/10"
            >
              {CLINICAL_SPECIALTIES.map((spec, idx) => (
                <div
                  key={spec.id}
                  className="py-7 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-8 items-start lg:items-center"
                >
                  <div className="lg:col-span-4 flex items-baseline gap-4">
                    <span className="font-mono text-[11px] text-[#161B26]/50 tabular-nums shrink-0">
                      0{idx + 1}
                    </span>
                    <div>
                      <h3 className="font-display text-[26px] font-medium leading-[1.15] text-[#161B26]">
                        {spec.name}
                      </h3>
                      <p className="text-[13px] font-medium text-[#1E6F78] mt-1">
                        {spec.centers}
                      </p>
                    </div>
                  </div>

                  <div className="lg:col-span-5">
                    <p className="text-[14px] leading-[1.6] text-[#161B26]/76">
                      {spec.focus}
                    </p>
                    <p className="font-mono text-[11px] text-[#161B26]/55 tabular-nums mt-1.5">
                      {spec.transitNote}
                    </p>
                  </div>

                  <div className="lg:col-span-3 lg:flex lg:justify-end">
                    <a
                      href={spec.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#C84B31] hover:underline whitespace-nowrap shrink-0"
                    >
                      <span>Explore on GMVTPS</span>
                      <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div
              role="tabpanel"
              aria-label="Heal plus Recuperate Stays"
              className="border-t border-black/12 divide-y divide-black/10"
            >
              {RECOVERY_PAIRINGS.map((stay, idx) => {
                const saved = isSaved(stay.id);
                return (
                  <div
                    key={stay.id}
                    className="py-7 lg:py-8 grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start lg:items-center"
                  >
                    <div className="lg:col-span-4 flex items-baseline gap-4">
                      <span className="font-mono text-[11px] text-[#161B26]/50 tabular-nums shrink-0">
                        0{idx + 1}
                      </span>
                      <div>
                        <h3 className="font-display text-[25px] font-medium leading-[1.15] text-[#161B26]">
                          {stay.title}
                        </h3>
                        <p className="font-mono text-[11px] text-[#1E6F78] tabular-nums mt-1.5">
                          {stay.transitLabel}
                        </p>
                      </div>
                    </div>

                    <div className="lg:col-span-5">
                      <p className="text-[14px] leading-[1.6] text-[#161B26]/78">
                        {stay.description}
                      </p>
                      <p className="text-[12.5px] text-[#161B26]/60 mt-1.5">
                        Best for: {stay.bestFor} · {stay.region}
                      </p>
                    </div>

                    <div className="lg:col-span-3 lg:flex lg:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          toggleSavedItem({
                            id: stay.id,
                            kind: 'experience',
                            title: stay.retreatName,
                            subtitle: `${stay.region} · ${stay.clinicalHub}`,
                            coords: stay.coords,
                            lat: stay.lat,
                            lng: stay.lng,
                            notes: stay.bestFor,
                          })
                        }
                        aria-label={
                          saved
                            ? `Remove ${stay.retreatName} from My Trip`
                            : `Save ${stay.retreatName} to My Trip`
                        }
                        className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-semibold rounded-sm border transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[42px] ${
                          saved
                            ? 'bg-[#1E6F78] text-white border-[#1E6F78]'
                            : 'bg-transparent text-[#161B26] border-black/20 hover:border-[#C84B31] hover:text-[#C84B31]'
                        }`}
                      >
                        <Heart
                          className={`w-4 h-4 ${saved ? 'fill-white text-white' : ''}`}
                          aria-hidden="true"
                        />
                        <span>{saved ? 'Saved to My Trip' : 'Save to My Trip'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 5. Official Gateway Handoff & Compliance Footer Strip (#F0EBE1 Surface) */}
      <section
        aria-label="Official GMVTPS gateway handoff and disclaimer"
        className="bg-[#F0EBE1] text-[#161B26] py-16 lg:py-20 border-t border-black/10"
      >
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-[11.5px] tracking-[0.05em] text-[#161B26]/65">
              Official Gateway &amp; Non-Clinical Notice
            </p>
            <p className="text-[15px] leading-[1.68] text-[#161B26]/84">
              Gujarat Tourism provides travel, stay, and wellness discovery. All clinical
              enquiries, hospital vetting, teleconsultations, and medical visa coordination are
              handled officially by the Gujarat Medical Value Travel Promotion Society (GMVTPS).
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 shrink-0">
            <a
              href={GMVTPS_PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-[13.5px] font-semibold bg-[#161B26] hover:bg-[#2a3142] text-[#FAF8F5] transition-colors rounded-sm whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>Launch Official GMVTPS Portal (gmvtps.in)</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href={`mailto:${GMVTPS_EMAIL}`}
              className="inline-flex items-center justify-center gap-2 px-4 py-3 text-[13.5px] font-medium text-[#161B26] hover:text-[#C84B31] transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <Mail className="w-4 h-4" aria-hidden="true" />
              <span className="font-mono text-[13px]">{GMVTPS_EMAIL}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
