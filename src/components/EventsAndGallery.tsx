import { useEffect, useMemo, useState, type FormEvent } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Users,
  X,
} from 'lucide-react';
import { api } from '../lib/api';
import type { EventItem, GalleryItem } from '../types/robotics';
import { SafeImage } from './SafeImage';

interface EventsAndGalleryProps {
  events: EventItem[];
  gallery: GalleryItem[];
  onRefreshPublic: () => Promise<void>;
}

export function EventsAndGallery({
  events,
  gallery,
  onRefreshPublic,
}: EventsAndGalleryProps) {
  const [eventFilter, setEventFilter] = useState<'All' | 'Upcoming' | 'Open' | 'Completed'>('All');
  const [activeEvent, setActiveEvent] = useState<EventItem | null>(null);
  const [regForm, setRegForm] = useState({
    fullName: '',
    studentId: '',
    department: '',
    email: '',
    phone: '',
  });
  const [regSubmitting, setRegSubmitting] = useState(false);
  const [regFeedback, setRegFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [galleryCategory, setGalleryCategory] = useState<string>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredEvents = useMemo(() => {
    if (eventFilter === 'All') return events;
    return events.filter((e) => e.status === eventFilter);
  }, [events, eventFilter]);

  const galleryCategories = useMemo(() => {
    const set = new Set(gallery.map((g) => g.category));
    return ['All', ...Array.from(set)];
  }, [gallery]);

  const filteredGallery = useMemo(() => {
    if (galleryCategory === 'All') return gallery;
    return gallery.filter((g) => g.category === galleryCategory);
  }, [gallery, galleryCategory]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((i) => (i === null ? null : (i + 1) % filteredGallery.length));
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((i) =>
          i === null ? null : (i - 1 + filteredGallery.length) % filteredGallery.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, filteredGallery.length]);

  const handleRegisterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;
    setRegSubmitting(true);
    setRegFeedback(null);
    try {
      const res = await api.registerForEvent(activeEvent.id, regForm);
      setRegFeedback({
        type: 'ok',
        text: `${res.message} Confirmation ID: ${res.registrationId}`,
      });
      setRegForm({ fullName: '', studentId: '', department: '', email: '', phone: '' });
      await onRefreshPublic();
    } catch (err) {
      setRegFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Registration failed.',
      });
    } finally {
      setRegSubmitting(false);
    }
  };

  return (
    <>
      {/* EVENTS & WORKSHOPS */}
      <section id="events" className="border-b border-[#1B2B3B] bg-[#05080D] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-[#1B2B3B] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                05. WORKSHOPS, SEMINARS &amp; CONTESTS
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                LEARN. BUILD. COLLABORATE.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter events by status">
              {(['All', 'Open', 'Upcoming', 'Completed'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  onClick={() => setEventFilter(status)}
                  className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    eventFilter === status
                      ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                      : 'border border-[#1B2B3B] bg-[#090F18] text-[#A1AFBD] hover:text-[#F5F8FC]'
                  }`}
                >
                  {status}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 space-y-6">
            {filteredEvents.map((ev) => (
              <article
                key={ev.id}
                onClick={() => {
                  setActiveEvent(ev);
                  setRegFeedback(null);
                }}
                className="group grid cursor-pointer grid-cols-1 overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18] transition-colors hover:border-[#00D9FF]/50 lg:grid-cols-12"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#101A27] lg:col-span-4 lg:aspect-auto">
                  <SafeImage
                    src={ev.coverImage}
                    alt={ev.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={ev.title}
                    fallbackSubtitle={ev.eventType}
                  />
                </div>
                <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-8">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-mono-tech text-xs text-[#A1AFBD]">
                        <span className="text-[#00D9FF]">{ev.eventType}</span>
                        <span className="mx-2" aria-hidden="true">
                          ·
                        </span>
                        <span>{ev.status}</span>
                      </p>
                      <span className="font-mono-tech text-xs text-[#A1AFBD]">
                        Seats: {ev.registeredCount} / {ev.capacity}
                      </span>
                    </div>

                    <h3 className="mt-2 font-display text-xl font-bold text-[#F5F8FC] group-hover:text-[#00D9FF] transition-colors sm:text-2xl">
                      {ev.title}
                    </h3>
                    <p className="mt-3 text-sm leading-relaxed text-[#A1AFBD]">{ev.description}</p>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#1B2B3B] pt-4 text-xs text-[#A1AFBD]">
                    <div className="flex flex-wrap items-center gap-5">
                      <span className="inline-flex items-center gap-1.5">
                        <Calendar className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>
                          {ev.date} · {ev.time}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-[#00D9FF]" />
                        <span>{ev.location}</span>
                      </span>
                    </div>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#F5F8FC]">
                      <span>Event Details &amp; Register</span>
                      <ArrowRight className="h-3.5 w-3.5 text-[#00D9FF]" />
                    </span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* GALLERY */}
      <section id="gallery" className="border-b border-[#1B2B3B] bg-[#090F18] py-24 lg:py-32">
        <div className="mx-auto max-w-[1360px] px-5 lg:px-8">
          <div className="flex flex-col gap-6 border-b border-[#1B2B3B] pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono-tech text-xs tracking-widest text-[#00D9FF]">
                06. VISUAL ARCHIVE
              </p>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F5F8FC] sm:text-5xl">
                INSIDE THE LABORATORY.
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter gallery by category">
              {galleryCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setGalleryCategory(cat)}
                  className={`whitespace-nowrap shrink-0 rounded px-3 py-1.5 text-xs font-medium transition-colors ${
                    galleryCategory === cat
                      ? 'bg-[#00D9FF] text-[#05080D] font-semibold'
                      : 'border border-[#1B2B3B] bg-[#05080D] text-[#A1AFBD] hover:text-[#F5F8FC]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredGallery.map((item, idx) => (
              <figure
                key={item.id}
                onClick={() => setLightboxIndex(idx)}
                className={`group cursor-pointer overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#05080D] ${
                  idx === 0 ? 'sm:col-span-2 lg:col-span-2' : ''
                }`}
              >
                <div className={`overflow-hidden bg-[#101A27] ${idx === 0 ? 'aspect-[16/9]' : 'aspect-[4/3]'}`}>
                  <SafeImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    fallbackTitle={item.title}
                    fallbackSubtitle={item.category}
                  />
                </div>
                <figcaption className="flex items-center justify-between gap-4 p-4">
                  <div className="min-w-0">
                    <p className="font-mono-tech text-[11px] text-[#00D9FF]">{item.category}</p>
                    <p className="mt-0.5 truncate font-display text-sm font-semibold text-[#F5F8FC]">
                      {item.title}
                    </p>
                  </div>
                  <span className="font-mono-tech text-[11px] text-[#A1AFBD] shrink-0">
                    {item.capturedAt}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Event Detail & Registration Modal */}
      {activeEvent && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05080D]/90 p-4 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveEvent(null)}
        >
          <div
            className="my-8 w-full max-w-3xl overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/8] bg-[#101A27]">
              <SafeImage
                src={activeEvent.coverImage}
                alt={activeEvent.title}
                className="h-full w-full object-cover"
                fallbackTitle={activeEvent.title}
              />
              <button
                type="button"
                onClick={() => setActiveEvent(null)}
                aria-label="Close event modal"
                className="absolute right-4 top-4 rounded border border-[#1B2B3B] bg-[#05080D]/90 p-2 text-[#F5F8FC]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              <p className="font-mono-tech text-xs text-[#00D9FF]">
                {activeEvent.eventType} · {activeEvent.status}
              </p>
              <h3 className="mt-2 font-display text-2xl font-bold text-[#F5F8FC]">
                {activeEvent.title}
              </h3>
              <div className="mt-3 flex flex-wrap gap-5 text-xs text-[#A1AFBD]">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5 text-[#00D9FF]" />
                  {activeEvent.date} · {activeEvent.time}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-[#00D9FF]" />
                  {activeEvent.location}
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono-tech">
                  <Users className="h-3.5 w-3.5 text-[#00D9FF]" />
                  {activeEvent.registeredCount} / {activeEvent.capacity} Registered
                </span>
              </div>
              <p className="mt-4 text-sm leading-relaxed text-[#A1AFBD]">
                {activeEvent.description}
              </p>

              {activeEvent.registrationUrl ? (
                <div className="mt-6 border-t border-[#1B2B3B] pt-6">
                  <a
                    href={activeEvent.registrationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded bg-[#00D9FF] px-5 py-2.5 text-xs font-semibold text-[#05080D]"
                  >
                    <span>Open External Registration Portal</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                </div>
              ) : activeEvent.status === 'Completed' ? (
                <div className="mt-6 rounded border border-[#1B2B3B] bg-[#05080D] p-4 text-xs text-[#A1AFBD]">
                  This event has concluded. Registration is closed.
                </div>
              ) : (
                <form onSubmit={handleRegisterSubmit} className="mt-6 border-t border-[#1B2B3B] pt-6">
                  <h4 className="font-display text-base font-semibold text-[#F5F8FC]">
                    Register for this Session
                  </h4>
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={regForm.fullName}
                      onChange={(e) => setRegForm({ ...regForm, fullName: e.target.value })}
                      className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Student ID"
                      value={regForm.studentId}
                      onChange={(e) => setRegForm({ ...regForm, studentId: e.target.value })}
                      className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Department (e.g. CSE, EEE)"
                      value={regForm.department}
                      onChange={(e) => setRegForm({ ...regForm, department: e.target.value })}
                      className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                    <input
                      type="email"
                      required
                      placeholder="University or Personal Email"
                      value={regForm.email}
                      onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                      className="rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                    <input
                      type="tel"
                      required
                      placeholder="Phone Number"
                      value={regForm.phone}
                      onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                      className="sm:col-span-2 rounded border border-[#1B2B3B] bg-[#05080D] px-3 py-2 text-sm text-[#F5F8FC] focus:border-[#00D9FF] focus:outline-none"
                    />
                  </div>

                  {regFeedback && (
                    <p
                      className={`mt-3 rounded border px-3 py-2 text-xs ${
                        regFeedback.type === 'ok'
                          ? 'border-[#00D9FF]/40 bg-[#00D9FF]/10 text-[#F5F8FC]'
                          : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
                      }`}
                    >
                      {regFeedback.text}
                    </p>
                  )}

                  <div className="mt-4 flex justify-end gap-3">
                    <button
                      type="submit"
                      disabled={regSubmitting}
                      className="rounded bg-[#00D9FF] px-5 py-2.5 text-xs font-semibold text-[#05080D] hover:bg-[#3CE4FF] disabled:opacity-50"
                    >
                      {regSubmitting ? 'Submitting...' : 'Confirm Registration'}
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox Viewer */}
      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#05080D]/95 p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIndex(null)}
        >
          <div className="flex w-full max-w-5xl items-center justify-between pb-4" onClick={(e) => e.stopPropagation()}>
            <div>
              <p className="font-mono-tech text-xs text-[#00D9FF]">
                {filteredGallery[lightboxIndex].category} · {lightboxIndex + 1} / {filteredGallery.length}
              </p>
              <h3 className="font-display text-lg font-semibold text-[#F5F8FC]">
                {filteredGallery[lightboxIndex].title}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close gallery viewer"
              className="rounded border border-[#1B2B3B] bg-[#090F18] p-2 text-[#F5F8FC]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div
            className="relative flex max-h-[76vh] w-full max-w-5xl items-center justify-center overflow-hidden rounded-lg border border-[#1B2B3B] bg-[#090F18]"
            onClick={(e) => e.stopPropagation()}
          >
            <SafeImage
              src={filteredGallery[lightboxIndex].imageUrl}
              alt={filteredGallery[lightboxIndex].title}
              className="max-h-[74vh] w-auto object-contain"
            />
            {filteredGallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((i) =>
                      i === null ? 0 : (i - 1 + filteredGallery.length) % filteredGallery.length,
                    )
                  }
                  aria-label="Previous photograph"
                  className="absolute left-3 rounded-full border border-[#1B2B3B] bg-[#05080D]/85 p-2.5 text-[#F5F8FC] hover:border-[#00D9FF]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIndex((i) => (i === null ? 0 : (i + 1) % filteredGallery.length))
                  }
                  aria-label="Next photograph"
                  className="absolute right-3 rounded-full border border-[#1B2B3B] bg-[#05080D]/85 p-2.5 text-[#F5F8FC] hover:border-[#00D9FF]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          <p className="mt-3 max-w-2xl text-center text-sm text-[#A1AFBD]">
            {filteredGallery[lightboxIndex].caption}
          </p>
        </div>
      )}
    </>
  );
}
