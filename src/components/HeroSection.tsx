import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { HERO_LAB_STATIONS, type LabStationId } from '../lib/config';
import type { SiteSettings } from '../types/robotics';

gsap.registerPlugin(ScrollTrigger);

const LazyLabScene = lazy(() =>
  import('../three/LabScene').then((mod) => ({ default: mod.LabScene })),
);

interface HeroSectionProps {
  settings: SiteSettings;
  activeStation: LabStationId;
  onSelectStation: (station: LabStationId) => void;
  onNavigate: (sectionId: string) => void;
  onSceneReady?: () => void;
}

export function HeroSection({
  settings,
  activeStation,
  onSelectStation,
  onNavigate,
  onSceneReady,
}: HeroSectionProps) {
  const runwayRef = useRef<HTMLElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Scroll-driven 5-station camera walkthrough via GSAP ScrollTrigger (never traps scroll)
  useEffect(() => {
    const el = runwayRef.current;
    if (!el || reducedMotion) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
      const trigger = ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          const idx = Math.min(
            HERO_LAB_STATIONS.length - 1,
            Math.max(0, Math.floor(p * HERO_LAB_STATIONS.length)),
          );
          const nextStation = HERO_LAB_STATIONS[idx].id;
          onSelectStation(nextStation);
        },
      });
      return () => trigger.kill();
    });

    return () => mm.revert();
  }, [onSelectStation, reducedMotion]);

  const handleStationClick = useCallback(
    (stationId: LabStationId) => {
      onSelectStation(stationId);
      const el = runwayRef.current;
      if (!el || reducedMotion || window.innerWidth < 1024) return;
      const stationIndex = HERO_LAB_STATIONS.findIndex((s) => s.id === stationId);
      if (stationIndex < 0) return;
      const scrollableSpan = Math.max(el.offsetHeight - window.innerHeight, 0);
      if (scrollableSpan <= 0) return;
      const bandCenter = (stationIndex + 0.5) / HERO_LAB_STATIONS.length;
      const targetY =
        el.offsetTop +
        (stationIndex === 0 ? 0 : Math.min(scrollableSpan, scrollableSpan * bandCenter));
      window.scrollTo({ top: targetY, behavior: 'smooth' });
    },
    [onSelectStation, reducedMotion],
  );

  const activeMeta =
    HERO_LAB_STATIONS.find((s) => s.id === activeStation) ?? HERO_LAB_STATIONS[0];
  const isEntrance = activeStation === 'entrance';

  return (
    <section
      id="home"
      ref={runwayRef}
      className={`relative w-full overflow-x-clip border-b border-[#1B2B3B] bg-[#05080D] ${
        reducedMotion ? 'min-h-[720px] h-screen' : 'min-h-[720px] h-screen lg:h-[260vh]'
      }`}
    >
      <div className="sticky top-0 h-screen min-h-[720px] w-full overflow-hidden">
        {/* Lazy-loaded React Three Fiber 3D Laboratory */}
        <div className="absolute inset-0 z-0">
          <Suspense
            fallback={
              <div className="h-full w-full bg-[#05080D]">
                <img
                  src="/src/assets/images/hero_robotics_lab_overview_1796388789576.jpg"
                  alt="Robotics Society of Varendra University Engineering Laboratory"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover opacity-40"
                />
              </div>
            }
          >
            <LazyLabScene
              activeStation={activeStation}
              onSelectStation={handleStationClick}
              onNavigateSection={onNavigate}
              onSceneReady={onSceneReady}
            />
          </Suspense>
        </div>

        {/* Editorial Typography & Station Readout */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1360px] flex-col justify-center px-5 pt-16 pb-32 lg:px-8">
          <div className="max-w-2xl transition-all duration-300">
            <p className="font-mono-tech text-[11px] tracking-[0.14em] text-[#A1AFBD] sm:text-xs">
              <span>{settings.institution.toUpperCase()}</span>
              <span className="mx-2 text-[#1B2B3B]" aria-hidden="true">
                /
              </span>
              <span>{settings.location.toUpperCase()}</span>
              <span className="mx-2 text-[#1B2B3B]" aria-hidden="true">
                /
              </span>
              <span className="text-[#00D9FF]">
                STATION {activeMeta.index}: {activeMeta.name.toUpperCase()}
              </span>
            </p>

            {isEntrance ? (
              <>
                <h1 className="mt-5 font-display text-4xl font-bold leading-[0.98] tracking-tight text-[#F5F8FC] sm:text-6xl lg:text-7xl">
                  ROBOTICS
                  <br />
                  SOCIETY
                  <span className="mt-2 block text-lg font-medium tracking-[0.18em] text-[#A1AFBD] sm:text-2xl">
                    OF {settings.institution.toUpperCase()}
                  </span>
                </h1>

                <p className="mt-6 font-display text-base font-semibold tracking-wide text-[#00D9FF] sm:text-lg">
                  {settings.heroTagline}
                </p>

                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                  {settings.heroSubtitle}
                </p>

                <div className="pointer-events-auto mt-8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded bg-[#00D9FF] px-6 py-3 text-xs font-semibold tracking-wider text-[#05080D] transition-all duration-200 hover:bg-[#3CE4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F8FC]"
                  >
                    <span>EXPLORE OUR WORLD</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('join')}
                    className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded border border-[#1B2B3B] bg-[#090F18]/90 px-6 py-3 text-xs font-semibold tracking-wider text-[#F5F8FC] transition-all duration-200 hover:border-[#00D9FF] hover:text-[#00D9FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
                  >
                    <span>BECOME A MEMBER</span>
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </button>
                </div>
              </>
            ) : (
              <div className="pointer-events-auto mt-5 max-w-lg rounded-lg border border-[#1B2B3B] bg-[#05080D]/80 p-6">
                <p className="font-mono-tech text-xs text-[#00D9FF]">
                  LAB WALKTHROUGH · {activeMeta.index} / 05
                </p>
                <h2 className="mt-2 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-4xl">
                  {activeMeta.name}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                  {activeMeta.subtitle}
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate(activeMeta.targetSection)}
                    className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2.5 text-xs font-semibold text-[#05080D] hover:bg-[#3CE4FF]"
                  >
                    <span>{activeMeta.targetLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleStationClick('entrance')}
                    className="rounded border border-[#1B2B3B] px-4 py-2.5 text-xs font-medium text-[#F5F8FC] hover:border-[#00D9FF] hover:text-[#00D9FF]"
                  >
                    Back to Hero View
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Bottom 5-Station Lab Camera Navigation Bar + Skip Link */}
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-20 mx-auto flex max-w-[1360px] flex-col gap-3 px-5 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div
            className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto rounded border border-[#1B2B3B] bg-[#05080D]/90 p-1.5"
            role="tablist"
            aria-label="3D Laboratory Camera Stations"
          >
            {HERO_LAB_STATIONS.map((station) => {
              const selected = station.id === activeStation;
              return (
                <button
                  key={station.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleStationClick(station.id)}
                  className={`shrink-0 rounded px-3 py-1.5 font-mono-tech text-[11px] tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] ${
                    selected
                      ? 'bg-[#00D9FF] font-semibold text-[#05080D]'
                      : 'text-[#A1AFBD] hover:bg-[#101A27] hover:text-[#F5F8FC]'
                  }`}
                >
                  {station.index} · {station.name}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => onNavigate('about')}
            aria-label="Skip 3D Walkthrough and scroll to About section"
            className="pointer-events-auto inline-flex items-center gap-2 self-end font-mono-tech text-[11px] tracking-widest text-[#A1AFBD] transition-colors hover:text-[#00D9FF] lg:self-auto"
          >
            <span>{isEntrance ? 'SCROLL TO EXPLORE' : 'SKIP TO ABOUT'}</span>
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
          </button>
        </div>
      </div>
    </section>
  );
}
