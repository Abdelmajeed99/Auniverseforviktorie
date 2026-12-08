import fs from 'node:fs';
import path from 'node:path';
import { createLetterApp } from './app.mjs';

function loadDotEnvIfPresent() {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIndex = line.indexOf('=');
    if (eqIndex <= 0) continue;
    const key = line.slice(0, eqIndex).trim();
    let value = line.slice(eqIndex + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnvIfPresent();

const port = Number(process.env.PORT || 3001);
const isProduction = process.env.NODE_ENV === 'production';

if (!process.env.RECIPIENT_PASSWORD) {
  console.warn(
    '[Garden Server] RECIPIENT_PASSWORD is not set; using local development default. Set RECIPIENT_PASSWORD in .env before deploying.',
  );
}
if (isProduction && (!process.env.LETTER_SERVER_SECRET || !process.env.LETTER_ENCRYPTION_KEY)) {
  console.warn(
    '[Garden Server] Warning: LETTER_SERVER_SECRET / LETTER_ENCRYPTION_KEY should be explicitly configured in production.',
  );
}

const { app, repo } = createLetterApp({
  isProduction,
  ...(process.env.LETTER_DB_PATH ? { dbPath: process.env.LETTER_DB_PATH } : {}),
});

const server = app.listen(port, (err) => {
  if (err) {
    console.error(`[Garden Server] Failed to listen on port ${port}:`, err.message);
    repo.close();
    process.exit(1);
  }
  console.log(`[Garden Server] Listening on http://localhost:${port} (${isProduction ? 'production' : 'development'})`);
});

function shutdown() {
  server.close(() => {
    repo.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
