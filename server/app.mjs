import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import {
  createLetterRepository,
  FOURTEEN_DAYS_MS,
  hashPasswordScrypt,
  verifyPasswordScrypt,
} from './db.mjs';

const COOKIE_NAME = 'vg_recipient_session';
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours
const VALID_SEALS = new Set(['crimson-rose', 'warm-gold', 'pressed-lavender', 'sage-leaf']);

function parseCookies(cookieHeader = '') {
  const result = {};
  for (const part of cookieHeader.split(';')) {
    const eqIndex = part.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = part.slice(0, eqIndex).trim();
    const value = part.slice(eqIndex + 1).trim();
    if (key) result[key] = decodeURIComponent(value);
  }
  return result;
}

function signSessionPayload(payloadObj, serverSecret) {
  const payloadB64 = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', serverSecret)
    .update(payloadB64)
    .digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token, serverSecret, nowMs) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, providedSig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', serverSecret)
    .update(payloadB64)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (parsed.role !== 'recipient') return null;
    if (typeof parsed.exp !== 'number' || nowMs >= parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function createLetterApp(options = {}) {
  const {
    dbPath = path.resolve(process.cwd(), 'server/data/letters.db'),
    recipientPassword = process.env.RECIPIENT_PASSWORD || 'viktorie-secret-garden-2026',
    serverSecret = process.env.LETTER_SERVER_SECRET || 'dev-only-session-secret-change-in-prod',
    encryptionSecret = process.env.LETTER_ENCRYPTION_KEY || 'dev-only-encryption-secret-change-in-prod',
    now = () => Date.now(),
    distDir = path.resolve(process.cwd(), 'dist'),
    isProduction = process.env.NODE_ENV === 'production',
  } = options;

  const repo = createLetterRepository({ dbPath, encryptionSecret });
  const recipientPasswordHash = hashPasswordScrypt(recipientPassword);

  // Per-IP rate limiter for recipient auth attempts
  const failedAttempts = new Map();
  const MAX_FAILURES = 12;
  const LOCK_WINDOW_MS = 15 * 60 * 1000;

  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  // Prevent browser/proxy caching of sensitive API responses
  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    next();
  });

  function getAuthenticatedSession(req) {
    const cookies = parseCookies(req.headers.cookie || '');
    return verifySessionToken(cookies[COOKIE_NAME], serverSecret, now());
  }

  function requireRecipientAuth(req, res, next) {
    const session = getAuthenticatedSession(req);
    if (!session) {
      res.status(401).json({ error: 'Authentication required to view the private mailbox.' });
      return;
    }
    req.recipientSession = session;
    next();
  }

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, serverNow: now() });
  });

  // Public mailbox summary: returns ONLY count so no message timing/content leaks publicly
  app.get('/api/letters/summary', (_req, res) => {
    res.json({
      sealedCount: repo.countLetters(),
    });
  });

  // Viktorie submits her secret 14-day letter
  app.post('/api/letters', (req, res) => {
    const rawBody = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const rawMood = typeof req.body?.senderMood === 'string' ? req.body.senderMood.trim().slice(0, 80) : '';
    const rawSeal = typeof req.body?.waxSeal === 'string' ? req.body.waxSeal : 'crimson-rose';
    const waxSeal = VALID_SEALS.has(rawSeal) ? rawSeal : 'crimson-rose';

    if (rawBody.length < 1) {
      res.status(400).json({ error: 'Your letter needs at least a few words before sealing.' });
      return;
    }
    if (rawBody.length > 8000) {
      res.status(400).json({ error: 'Your letter is a little too long for this envelope (max 8000 characters).' });
      return;
    }

    const serverNow = now();
    const created = repo.createLetter({
      body: rawBody,
      waxSeal,
      senderMood: rawMood,
      nowMs: serverNow,
    });

    // IMPORTANT: Never echo back letter body or plaintext in the creation response.
    res.status(201).json({
      id: created.id,
      status: 'locked',
      waxSeal: created.waxSeal,
      createdAt: created.createdAtMs,
      unlockAt: created.unlockAtMs,
      lockDurationDays: FOURTEEN_DAYS_MS / (24 * 60 * 60 * 1000),
      serverNow,
      confirmation: 'Your little letter has been delivered.',
    });
  });

  // Check current recipient auth status
  app.get('/api/recipient/session', (req, res) => {
    const session = getAuthenticatedSession(req);
    res.json({
      authenticated: Boolean(session),
      serverNow: now(),
    });
  });

  // Authenticate recipient using server-side scrypt check + HttpOnly cookie
  app.post('/api/recipient/login', (req, res) => {
    const clientIp = req.ip || req.socket?.remoteAddress || 'unknown';
    const currentNow = now();
    const record = failedAttempts.get(clientIp);
    if (record && record.count >= MAX_FAILURES && currentNow - record.lastAt < LOCK_WINDOW_MS) {
      res.status(429).json({
        error: 'Too many passphrase attempts. Please wait a little while before trying again.',
      });
      return;
    }

    const passphrase = typeof req.body?.passphrase === 'string' ? req.body.passphrase : '';
    if (!passphrase || !verifyPasswordScrypt(passphrase, recipientPasswordHash)) {
      const nextCount = record && currentNow - record.lastAt < LOCK_WINDOW_MS ? record.count + 1 : 1;
      failedAttempts.set(clientIp, { count: nextCount, lastAt: currentNow });
      res.status(401).json({ error: 'That passphrase does not match the garden key.' });
      return;
    }

    failedAttempts.delete(clientIp);
    const token = signSessionPayload(
      {
        role: 'recipient',
        iat: currentNow,
        exp: currentNow + SESSION_TTL_MS,
      },
      serverSecret,
    );

    const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
    res.cookie(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: Boolean(isProduction && isHttps),
      maxAge: SESSION_TTL_MS,
      path: '/',
    });

    res.json({
      authenticated: true,
      serverNow: currentNow,
    });
  });

  app.post('/api/recipient/logout', (_req, res) => {
    res.clearCookie(COOKIE_NAME, { path: '/' });
    res.json({ authenticated: false });
  });

  // List all letters for authenticated recipient: NEVER includes letter body!
  app.get('/api/recipient/letters', requireRecipientAuth, (_req, res) => {
    const serverNow = now();
    const letters = repo.listSummaries(serverNow);
    res.json({
      serverNow,
      letters,
    });
  });

  // Open a specific letter ONLY if authenticated AND server clock >= unlock_at_ms
  app.get('/api/recipient/letters/:id', requireRecipientAuth, (req, res) => {
    const serverNow = now();
    const result = repo.openLetterIfUnlocked(req.params.id, serverNow);

    if (result.kind === 'not_found') {
      res.status(404).json({ error: 'Letter not found in the mailbox.' });
      return;
    }

    if (result.kind === 'locked') {
      res.status(403).json({
        error: 'Patience, flower. Some gifts are worth waiting for.',
        serverNow,
        letter: result.meta,
      });
      return;
    }

    res.json({
      serverNow,
      letter: result.letter,
    });
  });

  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir, { index: false }));
    app.get(/^(?!\/api\/).*/, (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return { app, repo };
}
