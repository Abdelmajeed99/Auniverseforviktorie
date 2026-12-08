import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createLetterApp } from '../server/app.mjs';
import { FOURTEEN_DAYS_MS } from '../server/db.mjs';

function startTestServer({ nowFn }) {
  const { app, repo } = createLetterApp({
    dbPath: ':memory:',
    recipientPassword: 'test-garden-passphrase',
    serverSecret: 'test-session-secret-0123456789abcdef',
    encryptionSecret: 'test-aes-secret-0123456789abcdef',
    now: nowFn,
    isProduction: false,
  });

  return new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({
        baseUrl: `http://127.0.0.1:${addr.port}`,
        close: () =>
          new Promise((done) => {
            server.close(() => {
              repo.close();
              done();
            });
          }),
      });
    });
  });
}

test('Secret 14-day letter backend enforces server timestamp, auth, and lock policy', async () => {
  let mockNow = 1_765_000_000_000; // fixed deterministic starting timestamp
  const srv = await startTestServer({ nowFn: () => mockNow });

  try {
    // 1. Submit a letter from Viktorie
    const secretText = 'Dear creator, this garden made me smile today! ♡';
    const submitRes = await fetch(`${srv.baseUrl}/api/letters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        body: secretText,
        waxSeal: 'pressed-lavender',
        senderMood: 'smiling',
      }),
    });
    assert.equal(submitRes.status, 201);
    const submitData = await submitRes.json();
    assert.equal(submitData.status, 'locked');
    assert.equal(submitData.createdAt, mockNow);
    assert.equal(submitData.unlockAt, mockNow + FOURTEEN_DAYS_MS);
    assert.equal(submitData.lockDurationDays, 14);
    assert.equal(JSON.stringify(submitData).includes(secretText), false);

    // 2. Public summary exposes ONLY count, never letter body or timestamps
    const summaryRes = await fetch(`${srv.baseUrl}/api/letters/summary`);
    assert.equal(summaryRes.status, 200);
    const summaryData = await summaryRes.json();
    assert.equal(summaryData.sealedCount, 1);
    assert.equal(JSON.stringify(summaryData).includes(secretText), false);

    // 3. Unauthenticated recipient request must be rejected with 401
    const unauthList = await fetch(`${srv.baseUrl}/api/recipient/letters`);
    assert.equal(unauthList.status, 401);
    const unauthOpen = await fetch(`${srv.baseUrl}/api/recipient/letters/${submitData.id}`);
    assert.equal(unauthOpen.status, 401);

    // 4. Wrong passphrase fails with 401
    const badLogin = await fetch(`${srv.baseUrl}/api/recipient/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: 'wrong-password' }),
    });
    assert.equal(badLogin.status, 401);

    // 5. Correct passphrase grants HttpOnly session cookie
    const goodLogin = await fetch(`${srv.baseUrl}/api/recipient/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: 'test-garden-passphrase' }),
    });
    assert.equal(goodLogin.status, 200);
    const cookieHeader = goodLogin.headers.get('set-cookie');
    assert.ok(cookieHeader && cookieHeader.includes('HttpOnly'));
    const cookiePair = cookieHeader.split(';')[0];

    // 6. Advance 6 days: the 12-hour session cookie naturally expired -> 401, then re-login
    mockNow += 6 * 24 * 60 * 60 * 1000;
    const expiredSessionRes = await fetch(`${srv.baseUrl}/api/recipient/letters`, {
      headers: { Cookie: cookiePair },
    });
    assert.equal(expiredSessionRes.status, 401);

    const reloginDay6 = await fetch(`${srv.baseUrl}/api/recipient/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: 'test-garden-passphrase' }),
    });
    assert.equal(reloginDay6.status, 200);
    const cookieDay6 = reloginDay6.headers.get('set-cookie').split(';')[0];

    const midListRes = await fetch(`${srv.baseUrl}/api/recipient/letters`, {
      headers: { Cookie: cookieDay6 },
    });
    assert.equal(midListRes.status, 200);
    const midList = await midListRes.json();
    assert.equal(midList.letters.length, 1);
    assert.equal(midList.letters[0].status, 'locked');
    assert.equal(midList.letters[0].remainingMs, 8 * 24 * 60 * 60 * 1000);
    assert.equal('body' in midList.letters[0], false);
    assert.equal(JSON.stringify(midList).includes(secretText), false);

    const earlyOpenRes = await fetch(`${srv.baseUrl}/api/recipient/letters/${submitData.id}`, {
      headers: { Cookie: cookieDay6 },
    });
    assert.equal(earlyOpenRes.status, 403);
    const earlyOpenJson = await earlyOpenRes.json();
    assert.equal(JSON.stringify(earlyOpenJson).includes(secretText), false);

    // 7. Submit a second letter on day 6 to verify independent unlock dates
    const secondSecret = 'Another little note after visiting the pond.';
    const submitSecond = await fetch(`${srv.baseUrl}/api/letters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ body: secondSecret }),
    });
    const secondData = await submitSecond.json();
    assert.equal(secondData.unlockAt, mockNow + FOURTEEN_DAYS_MS);

    // 8. Advance past day 14 for letter 1 (but only day 8 for letter 2) and re-login
    mockNow += 8 * 24 * 60 * 60 * 1000 + 1000;
    const reloginDay14 = await fetch(`${srv.baseUrl}/api/recipient/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ passphrase: 'test-garden-passphrase' }),
    });
    assert.equal(reloginDay14.status, 200);
    const cookieDay14 = reloginDay14.headers.get('set-cookie').split(';')[0];

    const listDay14Res = await fetch(`${srv.baseUrl}/api/recipient/letters`, {
      headers: { Cookie: cookieDay14 },
    });
    const listDay14 = await listDay14Res.json();
    const firstSummary = listDay14.letters.find((l) => l.id === submitData.id);
    const secondSummary = listDay14.letters.find((l) => l.id === secondData.id);
    assert.equal(firstSummary.status, 'unlocked');
    assert.equal(secondSummary.status, 'locked');

    // First letter opens cleanly and reveals body
    const openFirst = await fetch(`${srv.baseUrl}/api/recipient/letters/${submitData.id}`, {
      headers: { Cookie: cookieDay14 },
    });
    assert.equal(openFirst.status, 200);
    const firstOpenedData = await openFirst.json();
    assert.equal(firstOpenedData.letter.body, secretText);
    assert.equal(firstOpenedData.letter.senderMood, 'smiling');
    assert.equal(firstOpenedData.letter.waxSeal, 'pressed-lavender');

    // Second letter MUST still return 403
    const openSecond = await fetch(`${srv.baseUrl}/api/recipient/letters/${secondData.id}`, {
      headers: { Cookie: cookieDay14 },
    });
    assert.equal(openSecond.status, 403);
    const secondBlocked = await openSecond.json();
    assert.equal(JSON.stringify(secondBlocked).includes(secondSecret), false);
  } finally {
    await srv.close();
  }
});
