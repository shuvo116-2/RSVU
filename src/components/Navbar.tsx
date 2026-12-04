import { useEffect, useState } from 'react';
import { ArrowUpRight, ChevronDown, Menu, Shield, X } from 'lucide-react';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

const ALL_SECTIONS = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'domains', label: 'Domains' },
  { id: 'projects', label: 'Projects' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'events', label: 'Events' },
  { id: 'gallery', label: 'Gallery' },
  { id: 'committee', label: 'Executive Committee' },
  { id: 'mentors', label: 'Mentors' },
  { id: 'members', label: 'Members' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({ activeSection, onNavigate, onOpenAdmin }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [directoryDropdownOpen, setDirectoryDropdownOpen] = useState(false);
  const [moreDropdownOpen, setMoreDropdownOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    setMobileOpen(false);
    setDirectoryDropdownOpen(false);
    setMoreDropdownOpen(false);
    onNavigate(id);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${
        scrolled
          ? 'border-b border-[#1B2B3B] bg-[#05080D]/95'
          : 'border-b border-transparent bg-gradient-to-b from-[#05080D]/80 to-transparent'
      }`}
    >
      <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-5 py-3.5 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            handleLinkClick('home');
          }}
          className="font-display text-base font-bold tracking-tight text-[#F5F8FC] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
        >
          Robotics Society <span className="text-[#00D9FF]">VU</span>
        </a>

        {/* Zone 2: Concise single-line navigation links with clean dropdown access to all 11 sections */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
          {[
            { id: 'home', label: 'Home' },
            { id: 'about', label: 'About' },
            { id: 'domains', label: 'Domains' },
            { id: 'projects', label: 'Projects' },
            { id: 'events', label: 'Events' },
          ].map((item) => {
            const active = activeSection === item.id;
            return (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick(item.id);
                }}
                className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] ${
                  active ? 'text-[#F5F8FC]' : 'text-[#A1AFBD] hover:text-[#F5F8FC]'
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[#00D9FF] transition-transform duration-200 origin-left ${
                    active ? 'scale-x-100' : 'scale-x-0'
                  }`}
                />
              </a>
            );
          })}

          {/* Leadership Dropdown: Executive Committee, Mentors, Members */}
          <div
            className="relative"
            onMouseEnter={() => setDirectoryDropdownOpen(true)}
            onMouseLeave={() => setDirectoryDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setDirectoryDropdownOpen((v) => !v)}
              aria-expanded={directoryDropdownOpen}
              className={`inline-flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] ${
                ['committee', 'mentors', 'members'].includes(activeSection)
                  ? 'text-[#F5F8FC]'
                  : 'text-[#A1AFBD] hover:text-[#F5F8FC]'
              }`}
            >
              <span>People</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {directoryDropdownOpen && (
              <div className="absolute left-0 top-full pt-2 w-52">
                <div className="rounded-lg border border-[#1B2B3B] bg-[#090F18] py-1.5 shadow-xl">
                  {[
                    { id: 'committee', label: 'Executive Committee' },
                    { id: 'mentors', label: 'Mentors & Advisors' },
                    { id: 'members', label: 'Members Directory' },
                  ].map((sub) => (
                    <a
                      key={sub.id}
                      href={`#${sub.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(sub.id);
                      }}
                      className="block px-4 py-2 text-sm text-[#A1AFBD] transition-colors hover:bg-[#101A27] hover:text-[#F5F8FC]"
                    >
                      {sub.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Archive & Contact Dropdown: Achievements, Gallery, Contact */}
          <div
            className="relative"
            onMouseEnter={() => setMoreDropdownOpen(true)}
            onMouseLeave={() => setMoreDropdownOpen(false)}
          >
            <button
              type="button"
              onClick={() => setMoreDropdownOpen((v) => !v)}
              aria-expanded={moreDropdownOpen}
              className={`inline-flex items-center gap-1 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF] ${
                ['achievements', 'gallery', 'contact'].includes(activeSection)
                  ? 'text-[#F5F8FC]'
                  : 'text-[#A1AFBD] hover:text-[#F5F8FC]'
              }`}
            >
              <span>Explore</span>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
            {moreDropdownOpen && (
              <div className="absolute left-0 top-full pt-2 w-48">
                <div className="rounded-lg border border-[#1B2B3B] bg-[#090F18] py-1.5 shadow-xl">
                  {[
                    { id: 'achievements', label: 'Achievements' },
                    { id: 'gallery', label: 'Gallery' },
                    { id: 'contact', label: 'Contact' },
                  ].map((sub) => (
                    <a
                      key={sub.id}
                      href={`#${sub.id}`}
                      onClick={(e) => {
                        e.preventDefault();
                        handleLinkClick(sub.id);
                      }}
                      className="block px-4 py-2 text-sm text-[#A1AFBD] transition-colors hover:bg-[#101A27] hover:text-[#F5F8FC]"
                    >
                      {sub.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Primary CTA + Mobile / Full Directory Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Open Admin Portal"
            title="Admin Portal"
            className="hidden sm:inline-flex items-center justify-center rounded border border-[#1B2B3B] bg-[#090F18] p-2 text-[#A1AFBD] transition-colors hover:border-[#00D9FF]/60 hover:text-[#F5F8FC] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9FF]"
          >
            <Shield className="h-4 w-4" />
          </button>

          <a
            href="#join"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick('join');
            }}
            className="group inline-flex items-center gap-1.5 rounded bg-[#00D9FF] px-4 py-2 text-xs font-semibold tracking-wide text-[#05080D] whitespace-nowrap shrink-0 transition-all duration-200 hover:bg-[#3CE4FF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F8FC]"
          >
            <span>JOIN US</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open full navigation menu"
            className="inline-flex lg:hidden items-center justify-center rounded border border-[#1B2B3B] bg-[#090F18] p-2 text-[#F5F8FC] transition-colors hover:border-[#00D9FF]"
          >
            <Menu className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Responsive Full Directory Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 bg-[#05080D]/98 lg:hidden overflow-y-auto">
          <div className="mx-auto flex max-w-lg flex-col px-6 py-6">
            <div className="flex items-center justify-between border-b border-[#1B2B3B] pb-4">
              <span className="font-display text-base font-bold text-[#F5F8FC]">
                Robotics Society <span className="text-[#00D9FF]">VU</span>
              </span>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="rounded border border-[#1B2B3B] p-2 text-[#A1AFBD] hover:text-[#F5F8FC]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-6 grid grid-cols-1 gap-1" aria-label="Mobile directory">
              {ALL_SECTIONS.map((item, idx) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick(item.id);
                  }}
                  className={`flex items-center justify-between rounded px-3 py-3 text-base font-medium transition-colors ${
                    activeSection === item.id
                      ? 'bg-[#101A27] text-[#00D9FF]'
                      : 'text-[#F5F8FC] hover:bg-[#090F18]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span className="font-mono-tech text-xs text-[#A1AFBD]">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </a>
              ))}
            </nav>

            <div className="mt-6 flex flex-col gap-3 border-t border-[#1B2B3B] pt-6">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  handleLinkClick('join');
                }}
                className="w-full rounded bg-[#00D9FF] py-3 text-sm font-semibold text-[#05080D]"
              >
                JOIN THE SOCIETY
              </button>
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false);
                  onOpenAdmin();
                }}
                className="w-full rounded border border-[#1B2B3B] bg-[#090F18] py-3 text-sm font-medium text-[#F5F8FC]"
              >
                Admin Portal
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
