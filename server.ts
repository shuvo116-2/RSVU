import crypto from 'crypto';
import dotenv from 'dotenv';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  bootstrapFirstAdmin,
  hasEnvPasscode,
  isBootstrapRequired,
  requireAdmin,
  signSessionToken,
  verifyEnvPasscode,
  verifyPassword,
  verifySessionToken,
  type AuthenticatedRequest,
} from './src/server/auth.ts';
import { getStore, updateStore } from './src/server/db.ts';
import {
  ContactMessageSchema,
  EventRegistrationSchema,
  MembershipApplicationSchema,
} from './src/shared/schemas.ts';
import type {
  AchievementItem,
  CommitteeMember,
  CommitteeSession,
  EventItem,
  GalleryItem,
  GeneralMember,
  MentorItem,
  ProjectItem,
  SiteSettings,
} from './src/types/robotics.ts';

dotenv.config();

const PORT = 3000;
const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

// Simple in-memory IP rate limiter for public form endpoints
const rateBucket = new Map<string, { count: number; resetAt: number }>();
function checkRateLimit(ip: string, limit = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateBucket.get(ip);
  if (!entry || now > entry.resetAt) {
    rateBucket.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (entry.count >= limit) {
    return false;
  }
  entry.count += 1;
  return true;
}

async function verifyTurnstileIfConfigured(token: string | undefined): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  if (!secret) return true; // Not configured — operate gracefully in local/demo mode
  if (!token) return false;
  try {
    const resp = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({ secret, response: token }),
    });
    const json = (await resp.json()) as { success?: boolean };
    return Boolean(json.success);
  } catch {
    return false;
  }
}

function sanitizeSafeUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/uploads/') || trimmed.startsWith('/src/assets/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:' || parsed.protocol === 'mailto:') {
      return trimmed;
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeString(value: unknown, maxLen = 2000): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeStringArray(value: unknown, maxItems = 30): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => (typeof item === 'string' ? item.trim().slice(0, 120) : ''))
    .filter(Boolean)
    .slice(0, maxItems);
}

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.VITE_SUPABASE_URL &&
      process.env.VITE_SUPABASE_ANON_KEY &&
      process.env.VITE_SUPABASE_URL.startsWith('http'),
  );
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded images safely
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Healthcheck
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      backendMode: isSupabaseConfigured() ? 'supabase-configured' : 'local-express',
    });
  });

  // Public bootstrap data (never exposes private applications, messages, or unpublished drafts)
  app.get('/api/public/bootstrap', (_req: Request, res: Response) => {
    const store = getStore();
    res.json({
      backendMode: isSupabaseConfigured() ? 'supabase-configured' : 'local-express',
      settings: store.settings,
      domains: store.domains,
      committeeSessions: [...store.committeeSessions].sort((a, b) => a.displayOrder - b.displayOrder),
      committeeMembers: store.committeeMembers
        .filter((m) => m.isPublished)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      mentors: store.mentors.filter((m) => m.isPublished).sort((a, b) => a.displayOrder - b.displayOrder),
      members: store.members
        .filter((m) => m.approvedForPublic)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      projects: store.projects.filter((p) => p.isPublished).sort((a, b) => a.displayOrder - b.displayOrder),
      events: store.events.filter((e) => e.isPublished),
      achievements: store.achievements
        .filter((a) => a.isPublished)
        .sort((a, b) => a.displayOrder - b.displayOrder),
      gallery: store.gallery.filter((g) => g.isPublished).sort((a, b) => a.displayOrder - b.displayOrder),
    });
  });

  // Public Membership Application submission (Zod + Honeypot + Rate limit + Duplicate check)
  app.post('/api/applications', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip, 10, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
      return;
    }

    const parsed = MembershipApplicationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid application input.' });
      return;
    }

    const data = parsed.data;
    if (data.website && data.website.length > 0) {
      res.status(400).json({ error: 'Submission rejected.' });
      return;
    }

    if (!(await verifyTurnstileIfConfigured(data.turnstileToken))) {
      res.status(400).json({ error: 'Verification check failed. Please retry.' });
      return;
    }

    const store = getStore();
    const duplicate = store.applications.find(
      (a) =>
        a.email.toLowerCase() === data.email.toLowerCase() ||
        a.studentId.toLowerCase() === data.studentId.toLowerCase(),
    );
    if (duplicate) {
      res.status(409).json({
        error: `An application for this email or Student ID is already on file (Reference: ${duplicate.id}).`,
      });
      return;
    }

    const applicationId = `APP-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    updateStore((curr) => ({
      ...curr,
      applications: [
        {
          id: applicationId,
          fullName: data.fullName,
          studentId: data.studentId,
          department: data.department,
          email: data.email,
          phone: data.phone,
          academicTerm: data.academicTerm,
          areasOfInterest: data.areasOfInterest,
          previousExperience: data.previousExperience || '',
          motivation: data.motivation,
          consentAccepted: true,
          status: 'Pending',
          createdAt: new Date().toISOString(),
        },
        ...curr.applications,
      ],
    }));

    res.status(201).json({
      id: applicationId,
      message: 'Your membership application has been recorded for Executive Committee review.',
    });
  });

  // Public Contact Inquiry submission
  app.post('/api/contact', async (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip, 10, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute and try again.' });
      return;
    }

    const parsed = ContactMessageSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid contact input.' });
      return;
    }

    const data = parsed.data;
    if (data.website && data.website.length > 0) {
      res.status(400).json({ error: 'Submission rejected.' });
      return;
    }

    if (!(await verifyTurnstileIfConfigured(data.turnstileToken))) {
      res.status(400).json({ error: 'Verification check failed. Please retry.' });
      return;
    }

    const id = `MSG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    updateStore((curr) => ({
      ...curr,
      contactMessages: [
        {
          id,
          senderName: data.senderName,
          senderEmail: data.senderEmail,
          subject: data.subject,
          message: data.message,
          status: 'Unread',
          createdAt: new Date().toISOString(),
        },
        ...curr.contactMessages,
      ],
    }));

    res.status(201).json({ id, message: 'Message delivered to the society inbox.' });
  });

  // Public Event Registration
  app.post('/api/events/:id/register', (req: Request, res: Response) => {
    const ip = req.ip || 'unknown';
    if (!checkRateLimit(ip, 15, 60_000)) {
      res.status(429).json({ error: 'Too many requests. Please wait a minute.' });
      return;
    }

    const eventId = sanitizeString(req.params.id, 80);
    const parsed = EventRegistrationSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: parsed.error.issues[0]?.message || 'Invalid registration fields.' });
      return;
    }

    const data = parsed.data;
    const store = getStore();
    const targetEvent = store.events.find((e) => e.id === eventId && e.isPublished);
    if (!targetEvent) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    if (targetEvent.status === 'Completed' || targetEvent.status === 'Draft') {
      res.status(400).json({ error: 'Registration is closed for this event.' });
      return;
    }
    if (targetEvent.registeredCount >= targetEvent.capacity) {
      res.status(409).json({ error: 'Event registration capacity has been reached.' });
      return;
    }

    const duplicate = store.eventRegistrations.find(
      (r) =>
        r.eventId === eventId &&
        (r.email.toLowerCase() === data.email.toLowerCase() ||
          r.studentId.toLowerCase() === data.studentId.toLowerCase()),
    );
    if (duplicate) {
      res.status(409).json({
        error: `You are already registered for this event (Confirmation: ${duplicate.id}).`,
      });
      return;
    }

    const regId = `REG-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
    updateStore((curr) => ({
      ...curr,
      events: curr.events.map((ev) =>
        ev.id === eventId ? { ...ev, registeredCount: ev.registeredCount + 1 } : ev,
      ),
      eventRegistrations: [
        {
          id: regId,
          eventId,
          eventTitle: targetEvent.title,
          fullName: data.fullName,
          studentId: data.studentId,
          department: data.department,
          email: data.email,
          phone: data.phone,
          createdAt: new Date().toISOString(),
        },
        ...curr.eventRegistrations,
      ],
    }));

    res.status(201).json({
      registrationId: regId,
      eventTitle: targetEvent.title,
      message: 'Registration confirmed.',
    });
  });

  // Auth Endpoints
  app.get('/api/auth/status', (req: Request, res: Response) => {
    const authHeader = req.headers.authorization;
    let user = null;
    if (authHeader?.startsWith('Bearer ')) {
      user = verifySessionToken(authHeader.slice('Bearer '.length).trim());
    }
    res.json({
      setupRequired: isBootstrapRequired(),
      hasEnvPasscode: hasEnvPasscode(),
      authenticated: Boolean(user),
      user,
    });
  });

  app.post('/api/auth/bootstrap', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const email = sanitizeString(body.email, 160);
    const fullName = sanitizeString(body.fullName, 120);
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !fullName || password.length < 8) {
      res.status(400).json({ error: 'Provide a valid email, full name, and password (min 8 characters).' });
      return;
    }
    try {
      const payload = bootstrapFirstAdmin(email, fullName, password);
      const token = signSessionToken(payload);
      res.status(201).json({ token, user: payload });
    } catch (err) {
      res.status(403).json({ error: err instanceof Error ? err.message : 'Setup locked.' });
    }
  });

  app.post('/api/auth/login', (req: Request, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const email = sanitizeString(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!password) {
      res.status(400).json({ error: 'Password or admin passcode is required.' });
      return;
    }

    // Environment ADMIN_PASSCODE overrides claimed hash when configured
    if (hasEnvPasscode()) {
      if (!verifyEnvPasscode(password)) {
        res.status(401).json({ error: 'Invalid admin credentials.' });
        return;
      }
      const payload = {
        sub: 'admin-env',
        email: email || 'admin@vu.edu.bd',
        fullName: 'Executive Administrator',
        role: 'super_admin' as const,
        exp: Date.now() + 1000 * 60 * 60 * 12,
      };
      res.json({ token: signSessionToken(payload), user: payload });
      return;
    }

    const store = getStore();
    if (!store.adminCredential) {
      res.status(409).json({ error: 'First-run admin setup is required.' });
      return;
    }
    if (email && email !== store.adminCredential.email) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }
    if (!verifyPassword(password, store.adminCredential.salt, store.adminCredential.hash)) {
      res.status(401).json({ error: 'Invalid admin credentials.' });
      return;
    }

    const payload = {
      sub: 'admin-primary',
      email: store.adminCredential.email,
      fullName: store.adminCredential.fullName,
      role: 'super_admin' as const,
      exp: Date.now() + 1000 * 60 * 60 * 12,
    };
    res.json({ token: signSessionToken(payload), user: payload });
  });

  // Protected Image Upload Endpoint
  app.post('/api/upload', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const body = req.body as Record<string, unknown>;
    const dataUrl = typeof body.dataUrl === 'string' ? body.dataUrl : '';
    const match = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only JPEG, PNG, and WebP images are supported.' });
      return;
    }
    const mime = match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 5 * 1024 * 1024) {
      res.status(413).json({ error: 'Image size exceeds 5MB limit.' });
      return;
    }
    const ext = mime === 'image/png' ? '.png' : mime === 'image/webp' ? '.webp' : '.jpg';
    const fileName = `${crypto.randomUUID()}${ext}`;
    const resolved = path.resolve(UPLOADS_DIR, fileName);
    if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(resolved, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  // Protected Admin Bootstrap (includes unpublished drafts + private applications & messages)
  app.get('/api/admin/bootstrap', requireAdmin, (_req: AuthenticatedRequest, res: Response) => {
    const store = getStore();
    res.json({
      backendMode: isSupabaseConfigured() ? 'supabase-configured' : 'local-express',
      settings: store.settings,
      domains: store.domains,
      committeeSessions: [...store.committeeSessions].sort((a, b) => a.displayOrder - b.displayOrder),
      committeeMembers: [...store.committeeMembers].sort((a, b) => a.displayOrder - b.displayOrder),
      mentors: [...store.mentors].sort((a, b) => a.displayOrder - b.displayOrder),
      members: [...store.members].sort((a, b) => a.displayOrder - b.displayOrder),
      projects: [...store.projects].sort((a, b) => a.displayOrder - b.displayOrder),
      events: store.events,
      achievements: [...store.achievements].sort((a, b) => a.displayOrder - b.displayOrder),
      gallery: [...store.gallery].sort((a, b) => a.displayOrder - b.displayOrder),
      applications: store.applications,
      contactMessages: store.contactMessages,
      eventRegistrations: store.eventRegistrations,
    });
  });

  // Admin Site Settings Update
  app.put('/api/admin/settings', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<SiteSettings>;
    const updated = updateStore((curr) => ({
      ...curr,
      settings: {
        societyName: sanitizeString(b.societyName, 160) || curr.settings.societyName,
        institution: sanitizeString(b.institution, 160) || curr.settings.institution,
        location: sanitizeString(b.location, 160) || curr.settings.location,
        heroTagline: sanitizeString(b.heroTagline, 240) || curr.settings.heroTagline,
        heroSubtitle: sanitizeString(b.heroSubtitle, 500) || curr.settings.heroSubtitle,
        aboutHeading: sanitizeString(b.aboutHeading, 160) || curr.settings.aboutHeading,
        aboutUs: sanitizeString(b.aboutUs, 2000) || curr.settings.aboutUs,
        mission: sanitizeString(b.mission, 2000) || curr.settings.mission,
        vision: sanitizeString(b.vision, 2000) || curr.settings.vision,
        whatWeDo: sanitizeString(b.whatWeDo, 2000) || curr.settings.whatWeDo,
        communityStatement: sanitizeString(b.communityStatement, 2000) || curr.settings.communityStatement,
        officialEmail: sanitizeString(b.officialEmail, 160) || curr.settings.officialEmail,
        campusAddress: sanitizeString(b.campusAddress, 300) || curr.settings.campusAddress,
        officeHours: sanitizeString(b.officeHours, 160) || curr.settings.officeHours,
        socialLinks: {
          facebook: sanitizeSafeUrl(b.socialLinks?.facebook) || curr.settings.socialLinks.facebook,
          linkedin: sanitizeSafeUrl(b.socialLinks?.linkedin) || curr.settings.socialLinks.linkedin,
          youtube: sanitizeSafeUrl(b.socialLinks?.youtube) || curr.settings.socialLinks.youtube,
          github: sanitizeSafeUrl(b.socialLinks?.github) || curr.settings.socialLinks.github,
        },
      },
    }));
    res.json(updated.settings);
  });

  // Admin Committee Sessions CRUD
  app.post('/api/admin/committee-sessions', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<CommitteeSession>;
    const yearLabel = sanitizeString(b.yearLabel, 80);
    const title = sanitizeString(b.title, 160);
    if (!yearLabel || !title) {
      res.status(400).json({ error: 'Year label and title are required.' });
      return;
    }
    const item: CommitteeSession = {
      id: `sess-${crypto.randomBytes(4).toString('hex')}`,
      yearLabel,
      title,
      isCurrent: Boolean(b.isCurrent),
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 10,
    };
    updateStore((curr) => ({
      ...curr,
      committeeSessions: [
        ...(item.isCurrent ? curr.committeeSessions.map((s) => ({ ...s, isCurrent: false })) : curr.committeeSessions),
        item,
      ],
    }));
    res.status(201).json(item);
  });

  app.put('/api/admin/committee-sessions/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<CommitteeSession>;
    let found: CommitteeSession | null = null;
    updateStore((curr) => ({
      ...curr,
      committeeSessions: curr.committeeSessions.map((s) => {
        if (s.id !== id) {
          return b.isCurrent ? { ...s, isCurrent: false } : s;
        }
        found = {
          ...s,
          yearLabel: sanitizeString(b.yearLabel, 80) || s.yearLabel,
          title: sanitizeString(b.title, 160) || s.title,
          isCurrent: typeof b.isCurrent === 'boolean' ? b.isCurrent : s.isCurrent,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : s.displayOrder,
        };
        return found;
      }),
    }));
    if (!found) {
      res.status(404).json({ error: 'Session not found.' });
      return;
    }
    res.json(found);
  });

  app.delete('/api/admin/committee-sessions/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({
      ...curr,
      committeeSessions: curr.committeeSessions.filter((s) => s.id !== id),
      committeeMembers: curr.committeeMembers.filter((m) => m.sessionId !== id),
    }));
    res.json({ ok: true });
  });

  // Admin Executive Committee Members CRUD
  app.post('/api/admin/committee-members', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<CommitteeMember>;
    const fullName = sanitizeString(b.fullName, 120);
    const designation = sanitizeString(b.designation, 120);
    const sessionId = sanitizeString(b.sessionId, 80);
    if (!fullName || !designation || !sessionId) {
      res.status(400).json({ error: 'Name, designation, and session are required.' });
      return;
    }
    const item: CommitteeMember = {
      id: `cm-${crypto.randomBytes(4).toString('hex')}`,
      sessionId,
      fullName,
      designation,
      department: sanitizeString(b.department, 120) || 'Varendra University',
      bio: sanitizeString(b.bio, 1200),
      photoUrl: sanitizeSafeUrl(b.photoUrl),
      linkedinUrl: sanitizeSafeUrl(b.linkedinUrl),
      facebookUrl: sanitizeSafeUrl(b.facebookUrl),
      officialEmail: sanitizeString(b.officialEmail, 160),
      isFeaturedLead: Boolean(b.isFeaturedLead),
      isCurrent: b.isCurrent !== false,
      isPublished: b.isPublished !== false,
      isPlaceholder: false,
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 99,
    };
    updateStore((curr) => ({ ...curr, committeeMembers: [...curr.committeeMembers, item] }));
    res.status(201).json(item);
  });

  app.put('/api/admin/committee-members/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<CommitteeMember>;
    let updatedItem: CommitteeMember | null = null;
    updateStore((curr) => ({
      ...curr,
      committeeMembers: curr.committeeMembers.map((m) => {
        if (m.id !== id) return m;
        updatedItem = {
          ...m,
          sessionId: sanitizeString(b.sessionId, 80) || m.sessionId,
          fullName: sanitizeString(b.fullName, 120) || m.fullName,
          designation: sanitizeString(b.designation, 120) || m.designation,
          department: sanitizeString(b.department, 120) || m.department,
          bio: b.bio !== undefined ? sanitizeString(b.bio, 1200) : m.bio,
          photoUrl: b.photoUrl !== undefined ? sanitizeSafeUrl(b.photoUrl) : m.photoUrl,
          linkedinUrl: b.linkedinUrl !== undefined ? sanitizeSafeUrl(b.linkedinUrl) : m.linkedinUrl,
          facebookUrl: b.facebookUrl !== undefined ? sanitizeSafeUrl(b.facebookUrl) : m.facebookUrl,
          officialEmail: b.officialEmail !== undefined ? sanitizeString(b.officialEmail, 160) : m.officialEmail,
          isFeaturedLead: typeof b.isFeaturedLead === 'boolean' ? b.isFeaturedLead : m.isFeaturedLead,
          isCurrent: typeof b.isCurrent === 'boolean' ? b.isCurrent : m.isCurrent,
          isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : m.isPublished,
          isPlaceholder: typeof b.isPlaceholder === 'boolean' ? b.isPlaceholder : false,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : m.displayOrder,
        };
        return updatedItem;
      }),
    }));
    if (!updatedItem) {
      res.status(404).json({ error: 'Committee member not found.' });
      return;
    }
    res.json(updatedItem);
  });

  app.delete('/api/admin/committee-members/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({
      ...curr,
      committeeMembers: curr.committeeMembers.filter((m) => m.id !== id),
    }));
    res.json({ ok: true });
  });

  // Admin Faculty Mentors CRUD
  app.post('/api/admin/mentors', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<MentorItem>;
    const fullName = sanitizeString(b.fullName, 120);
    const officialDesignation = sanitizeString(b.officialDesignation, 140);
    if (!fullName || !officialDesignation) {
      res.status(400).json({ error: 'Mentor name and official designation are required.' });
      return;
    }
    const item: MentorItem = {
      id: `mentor-${crypto.randomBytes(4).toString('hex')}`,
      fullName,
      officialDesignation,
      department: sanitizeString(b.department, 140) || 'Varendra University',
      institution: sanitizeString(b.institution, 140) || 'Varendra University',
      mentorRole: sanitizeString(b.mentorRole, 100) || 'Faculty Mentor',
      bio: sanitizeString(b.bio, 1600),
      expertise: sanitizeStringArray(b.expertise, 12),
      academicBackground: sanitizeString(b.academicBackground, 400),
      photoUrl: sanitizeSafeUrl(b.photoUrl),
      linkedinUrl: sanitizeSafeUrl(b.linkedinUrl),
      officialEmail: sanitizeString(b.officialEmail, 160),
      isPublished: b.isPublished !== false,
      isPlaceholder: false,
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 99,
    };
    updateStore((curr) => ({ ...curr, mentors: [...curr.mentors, item] }));
    res.status(201).json(item);
  });

  app.put('/api/admin/mentors/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<MentorItem>;
    let updatedItem: MentorItem | null = null;
    updateStore((curr) => ({
      ...curr,
      mentors: curr.mentors.map((m) => {
        if (m.id !== id) return m;
        updatedItem = {
          ...m,
          fullName: sanitizeString(b.fullName, 120) || m.fullName,
          officialDesignation: sanitizeString(b.officialDesignation, 140) || m.officialDesignation,
          department: sanitizeString(b.department, 140) || m.department,
          institution: sanitizeString(b.institution, 140) || m.institution,
          mentorRole: sanitizeString(b.mentorRole, 100) || m.mentorRole,
          bio: b.bio !== undefined ? sanitizeString(b.bio, 1600) : m.bio,
          expertise: b.expertise !== undefined ? sanitizeStringArray(b.expertise, 12) : m.expertise,
          academicBackground:
            b.academicBackground !== undefined ? sanitizeString(b.academicBackground, 400) : m.academicBackground,
          photoUrl: b.photoUrl !== undefined ? sanitizeSafeUrl(b.photoUrl) : m.photoUrl,
          linkedinUrl: b.linkedinUrl !== undefined ? sanitizeSafeUrl(b.linkedinUrl) : m.linkedinUrl,
          officialEmail: b.officialEmail !== undefined ? sanitizeString(b.officialEmail, 160) : m.officialEmail,
          isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : m.isPublished,
          isPlaceholder: typeof b.isPlaceholder === 'boolean' ? b.isPlaceholder : false,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : m.displayOrder,
        };
        return updatedItem;
      }),
    }));
    if (!updatedItem) {
      res.status(404).json({ error: 'Mentor not found.' });
      return;
    }
    res.json(updatedItem);
  });

  app.delete('/api/admin/mentors/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({ ...curr, mentors: curr.mentors.filter((m) => m.id !== id) }));
    res.json({ ok: true });
  });

  // Admin General Members CRUD
  app.post('/api/admin/members', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<GeneralMember>;
    const fullName = sanitizeString(b.fullName, 120);
    if (!fullName) {
      res.status(400).json({ error: 'Member name is required.' });
      return;
    }
    const item: GeneralMember = {
      id: `mem-${crypto.randomBytes(4).toString('hex')}`,
      fullName,
      department: sanitizeString(b.department, 120) || 'Varendra University',
      membershipCategory: sanitizeString(b.membershipCategory, 80) || 'General Member',
      areasOfInterest: sanitizeStringArray(b.areasOfInterest, 10),
      photoUrl: sanitizeSafeUrl(b.photoUrl),
      linkedinUrl: sanitizeSafeUrl(b.linkedinUrl),
      githubUrl: sanitizeSafeUrl(b.githubUrl),
      approvedForPublic: b.approvedForPublic !== false,
      isPlaceholder: false,
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 99,
    };
    updateStore((curr) => ({ ...curr, members: [...curr.members, item] }));
    res.status(201).json(item);
  });

  app.put('/api/admin/members/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<GeneralMember>;
    let updatedItem: GeneralMember | null = null;
    updateStore((curr) => ({
      ...curr,
      members: curr.members.map((m) => {
        if (m.id !== id) return m;
        updatedItem = {
          ...m,
          fullName: sanitizeString(b.fullName, 120) || m.fullName,
          department: sanitizeString(b.department, 120) || m.department,
          membershipCategory: sanitizeString(b.membershipCategory, 80) || m.membershipCategory,
          areasOfInterest:
            b.areasOfInterest !== undefined ? sanitizeStringArray(b.areasOfInterest, 10) : m.areasOfInterest,
          photoUrl: b.photoUrl !== undefined ? sanitizeSafeUrl(b.photoUrl) : m.photoUrl,
          linkedinUrl: b.linkedinUrl !== undefined ? sanitizeSafeUrl(b.linkedinUrl) : m.linkedinUrl,
          githubUrl: b.githubUrl !== undefined ? sanitizeSafeUrl(b.githubUrl) : m.githubUrl,
          approvedForPublic: typeof b.approvedForPublic === 'boolean' ? b.approvedForPublic : m.approvedForPublic,
          isPlaceholder: typeof b.isPlaceholder === 'boolean' ? b.isPlaceholder : false,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : m.displayOrder,
        };
        return updatedItem;
      }),
    }));
    if (!updatedItem) {
      res.status(404).json({ error: 'Member not found.' });
      return;
    }
    res.json(updatedItem);
  });

  app.delete('/api/admin/members/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({ ...curr, members: curr.members.filter((m) => m.id !== id) }));
    res.json({ ok: true });
  });

  // Admin Projects CRUD
  app.post('/api/admin/projects', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<ProjectItem>;
    const title = sanitizeString(b.title, 160);
    if (!title) {
      res.status(400).json({ error: 'Project title is required.' });
      return;
    }
    const item: ProjectItem = {
      id: `proj-${crypto.randomBytes(4).toString('hex')}`,
      title,
      category: sanitizeString(b.category, 80) || 'Autonomous Robotics',
      summary: sanitizeString(b.summary, 400),
      description: sanitizeString(b.description, 3000),
      coverImage: sanitizeSafeUrl(b.coverImage),
      galleryImages: sanitizeStringArray(b.galleryImages, 10).map(sanitizeSafeUrl).filter(Boolean),
      technologies: sanitizeStringArray(b.technologies, 16),
      teamMembers: sanitizeStringArray(b.teamMembers, 20),
      status: sanitizeString(b.status, 60) || 'Active Prototype',
      githubUrl: sanitizeSafeUrl(b.githubUrl),
      demoUrl: sanitizeSafeUrl(b.demoUrl),
      isPublished: b.isPublished !== false,
      isExampleTemplate: false,
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 99,
    };
    updateStore((curr) => ({ ...curr, projects: [...curr.projects, item] }));
    res.status(201).json(item);
  });

  app.put('/api/admin/projects/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<ProjectItem>;
    let updatedItem: ProjectItem | null = null;
    updateStore((curr) => ({
      ...curr,
      projects: curr.projects.map((p) => {
        if (p.id !== id) return p;
        updatedItem = {
          ...p,
          title: sanitizeString(b.title, 160) || p.title,
          category: sanitizeString(b.category, 80) || p.category,
          summary: b.summary !== undefined ? sanitizeString(b.summary, 400) : p.summary,
          description: b.description !== undefined ? sanitizeString(b.description, 3000) : p.description,
          coverImage: b.coverImage !== undefined ? sanitizeSafeUrl(b.coverImage) : p.coverImage,
          galleryImages:
            b.galleryImages !== undefined
              ? sanitizeStringArray(b.galleryImages, 10).map(sanitizeSafeUrl).filter(Boolean)
              : p.galleryImages,
          technologies: b.technologies !== undefined ? sanitizeStringArray(b.technologies, 16) : p.technologies,
          teamMembers: b.teamMembers !== undefined ? sanitizeStringArray(b.teamMembers, 20) : p.teamMembers,
          status: sanitizeString(b.status, 60) || p.status,
          githubUrl: b.githubUrl !== undefined ? sanitizeSafeUrl(b.githubUrl) : p.githubUrl,
          demoUrl: b.demoUrl !== undefined ? sanitizeSafeUrl(b.demoUrl) : p.demoUrl,
          isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : p.isPublished,
          isExampleTemplate: typeof b.isExampleTemplate === 'boolean' ? b.isExampleTemplate : false,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : p.displayOrder,
        };
        return updatedItem;
      }),
    }));
    if (!updatedItem) {
      res.status(404).json({ error: 'Project not found.' });
      return;
    }
    res.json(updatedItem);
  });

  app.delete('/api/admin/projects/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({ ...curr, projects: curr.projects.filter((p) => p.id !== id) }));
    res.json({ ok: true });
  });

  // Admin Events CRUD
  app.post('/api/admin/events', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<EventItem>;
    const title = sanitizeString(b.title, 160);
    if (!title) {
      res.status(400).json({ error: 'Event title is required.' });
      return;
    }
    const status =
      b.status === 'Upcoming' || b.status === 'Open' || b.status === 'Completed' || b.status === 'Draft'
        ? b.status
        : 'Upcoming';
    const item: EventItem = {
      id: `evt-${crypto.randomBytes(4).toString('hex')}`,
      title,
      eventType: sanitizeString(b.eventType, 80) || 'Workshop',
      status,
      date: sanitizeString(b.date, 80) || 'TBA',
      time: sanitizeString(b.time, 80) || 'TBA',
      location: sanitizeString(b.location, 160) || 'Varendra University',
      description: sanitizeString(b.description, 3000),
      coverImage: sanitizeSafeUrl(b.coverImage),
      galleryImages: sanitizeStringArray(b.galleryImages, 10).map(sanitizeSafeUrl).filter(Boolean),
      registrationUrl: sanitizeSafeUrl(b.registrationUrl),
      capacity: typeof b.capacity === 'number' && b.capacity > 0 ? b.capacity : 60,
      registeredCount: 0,
      isPublished: b.isPublished !== false,
      isTemplate: false,
    };
    updateStore((curr) => ({ ...curr, events: [item, ...curr.events] }));
    res.status(201).json(item);
  });

  app.put('/api/admin/events/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<EventItem>;
    let updatedItem: EventItem | null = null;
    updateStore((curr) => ({
      ...curr,
      events: curr.events.map((e) => {
        if (e.id !== id) return e;
        const status =
          b.status === 'Upcoming' || b.status === 'Open' || b.status === 'Completed' || b.status === 'Draft'
            ? b.status
            : e.status;
        updatedItem = {
          ...e,
          title: sanitizeString(b.title, 160) || e.title,
          eventType: sanitizeString(b.eventType, 80) || e.eventType,
          status,
          date: sanitizeString(b.date, 80) || e.date,
          time: sanitizeString(b.time, 80) || e.time,
          location: sanitizeString(b.location, 160) || e.location,
          description: b.description !== undefined ? sanitizeString(b.description, 3000) : e.description,
          coverImage: b.coverImage !== undefined ? sanitizeSafeUrl(b.coverImage) : e.coverImage,
          registrationUrl:
            b.registrationUrl !== undefined ? sanitizeSafeUrl(b.registrationUrl) : e.registrationUrl,
          capacity: typeof b.capacity === 'number' && b.capacity > 0 ? b.capacity : e.capacity,
          isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : e.isPublished,
          isTemplate: typeof b.isTemplate === 'boolean' ? b.isTemplate : false,
        };
        return updatedItem;
      }),
    }));
    if (!updatedItem) {
      res.status(404).json({ error: 'Event not found.' });
      return;
    }
    res.json(updatedItem);
  });

  app.delete('/api/admin/events/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({ ...curr, events: curr.events.filter((e) => e.id !== id) }));
    res.json({ ok: true });
  });

  // Admin Achievements CRUD
  app.post('/api/admin/achievements', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<AchievementItem>;
    const title = sanitizeString(b.title, 160);
    if (!title) {
      res.status(400).json({ error: 'Achievement title is required.' });
      return;
    }
    const item: AchievementItem = {
      id: `ach-${crypto.randomBytes(4).toString('hex')}`,
      title,
      eventName: sanitizeString(b.eventName, 160) || 'Robotics Event',
      date: sanitizeString(b.date, 80) || 'TBA',
      category: sanitizeString(b.category, 80) || 'Robotics Competition',
      awardDetails: sanitizeString(b.awardDetails, 160),
      description: sanitizeString(b.description, 2000),
      photoUrl: sanitizeSafeUrl(b.photoUrl),
      certificateUrl: sanitizeSafeUrl(b.certificateUrl),
      participatingMembers: sanitizeStringArray(b.participatingMembers, 20),
      isPublished: b.isPublished !== false,
      isPlaceholder: false,
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 99,
    };
    updateStore((curr) => ({ ...curr, achievements: [item, ...curr.achievements] }));
    res.status(201).json(item);
  });

  app.put('/api/admin/achievements/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const b = req.body as Partial<AchievementItem>;
    let updatedItem: AchievementItem | null = null;
    updateStore((curr) => ({
      ...curr,
      achievements: curr.achievements.map((a) => {
        if (a.id !== id) return a;
        updatedItem = {
          ...a,
          title: sanitizeString(b.title, 160) || a.title,
          eventName: sanitizeString(b.eventName, 160) || a.eventName,
          date: sanitizeString(b.date, 80) || a.date,
          category: sanitizeString(b.category, 80) || a.category,
          awardDetails: b.awardDetails !== undefined ? sanitizeString(b.awardDetails, 160) : a.awardDetails,
          description: b.description !== undefined ? sanitizeString(b.description, 2000) : a.description,
          photoUrl: b.photoUrl !== undefined ? sanitizeSafeUrl(b.photoUrl) : a.photoUrl,
          certificateUrl:
            b.certificateUrl !== undefined ? sanitizeSafeUrl(b.certificateUrl) : a.certificateUrl,
          participatingMembers:
            b.participatingMembers !== undefined
              ? sanitizeStringArray(b.participatingMembers, 20)
              : a.participatingMembers,
          isPublished: typeof b.isPublished === 'boolean' ? b.isPublished : a.isPublished,
          isPlaceholder: typeof b.isPlaceholder === 'boolean' ? b.isPlaceholder : false,
          displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : a.displayOrder,
        };
        return updatedItem;
      }),
    }));
    if (!updatedItem) {
      res.status(404).json({ error: 'Achievement not found.' });
      return;
    }
    res.json(updatedItem);
  });

  app.delete('/api/admin/achievements/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({ ...curr, achievements: curr.achievements.filter((a) => a.id !== id) }));
    res.json({ ok: true });
  });

  // Admin Gallery CRUD
  app.post('/api/admin/gallery', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const b = req.body as Partial<GalleryItem>;
    const title = sanitizeString(b.title, 140);
    const imageUrl = sanitizeSafeUrl(b.imageUrl);
    if (!title || !imageUrl) {
      res.status(400).json({ error: 'Title and valid image URL are required.' });
      return;
    }
    const item: GalleryItem = {
      id: `gal-${crypto.randomBytes(4).toString('hex')}`,
      title,
      category: sanitizeString(b.category, 80) || 'Laboratory Sessions',
      caption: sanitizeString(b.caption, 400),
      imageUrl,
      capturedAt: sanitizeString(b.capturedAt, 80) || 'Archive',
      isPublished: b.isPublished !== false,
      displayOrder: typeof b.displayOrder === 'number' ? b.displayOrder : 99,
    };
    updateStore((curr) => ({ ...curr, gallery: [item, ...curr.gallery] }));
    res.status(201).json(item);
  });

  app.delete('/api/admin/gallery/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    updateStore((curr) => ({ ...curr, gallery: curr.gallery.filter((g) => g.id !== id) }));
    res.json({ ok: true });
  });

  // Admin Application Status Update
  app.patch('/api/admin/applications/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const status = req.body?.status;
    if (status !== 'Pending' && status !== 'Under Review' && status !== 'Approved' && status !== 'Archived') {
      res.status(400).json({ error: 'Invalid application status.' });
      return;
    }
    updateStore((curr) => ({
      ...curr,
      applications: curr.applications.map((a) => (a.id === id ? { ...a, status } : a)),
    }));
    res.json({ ok: true });
  });

  app.patch('/api/admin/messages/:id', requireAdmin, (req: AuthenticatedRequest, res: Response) => {
    const id = req.params.id;
    const status = req.body?.status === 'Reviewed' ? 'Reviewed' : 'Unread';
    updateStore((curr) => ({
      ...curr,
      contactMessages: curr.contactMessages.map((m) => (m.id === id ? { ...m, status } : m)),
    }));
    res.json({ ok: true });
  });

  // Mount Vite middleware in dev, or serve static dist in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Robotics Society of Varendra University server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
