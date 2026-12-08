import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export const FOURTEEN_DAYS_MS = 14 * 24 * 60 * 60 * 1000;

export function deriveAesKey(rawSecret) {
  return crypto.scryptSync(rawSecret, 'viktorie-garden-letter-aes-salt-v1', 32);
}

export function encryptLetterText(plaintext, aesKey) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', aesKey, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return {
    ciphertext: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

export function decryptLetterText(row, aesKey) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    aesKey,
    Buffer.from(row.iv, 'base64'),
  );
  decipher.setAuthTag(Buffer.from(row.auth_tag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(row.ciphertext, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

export function hashPasswordScrypt(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPasswordScrypt(password, storedHash) {
  const [salt, expectedHex] = String(storedHash).split(':');
  if (!salt || !expectedHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

export function createLetterRepository({ dbPath, encryptionSecret }) {
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec(`
    CREATE TABLE IF NOT EXISTS secret_letters (
      id TEXT PRIMARY KEY,
      ciphertext TEXT NOT NULL,
      iv TEXT NOT NULL,
      auth_tag TEXT NOT NULL,
      wax_seal TEXT NOT NULL DEFAULT 'crimson-rose',
      sender_note TEXT NOT NULL DEFAULT '',
      created_at_ms INTEGER NOT NULL,
      unlock_at_ms INTEGER NOT NULL,
      opened_at_ms INTEGER
    );
    CREATE INDEX IF NOT EXISTS idx_secret_letters_created ON secret_letters (created_at_ms DESC);
  `);

  const aesKey = deriveAesKey(encryptionSecret);

  const insertStmt = db.prepare(`
    INSERT INTO secret_letters (
      id, ciphertext, iv, auth_tag, wax_seal, sender_note, created_at_ms, unlock_at_ms, opened_at_ms
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
  `);

  const listMetaStmt = db.prepare(`
    SELECT id, wax_seal, created_at_ms, unlock_at_ms, opened_at_ms
    FROM secret_letters
    ORDER BY created_at_ms DESC
  `);

  const findMetaByIdStmt = db.prepare(`
    SELECT id, wax_seal, created_at_ms, unlock_at_ms, opened_at_ms
    FROM secret_letters
    WHERE id = ?
  `);

  const findEncryptedByIdStmt = db.prepare(`
    SELECT id, ciphertext, iv, auth_tag, wax_seal, sender_note, created_at_ms, unlock_at_ms, opened_at_ms
    FROM secret_letters
    WHERE id = ?
  `);

  const markOpenedStmt = db.prepare(`
    UPDATE secret_letters
    SET opened_at_ms = COALESCE(opened_at_ms, ?)
    WHERE id = ?
  `);

  const countStmt = db.prepare(`SELECT COUNT(*) AS count FROM secret_letters`);

  return {
    createLetter({ body, waxSeal = 'crimson-rose', senderMood = '', nowMs }) {
      const id = crypto.randomUUID();
      const createdAtMs = Math.floor(nowMs);
      const unlockAtMs = createdAtMs + FOURTEEN_DAYS_MS;
      const { ciphertext, iv, authTag } = encryptLetterText(body, aesKey);

      insertStmt.run(
        id,
        ciphertext,
        iv,
        authTag,
        waxSeal,
        senderMood,
        createdAtMs,
        unlockAtMs,
      );

      return {
        id,
        waxSeal,
        createdAtMs,
        unlockAtMs,
      };
    },

    listSummaries(nowMs) {
      const rows = listMetaStmt.all();
      return rows.map((row) => {
        const unlocked = nowMs >= row.unlock_at_ms;
        return {
          id: row.id,
          waxSeal: row.wax_seal,
          status: unlocked ? 'unlocked' : 'locked',
          createdAt: row.created_at_ms,
          unlockAt: row.unlock_at_ms,
          remainingMs: unlocked ? 0 : Math.max(0, row.unlock_at_ms - nowMs),
          openedAt: row.opened_at_ms ?? null,
        };
      });
    },

    getLetterMeta(id) {
      return findMetaByIdStmt.get(id) ?? null;
    },

    openLetterIfUnlocked(id, nowMs) {
      const meta = findMetaByIdStmt.get(id);
      if (!meta) return { kind: 'not_found' };

      if (nowMs < meta.unlock_at_ms) {
        return {
          kind: 'locked',
          meta: {
            id: meta.id,
            status: 'locked',
            waxSeal: meta.wax_seal,
            createdAt: meta.created_at_ms,
            unlockAt: meta.unlock_at_ms,
            remainingMs: Math.max(0, meta.unlock_at_ms - nowMs),
          },
        };
      }

      const row = findEncryptedByIdStmt.get(id);
      if (!row) return { kind: 'not_found' };

      const openedAtMs = row.opened_at_ms ?? Math.floor(nowMs);
      if (!row.opened_at_ms) {
        markOpenedStmt.run(openedAtMs, id);
      }

      const body = decryptLetterText(row, aesKey);
      return {
        kind: 'unlocked',
        letter: {
          id: row.id,
          status: 'unlocked',
          waxSeal: row.wax_seal,
          senderMood: row.sender_note || '',
          body,
          createdAt: row.created_at_ms,
          unlockAt: row.unlock_at_ms,
          openedAt: openedAtMs,
        },
      };
    },

    countLetters() {
      const row = countStmt.get();
      return Number(row?.count ?? 0);
    },

    close() {
      db.close();
    },
  };
}
