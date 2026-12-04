import { useCallback, useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { api } from './lib/api';
import { HERO_LAB_STATIONS, type LabStationId } from './lib/config';
import type { PublicBootstrapPayload, TechDomain } from './types/robotics';
import { Navbar } from './components/Navbar';
import { LoadingSequence } from './components/LoadingSequence';
import { HeroSection } from './components/HeroSection';
import { AboutAndDomains } from './components/AboutAndDomains';
import { ProjectsAndAchievements } from './components/ProjectsAndAchievements';
import { EventsAndGallery } from './components/EventsAndGallery';
import { PeopleDirectory } from './components/PeopleDirectory';
import { JoinAndContact } from './components/JoinAndContact';
import { AdminDashboard } from './components/AdminDashboard';

gsap.registerPlugin(ScrollTrigger);

function mapDomainStationToLabStation(
  station: TechDomain['stationFocus'] | LabStationId,
): LabStationId {
  switch (station) {
    case 'workbench':
      return 'electronics';
    case 'arm':
      return 'assembly';
    case 'humanoid':
    case 'rover':
      return 'prototype';
    case 'entrance':
    case 'electronics':
    case 'assembly':
    case 'prototype':
    case 'control':
      return station;
    default:
      return 'entrance';
  }
}

export default function App() {
  const [data, setData] = useState<PublicBootstrapPayload | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [sceneReady, setSceneReady] = useState(false);
  const [loaderDone, setLoaderDone] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('home');
  const [activeLabStation, setActiveLabStation] = useState<LabStationId>('entrance');
  const [adminOpen, setAdminOpen] = useState(false);

  const fetchPublicData = useCallback(async () => {
    try {
      const payload = await api.getPublicBootstrap();
      setData(payload);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load society data.');
    }
  }, []);

  useEffect(() => {
    fetchPublicData();
  }, [fetchPublicData]);

  // Safety timeout so loading overlay never stalls if lazy 3D chunk takes long
  useEffect(() => {
    if (!data || sceneReady) return;
    const timer = window.setTimeout(() => setSceneReady(true), 2500);
    return () => window.clearTimeout(timer);
  }, [data, sceneReady]);

  // Lenis smooth scrolling + IntersectionObserver active nav tracking
  useEffect(() => {
    if (adminOpen || !data) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let lenis: Lenis | null = null;
    let rafId = 0;

    if (!prefersReducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
      });
      const raf = (time: number) => {
        lenis?.raf(time);
        ScrollTrigger.update();
        rafId = requestAnimationFrame(raf);
      };
      rafId = requestAnimationFrame(raf);
    }

    const sectionIds = [
      'home',
      'about',
      'domains',
      'projects',
      'achievements',
      'events',
      'gallery',
      'committee',
      'mentors',
      'members',
      'join',
      'contact',
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        }
      },
      { rootMargin: '-40% 0px -45% 0px' },
    );

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      cancelAnimationFrame(rafId);
      lenis?.destroy();
      observer.disconnect();
    };
  }, [adminOpen, data]);

  const navigateToSection = useCallback((sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleInspectDomainInLab = useCallback(
    (station: TechDomain['stationFocus'] | LabStationId) => {
      const mapped = mapDomainStationToLabStation(station);
      setActiveLabStation(mapped);

      const homeEl = document.getElementById('home');
      const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (homeEl && !prefersReducedMotion && window.innerWidth >= 1024) {
        const idx = HERO_LAB_STATIONS.findIndex((s) => s.id === mapped);
        const span = Math.max(homeEl.offsetHeight - window.innerHeight, 0);
        if (idx >= 0 && span > 0) {
          const bandCenter = (idx + 0.5) / HERO_LAB_STATIONS.length;
          const targetY = homeEl.offsetTop + (idx === 0 ? 0 : span * bandCenter);
          window.scrollTo({ top: targetY, behavior: 'smooth' });
          return;
        }
      }
      navigateToSection('home');
    },
    [navigateToSection],
  );

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setLoaderDone(true);
  }, []);

  const loadingProgress = (data ? 55 : 20) + (sceneReady ? 45 : 0);

  if (loadError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#05080D] p-6 text-center text-[#F5F8FC]">
        <h1 className="font-display text-2xl font-bold">
          Robotics Society of Varendra University
        </h1>
        <p className="mt-3 max-w-md text-sm text-[#A1AFBD]">{loadError}</p>
        <button
          type="button"
          onClick={fetchPublicData}
          className="mt-6 rounded bg-[#00D9FF] px-5 py-2.5 text-xs font-semibold text-[#05080D]"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#05080D] text-[#F5F8FC]">
      {!loaderDone && (
        <LoadingSequence
          progress={loadingProgress}
          ready={Boolean(data && sceneReady)}
          onComplete={handleLoaderComplete}
        />
      )}

      {data && (
        <>
          <Navbar
            activeSection={activeSection}
            onNavigate={navigateToSection}
            onOpenAdmin={() => setAdminOpen(true)}
          />

          <main>
            <HeroSection
              settings={data.settings}
              activeStation={activeLabStation}
              onSelectStation={setActiveLabStation}
              onNavigate={navigateToSection}
              onSceneReady={handleSceneReady}
            />

            <AboutAndDomains
              settings={data.settings}
              domains={data.domains}
              onInspectInLab={handleInspectDomainInLab}
            />

            <ProjectsAndAchievements
              projects={data.projects}
              achievements={data.achievements}
            />

            <EventsAndGallery
              events={data.events}
              gallery={data.gallery}
              onRefreshPublic={fetchPublicData}
            />

            <PeopleDirectory
              sessions={data.committeeSessions}
              committeeMembers={data.committeeMembers}
              mentors={data.mentors}
              members={data.members}
            />

            <JoinAndContact
              settings={data.settings}
              domains={data.domains}
              onNavigate={navigateToSection}
              onOpenAdmin={() => setAdminOpen(true)}
            />
          </main>

          {adminOpen && (
            <AdminDashboard
              onClose={() => setAdminOpen(false)}
              onPublicDataChanged={fetchPublicData}
            />
          )}
        </>
      )}
    </div>
  );
}
