import { useState, type FormEvent } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Minus,
  Plus,
  RotateCcw,
  Shield,
  Youtube,
} from 'lucide-react';
import { api } from '../lib/api';
import type { SiteSettings, TechDomain } from '../types/robotics';

interface JoinAndContactProps {
  settings: SiteSettings;
  domains: TechDomain[];
  onNavigate: (id: string) => void;
  onOpenAdmin: () => void;
}

export function JoinAndContact({
  settings,
  domains,
  onNavigate,
  onOpenAdmin,
}: JoinAndContactProps) {
  const [joinForm, setJoinForm] = useState({
    fullName: '',
    studentId: '',
    department: '',
    email: '',
    phone: '',
    academicTerm: '',
    areasOfInterest: [] as string[],
    previousExperience: '',
    motivation: '',
    consentAccepted: false,
  });
  const [joinBusy, setJoinBusy] = useState(false);
  const [joinFeedback, setJoinFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(
    null,
  );

  const [contactForm, setContactForm] = useState({
    senderName: '',
    senderEmail: '',
    subject: '',
    message: '',
  });
  const [contactBusy, setContactBusy] = useState(false);
  const [contactFeedback, setContactFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  const [mapZoom, setMapZoom] = useState(1);

  const toggleInterest = (name: string) => {
    setJoinForm((prev) => ({
      ...prev,
      areasOfInterest: prev.areasOfInterest.includes(name)
        ? prev.areasOfInterest.filter((item) => item !== name)
        : [...prev.areasOfInterest, name],
    }));
  };

  const handleJoinSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setJoinBusy(true);
    setJoinFeedback(null);
    try {
      const res = await api.submitApplication(joinForm);
      setJoinFeedback({
        type: 'ok',
        text: `${res.message} Reference ID: ${res.id}`,
      });
      setJoinForm({
        fullName: '',
        studentId: '',
        department: '',
        email: '',
        phone: '',
        academicTerm: '',
        areasOfInterest: [],
        previousExperience: '',
        motivation: '',
        consentAccepted: false,
      });
    } catch (err) {
      setJoinFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to submit application.',
      });
    } finally {
      setJoinBusy(false);
    }
  };

  const handleContactSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactBusy(true);
    setContactFeedback(null);
    try {
      const res = await api.submitContact(contactForm);
      setContactFeedback({ type: 'ok', text: `${res.message} Ref: ${res.id}` });
      setContactForm({ senderName: '', senderEmail: '', subject: '', message: '' });
    } catch (err) {
      setContactFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Failed to deliver message.',
      });
    } finally {
      setContactBusy(false);
    }
  };

  return (
    <>
      {/* JOIN THE SOCIETY */}
      <section id="join" className="border-b border-[#1B2B3B] bg-[#090F18] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                10. MEMBERSHIP RECRUITMENT
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                YOUR IDEAS DESERVE TO MOVE.
              </h2>
              <p className="mt-5 text-base leading-relaxed text-[#A1AFBD]">
                Whether you love coding, electronics, mechanical design, artificial intelligence, or building robots, there is a place for you here.
              </p>

              <div className="mt-10 space-y-4 border-t border-[#1B2B3B] pt-8 text-sm text-[#A1AFBD]">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <p>Access collaborative robotics benches, microcontrollers, and hardware workshops.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <p>Join interdisciplinary competition teams and research mentorship tracks.</p>
                </div>
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <p>Applications are stored privately and reviewed strictly by the Executive Committee.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleJoinSubmit}
                className="rounded-lg border border-[#1B2B3B] bg-[#05080D] p-6 sm:p-8"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="join-name" className="block text-xs font-medium text-[#A1AFBD]">
                      Full Name *
                    </label>
                    <input
                      id="join-name"
                      type="text"
                      required
                      value={joinForm.fullName}
                      onChange={(e) => setJoinForm({ ...joinForm, fullName: e.target.value })}
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="join-sid" className="block text-xs font-medium text-[#A1AFBD]">
                      Student ID *
                    </label>
                    <input
                      id="join-sid"
                      type="text"
                      required
                      value={joinForm.studentId}
                      onChange={(e) => setJoinForm({ ...joinForm, studentId: e.target.value })}
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="join-dept" className="block text-xs font-medium text-[#A1AFBD]">
                      Department *
                    </label>
                    <input
                      id="join-dept"
                      type="text"
                      required
                      placeholder="e.g. CSE, EEE"
                      value={joinForm.department}
                      onChange={(e) => setJoinForm({ ...joinForm, department: e.target.value })}
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="join-term" className="block text-xs font-medium text-[#A1AFBD]">
                      Academic Year / Semester *
                    </label>
                    <input
                      id="join-term"
                      type="text"
                      required
                      placeholder="e.g. 2nd Year, 4th Semester"
                      value={joinForm.academicTerm}
                      onChange={(e) => setJoinForm({ ...joinForm, academicTerm: e.target.value })}
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="join-email" className="block text-xs font-medium text-[#A1AFBD]">
                      Email Address *
                    </label>
                    <input
                      id="join-email"
                      type="email"
                      required
                      value={joinForm.email}
                      onChange={(e) => setJoinForm({ ...joinForm, email: e.target.value })}
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="join-phone" className="block text-xs font-medium text-[#A1AFBD]">
                      Phone Number *
                    </label>
                    <input
                      id="join-phone"
                      type="tel"
                      required
                      value={joinForm.phone}
                      onChange={(e) => setJoinForm({ ...joinForm, phone: e.target.value })}
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                </div>

                <div className="mt-5">
                  <span className="block text-xs font-medium text-[#A1AFBD]">Areas of Interest</span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {domains.map((d) => {
                      const active = joinForm.areasOfInterest.includes(d.name);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => toggleInterest(d.name)}
                          className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1.5 text-xs transition-colors ${
                            active
                              ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                              : 'border border-[#1B2B3B] bg-[#090F18] text-[#A1AFBD] hover:text-[#F5F8FC]'
                          }`}
                        >
                          {d.name}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="mt-5">
                  <label htmlFor="join-exp" className="block text-xs font-medium text-[#A1AFBD]">
                    Previous Experience (Optional)
                  </label>
                  <textarea
                    id="join-exp"
                    rows={2}
                    placeholder="Coding, Arduino/ESP32, CAD, electronics, or none yet..."
                    value={joinForm.previousExperience}
                    onChange={(e) => setJoinForm({ ...joinForm, previousExperience: e.target.value })}
                    className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                  />
                </div>

                <div className="mt-4">
                  <label htmlFor="join-why" className="block text-xs font-medium text-[#A1AFBD]">
                    Why do you want to join? *
                  </label>
                  <textarea
                    id="join-why"
                    rows={3}
                    required
                    value={joinForm.motivation}
                    onChange={(e) => setJoinForm({ ...joinForm, motivation: e.target.value })}
                    className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                  />
                </div>

                <label className="mt-5 flex items-start gap-3 text-xs text-[#A1AFBD] cursor-pointer">
                  <input
                    type="checkbox"
                    required
                    checked={joinForm.consentAccepted}
                    onChange={(e) => setJoinForm({ ...joinForm, consentAccepted: e.target.checked })}
                    className="mt-0.5 h-4 w-4 rounded border-[#1B2B3B] bg-[#090F18] accent-[#00D9FF]"
                  />
                  <span>
                    I confirm the submitted academic information is accurate and consent to private review by the Robotics Society of Varendra University Executive Committee.
                  </span>
                </label>

                {joinFeedback && (
                  <div
                    className={`mt-4 rounded border px-4 py-3 text-xs ${
                      joinFeedback.type === 'ok'
                        ? 'border-[#00D9FF]/40 bg-[#00D9FF]/10 text-[#F5F8FC]'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    }`}
                  >
                    {joinFeedback.text}
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={joinBusy}
                    className="group inline-flex items-center gap-2 rounded bg-[#00D9FF] px-6 py-3 text-xs font-semibold tracking-wider text-[#05080D] hover:bg-[#3CE4FF] disabled:opacity-50"
                  >
                    <span>{joinBusy ? 'SUBMITTING APPLICATION...' : 'SUBMIT APPLICATION'}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT & CAMPUS MAP */}
      <section id="contact" className="border-b border-[#1B2B3B] bg-[#05080D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="max-w-2xl border-b border-[#1B2B3B] pb-10">
            <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
              11. CONNECT WITH US
            </p>
            <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
              LET'S BUILD SOMETHING EXTRAORDINARY.
            </h2>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            {/* Left: Contact Info + Architectural Rajshahi Campus Map */}
            <div className="space-y-8 lg:col-span-6">
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                  <p className="font-mono-tech text-[11px] text-[#A1AFBD]">OFFICIAL EMAIL</p>
                  <a
                    href={`mailto:${settings.officialEmail}`}
                    className="mt-1.5 inline-flex items-center gap-2 text-sm font-medium text-[#F5F8FC] hover:text-[#00D9FF]"
                  >
                    <Mail className="h-4 w-4 text-[#00D9FF]" />
                    <span>{settings.officialEmail}</span>
                  </a>
                </div>
                <div>
                  <p className="font-mono-tech text-[11px] text-[#A1AFBD]">LAB SCHEDULE</p>
                  <p className="mt-1.5 text-sm text-[#F5F8FC]">{settings.officeHours}</p>
                </div>
              </div>

              <div>
                <p className="font-mono-tech text-[11px] text-[#A1AFBD]">CAMPUS LOCATION</p>
                <p className="mt-1.5 flex items-start gap-2 text-sm text-[#F5F8FC]">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#00D9FF]" />
                  <span>{settings.campusAddress}</span>
                </p>
              </div>

              {/* Interactive Architectural Campus Vector Map of Varendra University, Rajshahi */}
              <div className="overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]">
                <div className="flex items-center justify-between border-b border-[#1B2B3B] px-4 py-2.5">
                  <span className="font-mono-tech text-[11px] text-[#A1AFBD]">
                    RAJSHAHI, BANGLADESH · 24.3745° N, 88.6476° E
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setMapZoom((z) => Math.min(z + 0.2, 1.8))}
                      aria-label="Zoom in map"
                      className="rounded border border-[#1B2B3B] p-1 text-[#A1AFBD] hover:text-[#F5F8FC]"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapZoom((z) => Math.max(z - 0.2, 0.8))}
                      aria-label="Zoom out map"
                      className="rounded border border-[#1B2B3B] p-1 text-[#A1AFBD] hover:text-[#F5F8FC]"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setMapZoom(1)}
                      aria-label="Reset map zoom"
                      className="rounded border border-[#1B2B3B] p-1 text-[#A1AFBD] hover:text-[#F5F8FC]"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="relative h-64 w-full overflow-hidden bg-[#070B12]">
                  <svg
                    viewBox="0 0 600 280"
                    className="h-full w-full transition-transform duration-300"
                    style={{ transform: `scale(${mapZoom})` }}
                    aria-label="Architectural map of Varendra University in Rajshahi, Bangladesh"
                  >
                    <defs>
                      <pattern id="vu-grid" width="24" height="24" patternUnits="userSpaceOnUse">
                        <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#122030" strokeWidth="0.8" />
                      </pattern>
                    </defs>
                    <rect width="600" height="280" fill="url(#vu-grid)" />

                    {/* Padma River Southern Contour */}
                    <path
                      d="M 0 242 Q 160 228 320 246 T 600 236 L 600 280 L 0 280 Z"
                      fill="#0B1826"
                      stroke="#1B2B3B"
                      strokeWidth="1"
                    />
                    <text x="36" y="264" fill="#64748B" fontSize="10" fontFamily="Space Mono, monospace">
                      PADMA RIVER CORRIDOR
                    </text>

                    {/* Rajshahi Bypass & Highway Corridors */}
                    <path
                      d="M 40 165 L 220 140 L 420 112 L 560 94"
                      fill="none"
                      stroke="#1E3448"
                      strokeWidth="5"
                    />
                    <path
                      d="M 220 140 L 295 220"
                      fill="none"
                      stroke="#1B2B3B"
                      strokeWidth="3"
                      strokeDasharray="6 4"
                    />
                    <text x="86" y="138" fill="#64748B" fontSize="9" fontFamily="Space Mono, monospace">
                      RAJSHAHI BYPASS · KHARKHARI
                    </text>

                    {/* Campus Footprint */}
                    <rect
                      x="325"
                      y="74"
                      width="110"
                      height="64"
                      rx="4"
                      fill="#101A27"
                      stroke="#009BBF"
                      strokeWidth="1.2"
                    />
                    <circle cx="380" cy="106" r="22" fill="rgba(0,217,255,0.08)" stroke="#00D9FF" strokeDasharray="3 3" />
                    <circle cx="380" cy="106" r="6" fill="#00D9FF" />
                    <text x="380" y="64" textAnchor="middle" fill="#F5F8FC" fontSize="11" fontFamily="Space Grotesk, sans-serif" fontWeight="600">
                      Varendra University
                    </text>
                    <text x="380" y="156" textAnchor="middle" fill="#00D9FF" fontSize="9" fontFamily="Space Mono, monospace">
                      ROBOTICS SOCIETY HQ
                    </text>
                  </svg>

                  <div className="absolute bottom-3 right-3 flex gap-2">
                    <a
                      href="https://www.openstreetmap.org/?mlat=24.3745&mlon=88.6476#map=15/24.3745/88.6476"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] bg-[#05080D]/90 px-2.5 py-1 text-[11px] font-medium text-[#F5F8FC] hover:border-[#00D9FF]"
                    >
                      <span>OpenStreetMap</span>
                      <ExternalLink className="h-3 w-3 text-[#00D9FF]" />
                    </a>
                    <a
                      href="https://maps.google.com/?q=Varendra+University+Rajshahi+Bangladesh"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded border border-[#1B2B3B] bg-[#05080D]/90 px-2.5 py-1 text-[11px] font-medium text-[#F5F8FC] hover:border-[#00D9FF]"
                    >
                      <span>Google Maps</span>
                      <ExternalLink className="h-3 w-3 text-[#00D9FF]" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Real Social Links */}
              <div>
                <p className="font-mono-tech text-[11px] text-[#A1AFBD]">OFFICIAL CHANNELS</p>
                <div className="mt-3 flex flex-wrap gap-3">
                  <a
                    href={settings.socialLinks.facebook}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Globe className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>Facebook</span>
                  </a>
                  <a
                    href={settings.socialLinks.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Linkedin className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>LinkedIn</span>
                  </a>
                  <a
                    href={settings.socialLinks.youtube}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Youtube className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>YouTube</span>
                  </a>
                  <a
                    href={settings.socialLinks.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded border border-[#1B2B3B] bg-[#090F18] px-3.5 py-2 text-xs text-[#F5F8FC] hover:border-[#00D9FF]"
                  >
                    <Github className="h-3.5 w-3.5 text-[#00D9FF]" />
                    <span>GitHub</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right: Contact Form */}
            <div className="lg:col-span-6">
              <form
                onSubmit={handleContactSubmit}
                className="rounded-lg border border-[#1B2B3B] bg-[#090F18] p-6 sm:p-8"
              >
                <h3 className="font-display text-xl font-bold text-[#F5F8FC]">Send a Message</h3>
                <p className="mt-1 text-sm text-[#A1AFBD]">
                  Reach out for technical collaborations, inter-university partnerships, or seminar inquiries.
                </p>

                <div className="mt-6 space-y-4">
                  <div>
                    <label htmlFor="c-name" className="block text-xs font-medium text-[#A1AFBD]">
                      Your Name *
                    </label>
                    <input
                      id="c-name"
                      type="text"
                      required
                      value={contactForm.senderName}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, senderName: e.target.value })
                      }
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-email" className="block text-xs font-medium text-[#A1AFBD]">
                      Email Address *
                    </label>
                    <input
                      id="c-email"
                      type="email"
                      required
                      value={contactForm.senderEmail}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, senderEmail: e.target.value })
                      }
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-subj" className="block text-xs font-medium text-[#A1AFBD]">
                      Subject *
                    </label>
                    <input
                      id="c-subj"
                      type="text"
                      required
                      value={contactForm.subject}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, subject: e.target.value })
                      }
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-msg" className="block text-xs font-medium text-[#A1AFBD]">
                      Message *
                    </label>
                    <textarea
                      id="c-msg"
                      rows={5}
                      required
                      value={contactForm.message}
                      onChange={(e) =>
                        setContactForm({ ...contactForm, message: e.target.value })
                      }
                      className="mt-1.5 w-full rounded border border-[#1B2B3B] bg-[#05080D] px-3.5 py-2.5 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>
                </div>

                {contactFeedback && (
                  <div
                    className={`mt-4 rounded border px-4 py-3 text-xs ${
                      contactFeedback.type === 'ok'
                        ? 'border-[#00D9FF]/40 bg-[#00D9FF]/10 text-[#F5F8FC]'
                        : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                    }`}
                  >
                    {contactFeedback.text}
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <button
                    type="submit"
                    disabled={contactBusy}
                    className="group inline-flex items-center gap-2 rounded bg-[#00D9FF] px-6 py-3 text-xs font-semibold tracking-wider text-[#05080D] hover:bg-[#3CE4FF] disabled:opacity-50"
                  >
                    <span>{contactBusy ? 'SENDING...' : 'SEND MESSAGE'}</span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* CLEAN INSTITUTIONAL FOOTER */}
      <footer className="bg-[#05080D] py-12">
        <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-5 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <p className="font-display text-sm font-bold text-[#F5F8FC]">
              {settings.societyName}
            </p>
            <p className="mt-1 text-xs text-[#A1AFBD]">
              {settings.institution} · {settings.location}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#A1AFBD]">
            {[
              { id: 'about', label: 'About' },
              { id: 'domains', label: 'Domains' },
              { id: 'projects', label: 'Projects' },
              { id: 'events', label: 'Events' },
              { id: 'committee', label: 'Committee' },
              { id: 'mentors', label: 'Mentors' },
              { id: 'join', label: 'Join Us' },
            ].map((l) => (
              <a
                key={l.id}
                href={`#${l.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(l.id);
                }}
                className="hover:text-[#F5F8FC] transition-colors"
              >
                {l.label}
              </a>
            ))}
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1.5 text-[#00D9FF] hover:underline"
            >
              <Shield className="h-3.5 w-3.5" />
              <span>Admin Portal</span>
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
