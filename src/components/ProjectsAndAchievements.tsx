import { useMemo, useState } from 'react';
import { ArrowRight, Award, ExternalLink, Github, X } from 'lucide-react';
import type { AchievementItem, ProjectItem } from '../types/robotics';
import { SafeImage } from './SafeImage';

interface ProjectsAndAchievementsProps {
  projects: ProjectItem[];
  achievements: AchievementItem[];
}

export function ProjectsAndAchievements({
  projects,
  achievements,
}: ProjectsAndAchievementsProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [activeAchievement, setActiveAchievement] = useState<AchievementItem | null>(null);

  const categories = useMemo(() => {
    const set = new Set(projects.map((p) => p.category));
    return ['All', ...Array.from(set)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  const leadProject = filteredProjects[0] || null;
  const secondaryProjects = filteredProjects.slice(1);

  return (
    <>
      {/* PROJECT SHOWCASE */}
      <section id="projects" className="border-b border-[#1B2B3B] bg-[#05080D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-[#1B2B3B] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                03. ENGINEERING PORTFOLIO
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                BUILT BY OUR INNOVATORS.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter projects by category">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                        : 'border border-[#1B2B3B] bg-[#090F18] text-[#A1AFBD] hover:text-[#F5F8FC]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="mt-12 rounded-lg border border-[#1B2B3B] bg-[#090F18] p-12 text-center">
              <p className="font-display text-lg font-semibold text-[#F5F8FC]">
                No published projects match this filter yet.
              </p>
              <p className="mt-2 text-sm text-[#A1AFBD]">
                Administrators can add and publish robotics projects from the Admin Portal.
              </p>
            </div>
          ) : (
            <div className="mt-12 space-y-10">
              {/* Featured Lead Project Asymmetric Split */}
              {leadProject && (
                <article
                  onClick={() => {
                    setActiveProject(leadProject);
                    setActiveGalleryIndex(0);
                  }}
                  className="group grid cursor-pointer grid-cols-1 overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] transition-colors hover:border-[#00D9FF]/50 lg:grid-cols-12 lg:items-stretch"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#101A27] lg:col-span-7 lg:aspect-auto lg:min-h-[380px]">
                    <SafeImage
                      src={leadProject.coverImage}
                      alt={leadProject.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={leadProject.title}
                      fallbackSubtitle={leadProject.category}
                    />
                  </div>
                  <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-5">
                    <div>
                      <p className="font-mono-tech text-xs text-[#A1AFBD]">
                        <span className="text-[#00D9FF]">{leadProject.category}</span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span>{leadProject.status}</span>
                      </p>
                      <h3 className="mt-3 font-display text-2xl font-bold text-[#F5F8FC] sm:text-3xl">
                        {leadProject.title}
                      </h3>
                      <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                        {leadProject.summary}
                      </p>
                      <p className="mt-5 font-mono-tech text-xs text-[#A1AFBD]">
                        {leadProject.technologies.join(' · ')}
                      </p>
                    </div>

                    <div className="mt-8 flex items-center justify-between border-t border-[#1B2B3B] pt-5">
                      <span className="text-xs font-medium text-[#F5F8FC]">
                        Inspect Blueprint &amp; Gallery
                      </span>
                      <ArrowRight className="h-4 w-4 text-[#00D9FF] transition-transform duration-200 group-hover:translate-x-1" />
                    </div>
                  </div>
                </article>
              )}

              {/* Secondary Projects Grid */}
              {secondaryProjects.length > 0 && (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
                  {secondaryProjects.map((proj) => (
                    <article
                      key={proj.id}
                      onClick={() => {
                        setActiveProject(proj);
                        setActiveGalleryIndex(0);
                      }}
                      className="group flex cursor-pointer flex-col overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] transition-colors hover:border-[#00D9FF]/50"
                    >
                      <div className="aspect-[4/3] overflow-hidden bg-[#101A27]">
                        <SafeImage
                          src={proj.coverImage}
                          alt={proj.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                          fallbackTitle={proj.title}
                          fallbackSubtitle={proj.category}
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-6">
                        <div>
                          <p className="font-mono-tech text-[11px] text-[#A1AFBD]">
                            <span className="text-[#00D9FF]">{proj.category}</span>
                            <span className="mx-2" aria-hidden="true">
                              ·
                            </span>
                            <span>{proj.status}</span>
                          </p>
                          <h3 className="mt-2 font-display text-xl font-semibold text-[#F5F8FC] group-hover:text-[#00D9FF] transition-colors">
                            {proj.title}
                          </h3>
                          <p className="mt-2.5 text-sm leading-relaxed text-[#A1AFBD]">
                            {proj.summary}
                          </p>
                        </div>
                        <div className="mt-6 flex items-center justify-between border-t border-[#1B2B3B] pt-4">
                          <span className="font-mono-tech text-[11px] text-[#A1AFBD] truncate">
                            {proj.technologies.slice(0, 3).join(' · ')}
                          </span>
                          <ArrowRight className="h-4 w-4 shrink-0 text-[#00D9FF] transition-transform duration-200 group-hover:translate-x-1" />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </section>

      {/* ACHIEVEMENTS & COMPETITIONS */}
      <section id="achievements" className="border-b border-[#1B2B3B] bg-[#090F18] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-[#1B2B3B] pb-10 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                04. COMPETITIONS &amp; MILESTONES
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                OUR JOURNEY OF INNOVATION.
              </h2>
            </div>
            <p className="max-w-md text-sm text-[#A1AFBD]">
              Verified robotics competitions, technical exhibitions, and institutional milestones documented with certificates and participating rosters.
            </p>
          </div>

          <div className="mt-12 space-y-8">
            {achievements.map((item, idx) => (
              <div
                key={item.id}
                onClick={() => setActiveAchievement(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setActiveAchievement(item);
                  }
                }}
                className="group grid cursor-pointer grid-cols-1 gap-6 rounded-lg border border-[#1B2B3B] bg-[#05080D] p-6 transition-colors hover:border-[#00D9FF]/50 lg:grid-cols-12 lg:items-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
              >
                <div className="lg:col-span-3">
                  <p className="font-mono-tech text-xs text-[#00D9FF]">
                    {String(idx + 1).padStart(2, '0')} · {item.date}
                  </p>
                  <p className="mt-1 font-mono-tech text-xs text-[#A1AFBD]">{item.category}</p>
                  <p className="mt-3 text-sm font-medium text-[#F5F8FC]">{item.awardDetails}</p>
                </div>

                <div className="lg:col-span-6">
                  <p className="font-mono-tech text-xs text-[#A1AFBD]">{item.eventName}</p>
                  <h3 className="mt-1.5 font-display text-xl font-bold text-[#F5F8FC] group-hover:text-[#00D9FF] transition-colors sm:text-2xl">
                    {item.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#A1AFBD]">
                    {item.description}
                  </p>
                  <p className="mt-3 font-mono-tech text-xs text-[#A1AFBD]">
                    Team: {item.participatingMembers.join(', ')}
                  </p>
                </div>

                <div className="aspect-[16/10] overflow-hidden rounded border border-[#1B2B3B] bg-[#101A27] lg:col-span-3">
                  <SafeImage
                    src={item.photoUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={item.eventName}
                    fallbackSubtitle={item.awardDetails}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/90 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="my-8 w-full max-w-4xl overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#101A27]">
              <SafeImage
                src={
                  activeProject.galleryImages[activeGalleryIndex] || activeProject.coverImage
                }
                alt={activeProject.title}
                className="h-full w-full object-cover"
                fallbackTitle={activeProject.title}
              />
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="absolute right-4 top-4 rounded border border-[#1B2B3B] bg-[#05080D]/90 p-2 text-[#F5F8FC] hover:border-[#00D9FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {activeProject.galleryImages.length > 1 && (
              <div className="flex gap-2 border-b border-[#1B2B3B] bg-[#05080D] px-6 py-3 overflow-x-auto">
                {activeProject.galleryImages.map((img, i) => (
                  <button
                    key={img + i}
                    type="button"
                    onClick={() => setActiveGalleryIndex(i)}
                    className={`h-14 w-20 shrink-0 overflow-hidden rounded border transition-colors ${
                      activeGalleryIndex === i ? 'border-[#00D9FF]' : 'border-[#1B2B3B] opacity-60 hover:opacity-100'
                    }`}
                  >
                    <SafeImage src={img} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            <div className="p-6 sm:p-8">
              <p className="font-mono-tech text-xs text-[#00D9FF]">
                {activeProject.category} · {activeProject.status}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F8FC] sm:text-3xl">
                {activeProject.title}
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                {activeProject.description}
              </p>

              <div className="mt-6 grid grid-cols-1 gap-6 border-t border-[#1B2B3B] pt-6 sm:grid-cols-2">
                <div>
                  <p className="font-mono-tech text-xs text-[#A1AFBD]">TECHNOLOGIES</p>
                  <p className="mt-1.5 text-sm text-[#F5F8FC]">
                    {activeProject.technologies.join(' · ')}
                  </p>
                </div>
                <div>
                  <p className="font-mono-tech text-xs text-[#A1AFBD]">TEAM MEMBERS</p>
                  <p className="mt-1.5 text-sm text-[#F5F8FC]">
                    {activeProject.teamMembers.join(', ')}
                  </p>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-[#1B2B3B] pt-6">
                <div className="flex flex-wrap gap-3">
                  {activeProject.githubUrl && (
                    <a
                      href={activeProject.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded border border-[#1B2B3B] bg-[#101A27] px-4 py-2 text-xs font-medium text-[#F5F8FC] hover:border-[#00D9FF]"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub Repository</span>
                    </a>
                  )}
                  {activeProject.demoUrl && (
                    <a
                      href={activeProject.demoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D] hover:bg-[#3CE4FF]"
                    >
                      <ExternalLink className="h-4 w-4" />
                      <span>Live Demonstration</span>
                    </a>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => setActiveProject(null)}
                  className="rounded border border-[#1B2B3B] px-4 py-2 text-xs font-medium text-[#A1AFBD] hover:text-[#F5F8FC]"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Achievement Detail Modal */}
      {activeAchievement && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/90 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveAchievement(null)}
        >
          <div
            className="my-8 w-full max-w-2xl overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/9] bg-[#101A27]">
              <SafeImage
                src={activeAchievement.photoUrl}
                alt={activeAchievement.title}
                className="h-full w-full object-cover"
                fallbackTitle={activeAchievement.eventName}
              />
              <button
                type="button"
                onClick={() => setActiveAchievement(null)}
                aria-label="Close achievement details"
                className="absolute right-4 top-4 rounded border border-[#1B2B3B] bg-[#05080D]/90 p-2 text-[#F5F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-6 sm:p-8">
              <p className="font-mono-tech text-xs text-[#00D9FF]">
                {activeAchievement.eventName} · {activeAchievement.date}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F8FC]">
                {activeAchievement.title}
              </h3>
              <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-[#F5F8FC]">
                <Award className="h-4 w-4 text-[#00D9FF]" />
                <span>{activeAchievement.awardDetails}</span>
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD]">
                {activeAchievement.description}
              </p>
              <div className="mt-6 border-t border-[#1B2B3B] pt-4">
                <p className="font-mono-tech text-xs text-[#A1AFBD]">PARTICIPATING MEMBERS</p>
                <p className="mt-1 text-sm text-[#F5F8FC]">
                  {activeAchievement.participatingMembers.join(', ')}
                </p>
              </div>
              {activeAchievement.certificateUrl && (
                <div className="mt-6">
                  <a
                    href={activeAchievement.certificateUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold text-[#05080D]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>View Verified Certificate</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
