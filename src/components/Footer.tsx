interface FooterProps {
  onSelectZonePreset: (presetId: string) => void;
  onSelectUtilityLink: (title: string) => void;
  onNavigateHeal: () => void;
  onNavigateHomeSection?: (hash: string) => void;
}

const ZONE_LINKS = [
  { label: 'Kutch & Salt Desert', presetId: 'rann-crafts-4d' },
  { label: 'Saurashtra & Arabian Coast', presetId: 'ahm-diu-7d' },
  { label: 'Central & UNESCO Stepwells', presetId: 'heritage-stepwells-4d' },
  { label: 'South, Narmada & Dang Hills', presetId: 'narmada-monsoon-4d' },
] as const;

const B2G_LINKS = [
  'MICE & Conventions',
  'Destination Weddings',
  'Heal in Gujarat ↗',
  'Investor Policies',
  'Governance & Tourism Board',
] as const;

export function Footer({
  onSelectZonePreset,
  onSelectUtilityLink,
  onNavigateHeal,
  onNavigateHomeSection,
}: FooterProps) {
  const handleSectionLink = (e: React.MouseEvent<HTMLAnchorElement>, hash: string) => {
    if (!onNavigateHomeSection) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateHomeSection(hash);
  };

  const handleHealClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    onNavigateHeal();
  };

  return (
    <footer className="bg-[#14171F] text-[#FAF8F5] pt-16 pb-28 md:pb-14">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 xl:px-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-14 border-b border-white/12">
          <div className="lg:col-span-5 space-y-4">
            <div className="font-display text-[36px] font-medium leading-none tracking-[-0.03em]">
              Gujarat
            </div>
            <p className="text-[14px] leading-[1.65] text-[#FAF8F5]/68 max-w-[40ch]">
              Four UNESCO heritage sites, the world’s only wild Asiatic lions, white salt
              horizons, and 1,600 kilometres of unbroken Arabian Sea coastline.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#FAF8F5]/55">
              Plan
            </h3>
            <ul className="space-y-2 text-[14px] text-[#FAF8F5]/82">
              <li>
                <a
                  href="/#explore"
                  onClick={(e) => handleSectionLink(e, '#explore')}
                  className="hover:text-white transition-colors"
                >
                  Explore by Mood
                </a>
              </li>
              <li>
                <a
                  href="/#road-trips"
                  onClick={(e) => handleSectionLink(e, '#road-trips')}
                  className="hover:text-white transition-colors"
                >
                  Road-Trip Studio
                </a>
              </li>
              <li>
                <a
                  href="/#experiences"
                  onClick={(e) => handleSectionLink(e, '#experiences')}
                  className="hover:text-white transition-colors"
                >
                  Rann Utsav Spotlight
                </a>
              </li>
              <li>
                <a
                  href="/#permits"
                  onClick={(e) => handleSectionLink(e, '#permits')}
                  className="hover:text-white transition-colors"
                >
                  Fast-Pass Permits
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#FAF8F5]/55">
              Four Geographic Zones
            </h3>
            <ul className="space-y-2 text-[14px] text-[#FAF8F5]/82">
              {ZONE_LINKS.map((zone) => (
                <li key={zone.label}>
                  <button
                    type="button"
                    onClick={() => onSelectZonePreset(zone.presetId)}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    {zone.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Dedicated quarantined B2G / Governance column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold tracking-[0.04em] text-[#FAF8F5]/55">
              Trade &amp; Governance
            </h3>
            <ul className="space-y-2 text-[13.5px] text-[#FAF8F5]/70">
              {B2G_LINKS.map((label) => (
                <li key={label}>
                  {label === 'Heal in Gujarat ↗' ? (
                    <a
                      href="/heal"
                      onClick={handleHealClick}
                      className="text-[#FAF8F5]/90 hover:text-white transition-colors text-left cursor-pointer"
                    >
                      {label}
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onSelectUtilityLink(label)}
                      className="hover:text-white transition-colors text-left cursor-pointer"
                    >
                      {label}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-[12px] text-[#FAF8F5]/50">
          <span>© 2026 Gujarat Tourism Editorial Guide</span>
          <span>Permits &amp; schedules link directly to official state portals.</span>
        </div>
      </div>
    </footer>
  );
}
