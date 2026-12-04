import { useMemo, useState } from 'react';
import { ArrowUpRight, Github, Globe, Linkedin, Mail, Search, X } from 'lucide-react';
import type {
  CommitteeMember,
  CommitteeSession,
  GeneralMember,
  MentorItem,
} from '../types/robotics';
import { SafeImage } from './SafeImage';

interface PeopleDirectoryProps {
  sessions: CommitteeSession[];
  committeeMembers: CommitteeMember[];
  mentors: MentorItem[];
  members: GeneralMember[];
}

export function PeopleDirectory({
  sessions,
  committeeMembers,
  mentors,
  members,
}: PeopleDirectoryProps) {
  const defaultSessionId = useMemo(() => {
    const current = sessions.find((s) => s.isCurrent);
    return current?.id || sessions[0]?.id || '';
  }, [sessions]);

  const [selectedSessionId, setSelectedSessionId] = useState<string>(defaultSessionId);
  const activeSessionId = sessions.some((s) => s.id === selectedSessionId)
    ? selectedSessionId
    : defaultSessionId;

  const [activeCommitteeMember, setActiveCommitteeMember] = useState<CommitteeMember | null>(null);
  const [activeMentor, setActiveMentor] = useState<MentorItem | null>(null);
  const [activeGeneralMember, setActiveGeneralMember] = useState<GeneralMember | null>(null);

  const [memberSearch, setMemberSearch] = useState('');
  const [memberCategory, setMemberCategory] = useState('All');

  const sessionMembers = useMemo(() => {
    return committeeMembers.filter((m) => m.sessionId === activeSessionId);
  }, [committeeMembers, activeSessionId]);

  const featuredLeads = useMemo(
    () => sessionMembers.filter((m) => m.isFeaturedLead),
    [sessionMembers],
  );
  const executiveRoster = useMemo(
    () => sessionMembers.filter((m) => !m.isFeaturedLead),
    [sessionMembers],
  );

  const memberCategories = useMemo(() => {
    const set = new Set(members.map((m) => m.membershipCategory));
    return ['All', ...Array.from(set)];
  }, [members]);

  const filteredMembers = useMemo(() => {
    const q = memberSearch.trim().toLowerCase();
    return members.filter((m) => {
      const catOk = memberCategory === 'All' || m.membershipCategory === memberCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        m.fullName.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.areasOfInterest.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [members, memberSearch, memberCategory]);

  return (
    <>
      {/* EXECUTIVE COMMITTEE */}
      <section id="committee" className="border-b border-[#1B2B3B] bg-[#05080D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-[#1B2B3B] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                07. EXECUTIVE COMMITTEE
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                THE PEOPLE BEHIND THE MACHINES.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                Meet the dedicated individuals leading our society, organizing initiatives, and building a stronger robotics community.
              </p>
            </div>

            {/* Committee Term / Session Switcher */}
            <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Committee sessions">
              {sessions.map((s) => {
                const active = s.id === activeSessionId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedSessionId(s.id)}
                    className={`whitespace-nowrap shrink-0 rounded px-3.5 py-2 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                        : 'border border-[#1B2B3B] bg-[#090F18] text-[#A1AFBD] hover:text-[#F5F8FC]'
                    }`}
                  >
                    {s.yearLabel}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Major Leadership Tier */}
          {featuredLeads.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
              {featuredLeads.map((person) => (
                <article
                  key={person.id}
                  onClick={() => setActiveCommitteeMember(person)}
                  className="group cursor-pointer overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] transition-all duration-300 hover:-translate-y-1 hover:border-[#00D9FF]/60"
                >
                  <div className="aspect-[3/4] overflow-hidden bg-[#101A27]">
                    <SafeImage
                      src={person.photoUrl}
                      alt={person.fullName}
                      variant="portrait"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={person.designation}
                      fallbackSubtitle={person.isPlaceholder ? 'Editable Official Slot' : person.department}
                    />
                  </div>
                  <div className="p-6">
                    <p className="font-mono-tech text-xs text-[#00D9FF]">{person.designation}</p>
                    <h3 className="mt-1.5 font-display text-xl font-bold text-[#F5F8FC]">
                      {person.fullName}
                    </h3>
                    <p className="mt-1 text-xs text-[#A1AFBD]">{person.department}</p>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#A1AFBD]">
                      {person.bio}
                    </p>
                    <div className="mt-5 flex items-center justify-between border-t border-[#1B2B3B] pt-4 text-xs text-[#A1AFBD]">
                      <span>View Executive Profile</span>
                      <ArrowUpRight className="h-4 w-4 text-[#00D9FF]" />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Full Executive Committee Roster */}
          {executiveRoster.length > 0 && (
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {executiveRoster.map((person) => (
                <article
                  key={person.id}
                  onClick={() => setActiveCommitteeMember(person)}
                  className="group cursor-pointer overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] transition-colors hover:border-[#00D9FF]/50"
                >
                  <div className="aspect-[4/4.2] overflow-hidden bg-[#101A27]">
                    <SafeImage
                      src={person.photoUrl}
                      alt={person.fullName}
                      variant="portrait"
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackTitle={person.designation}
                      fallbackSubtitle={person.isPlaceholder ? 'Editable Official Slot' : person.department}
                    />
                  </div>
                  <div className="p-5">
                    <p className="font-mono-tech text-[11px] text-[#00D9FF]">{person.designation}</p>
                    <h3 className="mt-1 font-display text-base font-bold text-[#F5F8FC]">
                      {person.fullName}
                    </h3>
                    <p className="mt-0.5 text-xs text-[#A1AFBD] truncate">{person.department}</p>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* FACULTY MENTORS & ADVISORS (COMPLETELY SEPARATE SECTION) */}
      <section id="mentors" className="border-b border-[#1B2B3B] bg-[#090F18] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="max-w-3xl border-b border-[#1B2B3B] pb-10">
            <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
              08. FACULTY MENTORS &amp; ADVISORS
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
              GUIDED BY EXPERIENCE. INSPIRED BY INNOVATION.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
              Meet the faculty mentors and advisors who guide our journey, share their expertise, and support our growth.
            </p>
          </div>

          <div className="mt-12 space-y-8">
            {mentors.map((mentor) => (
              <article
                key={mentor.id}
                onClick={() => setActiveMentor(mentor)}
                className="group grid cursor-pointer grid-cols-1 overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#05080D] transition-colors hover:border-[#00D9FF]/50 lg:grid-cols-12"
              >
                <div className="aspect-[3/4] overflow-hidden bg-[#101A27] lg:col-span-4 lg:aspect-[4/4.6]">
                  <SafeImage
                    src={mentor.photoUrl}
                    alt={mentor.fullName}
                    variant="portrait"
                    className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={mentor.mentorRole}
                    fallbackSubtitle={mentor.institution}
                  />
                </div>

                <div className="flex flex-col justify-between p-6 sm:p-10 lg:col-span-8">
                  <div>
                    <p className="font-mono-tech text-xs text-[#00D9FF]">
                      {mentor.mentorRole} · {mentor.institution}
                    </p>
                    <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F8FC] sm:text-3xl">
                      {mentor.fullName}
                    </h3>
                    <p className="mt-1 text-sm font-medium text-[#A1AFBD]">
                      {mentor.officialDesignation} — {mentor.department}
                    </p>
                    <p className="mt-5 max-w-2xl text-sm leading-relaxed text-[#A1AFBD] sm:text-base">
                      {mentor.bio}
                    </p>

                    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#1B2B3B] pt-5 sm:grid-cols-2">
                      <div>
                        <p className="font-mono-tech text-[11px] text-[#A1AFBD]">AREAS OF EXPERTISE</p>
                        <p className="mt-1 text-sm text-[#F5F8FC]">
                          {mentor.expertise.join(' · ')}
                        </p>
                      </div>
                      <div>
                        <p className="font-mono-tech text-[11px] text-[#A1AFBD]">ACADEMIC BACKGROUND</p>
                        <p className="mt-1 text-sm text-[#F5F8FC]">{mentor.academicBackground}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-[#1B2B3B] pt-4 text-xs text-[#A1AFBD]">
                    <span>Inspect Full Mentor Dossier</span>
                    <ArrowUpRight className="h-4 w-4 text-[#00D9FF]" />
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* GENERAL MEMBER DIRECTORY */}
      <section id="members" className="border-b border-[#1B2B3B] bg-[#05080D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-[#1B2B3B] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                09. SOCIETY MEMBERSHIP
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-4xl">
                GENERAL MEMBER DIRECTORY
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#A1AFBD]">
                Directory of members approved for public display. Search by name, department, or engineering interest.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A1AFBD]" />
                <input
                  type="search"
                  value={memberSearch}
                  onChange={(e) => setMemberSearch(e.target.value)}
                  placeholder="Search members or tracks..."
                  aria-label="Search general members"
                  className="w-full rounded border border-[#1B2B3B] bg-[#090F18] py-2 pl-9 pr-3 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none sm:w-64"
                />
              </div>
              <div className="flex flex-wrap gap-1.5">
                {memberCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMemberCategory(cat)}
                    className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                      memberCategory === cat
                        ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                        : 'border border-[#1B2B3B] bg-[#090F18] text-[#A1AFBD] hover:text-[#F5F8FC]'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {filteredMembers.length === 0 ? (
            <div className="mt-10 rounded-lg border border-[#1B2B3B] bg-[#090F18] p-10 text-center text-sm text-[#A1AFBD]">
              No approved members match your current filter.
            </div>
          ) : (
            <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filteredMembers.map((mem) => (
                <div
                  key={mem.id}
                  onClick={() => setActiveGeneralMember(mem)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveGeneralMember(mem);
                    }
                  }}
                  className="flex cursor-pointer items-center gap-4 rounded-lg border border-[#1B2B3B] bg-[#090F18] p-4 transition-colors hover:border-[#00D9FF]/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
                >
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded border border-[#1B2B3B] bg-[#101A27]">
                    <SafeImage
                      src={mem.photoUrl}
                      alt={mem.fullName}
                      variant="portrait"
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="font-mono-tech text-[11px] text-[#00D9FF] truncate">
                      {mem.membershipCategory}
                    </p>
                    <h3 className="font-display text-base font-semibold text-[#F5F8FC] truncate">
                      {mem.fullName}
                    </h3>
                    <p className="text-xs text-[#A1AFBD] truncate">{mem.department}</p>
                    <p className="mt-1 font-mono-tech text-[11px] text-[#A1AFBD] truncate">
                      {mem.areasOfInterest.join(' · ')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Executive Committee Member Profile Modal */}
      {activeCommitteeMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/90 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveCommitteeMember(null)}
        >
          <div
            className="my-8 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/4] bg-[#101A27] md:col-span-5 md:aspect-auto">
              <SafeImage
                src={activeCommitteeMember.photoUrl}
                alt={activeCommitteeMember.fullName}
                variant="portrait"
                className="h-full w-full object-cover object-top"
                fallbackTitle={activeCommitteeMember.designation}
              />
            </div>
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-tech text-xs text-[#00D9FF]">
                      {activeCommitteeMember.designation}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F5F8FC]">
                      {activeCommitteeMember.fullName}
                    </h3>
                    <p className="mt-1 text-sm text-[#A1AFBD]">{activeCommitteeMember.department}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveCommitteeMember(null)}
                    aria-label="Close profile"
                    className="rounded border border-[#1B2B3B] p-2 text-[#A1AFBD] hover:text-[#F5F8FC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#A1AFBD]">
                  {activeCommitteeMember.bio}
                </p>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#1B2B3B] pt-5">
                {activeCommitteeMember.linkedinUrl && (
                  <a
                    href={activeCommitteeMember.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {activeCommitteeMember.facebookUrl && (
                  <a
                    href={activeCommitteeMember.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>Facebook</span>
                  </a>
                )}
                {activeCommitteeMember.officialEmail && (
                  <a
                    href={`mailto:${activeCommitteeMember.officialEmail}`}
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>{activeCommitteeMember.officialEmail}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mentor Detail Modal */}
      {activeMentor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/90 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveMentor(null)}
        >
          <div
            className="my-8 grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="aspect-[3/4] bg-[#101A27] md:col-span-5 md:aspect-auto">
              <SafeImage
                src={activeMentor.photoUrl}
                alt={activeMentor.fullName}
                variant="portrait"
                className="h-full w-full object-cover object-top"
                fallbackTitle={activeMentor.mentorRole}
              />
            </div>
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-7">
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-mono-tech text-xs text-[#00D9FF]">
                      {activeMentor.mentorRole} · {activeMentor.institution}
                    </p>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-[#F5F8FC]">
                      {activeMentor.fullName}
                    </h3>
                    <p className="mt-1 text-sm text-[#A1AFBD]">
                      {activeMentor.officialDesignation} — {activeMentor.department}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveMentor(null)}
                    aria-label="Close mentor profile"
                    className="rounded border border-[#1B2B3B] p-2 text-[#A1AFBD] hover:text-[#F5F8FC]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <p className="mt-5 text-sm leading-relaxed text-[#A1AFBD]">{activeMentor.bio}</p>

                <div className="mt-5 space-y-3 border-t border-[#1B2B3B] pt-4 text-sm">
                  <div>
                    <p className="font-mono-tech text-[11px] text-[#A1AFBD]">ACADEMIC BACKGROUND</p>
                    <p className="mt-0.5 text-[#F5F8FC]">{activeMentor.academicBackground}</p>
                  </div>
                  <div>
                    <p className="font-mono-tech text-[11px] text-[#A1AFBD]">EXPERTISE</p>
                    <p className="mt-0.5 text-[#F5F8FC]">{activeMentor.expertise.join(' · ')}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-[#1B2B3B] pt-5">
                {activeMentor.linkedinUrl && (
                  <a
                    href={activeMentor.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>LinkedIn Profile</span>
                  </a>
                )}
                {activeMentor.officialEmail && (
                  <a
                    href={`mailto:${activeMentor.officialEmail}`}
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>{activeMentor.officialEmail}</span>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* General Member Profile Modal */}
      {activeGeneralMember && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/90 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveGeneralMember(null)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-[#1B2B3B] bg-[#090F18] p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="h-16 w-16 overflow-hidden rounded border border-[#1B2B3B] bg-[#101A27]">
                  <SafeImage
                    src={activeGeneralMember.photoUrl}
                    alt={activeGeneralMember.fullName}
                    variant="portrait"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div>
                  <p className="font-mono-tech text-xs text-[#00D9FF]">
                    {activeGeneralMember.membershipCategory}
                  </p>
                  <h3 className="font-display text-xl font-bold text-[#F5F8FC]">
                    {activeGeneralMember.fullName}
                  </h3>
                  <p className="text-xs text-[#A1AFBD]">{activeGeneralMember.department}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveGeneralMember(null)}
                aria-label="Close member modal"
                className="rounded border border-[#1B2B3B] p-1.5 text-[#A1AFBD]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 border-t border-[#1B2B3B] pt-4">
              <p className="font-mono-tech text-[11px] text-[#A1AFBD]">AREAS OF INTEREST</p>
              <p className="mt-1 text-sm text-[#F5F8FC]">
                {activeGeneralMember.areasOfInterest.join(' · ')}
              </p>
            </div>

            {(activeGeneralMember.linkedinUrl || activeGeneralMember.githubUrl) && (
              <div className="mt-5 flex gap-3 border-t border-[#1B2B3B] pt-4">
                {activeGeneralMember.linkedinUrl && (
                  <a
                    href={activeGeneralMember.linkedinUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>LinkedIn</span>
                  </a>
                )}
                {activeGeneralMember.githubUrl && (
                  <a
                    href={activeGeneralMember.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] px-3 py-1.5 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Github className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>GitHub</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
