export type WaxSealStyle = 'crimson-rose' | 'warm-gold' | 'pressed-lavender' | 'sage-leaf';

export interface SubmitLetterResult {
  id: string;
  status: 'locked';
  waxSeal: WaxSealStyle;
  createdAt: number;
  unlockAt: number;
  lockDurationDays: number;
  serverNow: number;
  confirmation: string;
}

export interface RecipientLetterSummary {
  id: string;
  waxSeal: WaxSealStyle;
  status: 'locked' | 'unlocked';
  createdAt: number;
  unlockAt: number;
  remainingMs: number;
  openedAt: number | null;
}

export interface UnlockedLetterDetail {
  id: string;
  status: 'unlocked';
  waxSeal: WaxSealStyle;
  senderMood: string;
  body: string;
  createdAt: number;
  unlockAt: number;
  openedAt: number;
}

export async function submitSecretLetter(payload: {
  body: string;
  waxSeal?: WaxSealStyle;
  senderMood?: string;
}): Promise<SubmitLetterResult> {
  const res = await fetch('/api/letters', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not deliver your letter right now.');
  }
  return data as SubmitLetterResult;
}

export async function checkRecipientSession(): Promise<{
  authenticated: boolean;
  serverNow: number;
}> {
  const res = await fetch('/api/recipient/session', { credentials: 'include' });
  const data = await res.json().catch(() => ({ authenticated: false, serverNow: Date.now() }));
  return data;
}

export async function loginRecipient(passphrase: string): Promise<{
  authenticated: boolean;
  serverNow: number;
}> {
  const res = await fetch('/api/recipient/login', {
    method: 'POST',
    credentials: 'include',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ passphrase }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Invalid passphrase.');
  }
  return data;
}

export async function logoutRecipient(): Promise<void> {
  await fetch('/api/recipient/logout', {
    method: 'POST',
    credentials: 'include',
  });
}

export async function fetchRecipientLetters(): Promise<{
  serverNow: number;
  letters: RecipientLetterSummary[];
}> {
  const res = await fetch('/api/recipient/letters', {
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Could not load mailbox.');
  }
  return data;
}

export async function openUnlockedLetter(id: string): Promise<{
  serverNow: number;
  letter: UnlockedLetterDetail;
}> {
  const res = await fetch(`/api/recipient/letters/${encodeURIComponent(id)}`, {
    credentials: 'include',
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'This letter is still sealed.');
  }
  return data;
}
