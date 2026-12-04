import { useState } from 'react';
import { ArrowRight, Compass, Cpu, Eye, Layers, Radio, Wrench, X } from 'lucide-react';
import type { SiteSettings, TechDomain } from '../types/robotics';
import { SafeImage } from './SafeImage';

interface AboutAndDomainsProps {
  settings: SiteSettings;
  domains: TechDomain[];
  onInspectInLab: (station: TechDomain['stationFocus']) => void;
}

function DomainEmblem({ index }: { index: string }) {
  const num = Number(index);
  if (num % 4 === 1) return <Cpu className="h-5 w-5 text-[#00D9FF]" />;
  if (num % 4 === 2) return <Eye className="h-5 w-5 text-[#00D9FF]" />;
  if (num % 4 === 3) return <Radio className="h-5 w-5 text-[#00D9FF]" />;
  return <Wrench className="h-5 w-5 text-[#00D9FF]" />;
}

export function AboutAndDomains({ settings, domains, onInspectInLab }: AboutAndDomainsProps) {
  const [selectedDomain, setSelectedDomain] = useState<TechDomain | null>(null);

  return (
    <>
      {/* ABOUT THE SOCIETY */}
      <section id="about" className="border-b border-[#1B2B3B] bg-[#05080D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-between">
              <div>
                <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                  01. ABOUT THE SOCIETY
                </p>
                <h2 className="mt-4 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                  {settings.aboutHeading}
                </h2>
                <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#A1AFBD] sm:text-lg">
                  {settings.aboutUs}
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 gap-8 border-t border-[#1B2B3B] pt-8 sm:grid-cols-2">
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F5F8FC]">Our Mission</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1AFBD]">{settings.mission}</p>
                </div>
                <div>
                  <h3 className="font-display text-base font-semibold text-[#F5F8FC]">Our Vision</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#A1AFBD]">{settings.vision}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="relative h-full min-h-[380px] overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]">
                <SafeImage
                  src="/src/assets/images/hero_robotics_lab_overview_1796388789576.jpg"
                  alt="Robotics Society of Varendra University laboratory environment"
                  className="h-full w-full object-cover"
                  fallbackTitle="Varendra University Robotics Laboratory"
                  fallbackSubtitle="Rajshahi, Bangladesh"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#05080D]/90 via-[#05080D]/40 to-transparent p-6">
                  <p className="font-mono-tech text-xs text-[#00D9FF]">
                    {settings.institution} · {settings.location}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* What We Do & Community Split */}
          <div className="mt-16 grid grid-cols-1 gap-10 border-t border-[#1B2B3B] pt-12 md:grid-cols-2">
            <div>
              <p className="font-mono-tech text-xs text-[#A1AFBD]">OPERATIONAL FOCUS</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#F5F8FC]">What We Do</h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                {settings.whatWeDo}
              </p>
            </div>
            <div>
              <p className="font-mono-tech text-xs text-[#A1AFBD]">OPEN COLLABORATION</p>
              <h3 className="mt-2 font-display text-2xl font-semibold text-[#F5F8FC]">Our Community</h3>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                {settings.communityStatement}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* TECHNOLOGY DOMAINS */}
      <section id="domains" className="border-b border-[#1B2B3B] bg-[#090F18] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-[#1B2B3B] pb-10 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                02. RESEARCH DIVISIONS
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                EXPLORE THE FRONTIERS OF TECHNOLOGY.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#A1AFBD]">
              Ten specialized engineering tracks inside our laboratory—click any division to inspect its technical stack or focus its station in the 3D lab.
            </p>
          </div>

          <div className="mt-10 divide-y divide-[#1B2B3B] border-b border-[#1B2B3B]">
            {domains.map((domain) => (
              <div
                key={domain.id}
                onClick={() => setSelectedDomain(domain)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedDomain(domain);
                  }
                }}
                className="group grid cursor-pointer grid-cols-1 gap-4 py-6 transition-colors hover:bg-[#101A27]/60 px-4 -mx-4 rounded lg:grid-cols-12 lg:items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
              >
                <div className="flex items-center gap-4 lg:col-span-4">
                  <span className="font-mono-tech text-xs text-[#A1AFBD]">{domain.index}</span>
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-[#1B2B3B] bg-[#05080D] transition-colors group-hover:border-[#00D9FF]/60">
                    <DomainEmblem index={domain.index} />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-[#F5F8FC] transition-colors group-hover:text-[#00D9FF]">
                      {domain.name}
                    </h3>
                    <p className="font-mono-tech text-[11px] text-[#A1AFBD]">{domain.division}</p>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[#A1AFBD] lg:col-span-5">
                  {domain.description}
                </p>

                <div className="flex items-center justify-between gap-4 lg:col-span-3 lg:justify-end">
                  <span className="font-mono-tech text-xs text-[#A1AFBD] truncate">
                    {domain.technologies.slice(0, 2).join(' · ')}
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#00D9FF] transition-transform duration-200 group-hover:translate-x-1" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Domain Detail Modal */}
      {selectedDomain && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="domain-modal-title"
          onClick={() => setSelectedDomain(null)}
        >
          <div
            className="w-full max-w-xl rounded-lg border border-[#1B2B3B] bg-[#090F18] p-6 sm:p-8"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono-tech text-xs text-[#00D9FF]">
                  DIVISION {selectedDomain.index} · {selectedDomain.division}
                </p>
                <h3
                  id="domain-modal-title"
                  className="mt-2 font-display text-2xl font-bold text-[#F5F8FC]"
                >
                  {selectedDomain.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDomain(null)}
                aria-label="Close division details"
                className="rounded border border-[#1B2B3B] p-2 text-[#A1AFBD] hover:text-[#F5F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
              {selectedDomain.description}
            </p>

            <div className="mt-6 border-t border-[#1B2B3B] pt-5">
              <p className="font-mono-tech text-xs text-[#A1AFBD]">PRIMARY FOCUS</p>
              <p className="mt-1 flex items-center gap-2 text-sm font-medium text-[#F5F8FC]">
                <Layers className="h-4 w-4 text-[#00D9FF]" />
                <span>{selectedDomain.focusArea}</span>
              </p>
            </div>

            <div className="mt-5">
              <p className="font-mono-tech text-xs text-[#A1AFBD]">CORE TECHNOLOGIES</p>
              <p className="mt-1.5 text-sm text-[#F5F8FC]">
                {selectedDomain.technologies.join(' · ')}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-[#1B2B3B] pt-5">
              <button
                type="button"
                onClick={() => {
                  const st = selectedDomain.stationFocus;
                  setSelectedDomain(null);
                  onInspectInLab(st);
                }}
                className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D] hover:bg-[#3CE4FF]"
              >
                <Compass className="h-3.5 w-3.5" />
                <span>Inspect Station in 3D Lab</span>
              </button>
              <button
                type="button"
                onClick={() => setSelectedDomain(null)}
                className="rounded border border-[#1B2B3B] px-4 py-2 text-xs font-medium text-[#F5F8FC] hover:bg-[#101A27]"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
