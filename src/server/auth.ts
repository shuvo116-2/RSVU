import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { getStore, updateStore } from './db.ts';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

export interface AdminTokenPayload {
  sub: string;
  email: string;
  fullName: string;
  role: 'super_admin';
  exp: number;
}

export interface AuthenticatedRequest extends Request {
  adminUser?: AdminTokenPayload;
}

export function hasEnvPasscode(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export function isBootstrapRequired(): boolean {
  if (hasEnvPasscode()) {
    return false;
  }
  const store = getStore();
  return store.adminCredential === null;
}

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPassword(password: string, salt: string, storedHash: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derived.length !== storedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function verifyEnvPasscode(candidate: string): boolean {
  const configured = process.env.ADMIN_PASSCODE?.trim();
  if (!configured) {
    return false;
  }
  const a = Buffer.from(candidate, 'utf-8');
  const b = Buffer.from(configured, 'utf-8');
  if (a.length !== b.length) {
    return false;
  }
  return crypto.timingSafeEqual(a, b);
}

export function bootstrapFirstAdmin(email: string, fullName: string, password: string): AdminTokenPayload {
  const store = getStore();
  if (hasEnvPasscode()) {
    throw new Error('Admin passcode is managed by environment configuration.');
  }
  if (store.adminCredential !== null) {
    throw new Error('Admin account has already been initialized.');
  }
  const { salt, hash } = hashPassword(password);
  const cleanEmail = email.trim().toLowerCase();
  const cleanName = fullName.trim();
  updateStore((curr) => ({
    ...curr,
    adminCredential: {
      email: cleanEmail,
      fullName: cleanName,
      role: 'super_admin',
      salt,
      hash,
      createdAt: new Date().toISOString(),
    },
  }));
  return {
    sub: 'admin-primary',
    email: cleanEmail,
    fullName: cleanName,
    role: 'super_admin',
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
}

export function signSessionToken(payload: AdminTokenPayload): string {
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf-8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encodedPayload).digest('base64url');
  return `${encodedPayload}.${sig}`;
}

export function verifySessionToken(token: string): AdminTokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) {
    return null;
  }
  const [encodedPayload, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf-8');
  const b = Buffer.from(expectedSig, 'utf-8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf-8')) as AdminTokenPayload;
    if (!parsed.exp || Date.now() > parsed.exp || parsed.role !== 'super_admin') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = header.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Invalid or expired session token.' });
    return;
  }
  req.adminUser = payload;
  next();
}
