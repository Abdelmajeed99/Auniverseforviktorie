import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, KeyRound, Lock, LogOut, MailOpen, RefreshCw } from 'lucide-react';
import {
  checkRecipientSession,
  fetchRecipientLetters,
  loginRecipient,
  logoutRecipient,
  openUnlockedLetter,
  type RecipientLetterSummary,
  type UnlockedLetterDetail,
} from '../services/letterApi';

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return `${days}d · ${String(hours).padStart(2, '0')}h · ${String(mins).padStart(2, '0')}m · ${String(secs).padStart(2, '0')}s`;
}

const SEAL_BADGE: Record<string, { label: string; bg: string }> = {
  'crimson-rose': { label: 'Crimson Rose Seal', bg: 'bg-[#922c39]' },
  'warm-gold': { label: 'Warm Gold Seal', bg: 'bg-[#b38333]' },
  'pressed-lavender': { label: 'Lavender Seal', bg: 'bg-[#7c6296]' },
  'sage-leaf': { label: 'Sage Leaf Seal', bg: 'bg-[#547349]' },
};

export function RecipientPortalPage() {
  const [checking, setChecking] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [passphrase, setPassphrase] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [letters, setLetters] = useState<RecipientLetterSummary[]>([]);
  const [serverOffsetMs, setServerOffsetMs] = useState(0);
  const [tickNow, setTickNow] = useState(Date.now());
  const [loadingLetters, setLoadingLetters] = useState(false);
  const [openedLetter, setOpenedLetter] = useState<UnlockedLetterDetail | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);

  useEffect(() => {
    document.body.classList.add('recipient-scroll');
    return () => document.body.classList.remove('recipient-scroll');
  }, []);

  const loadLetters = useCallback(async () => {
    setLoadingLetters(true);
    setOpenError(null);
    try {
      const data = await fetchRecipientLetters();
      setServerOffsetMs(data.serverNow - Date.now());
      setLetters(data.letters);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Session expired.');
      setAuthenticated(false);
    } finally {
      setLoadingLetters(false);
    }
  }, []);

  useEffect(() => {
    checkRecipientSession()
      .then((s) => {
        setAuthenticated(s.authenticated);
        setServerOffsetMs(s.serverNow - Date.now());
        if (s.authenticated) return loadLetters();
        return undefined;
      })
      .finally(() => setChecking(false));
  }, [loadLetters]);

  // Live 1-second server-clock synchronized tick
  useEffect(() => {
    if (!authenticated) return;
    const id = window.setInterval(() => setTickNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = await loginRecipient(passphrase);
      setPassphrase('');
      setServerOffsetMs(res.serverNow - Date.now());
      setAuthenticated(true);
      await loadLetters();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Invalid passphrase.');
    }
  };

  const handleLogout = async () => {
    await logoutRecipient();
    setAuthenticated(false);
    setLetters([]);
    setOpenedLetter(null);
  };

  const handleOpenLetter = async (id: string) => {
    setOpenError(null);
    try {
      const res = await openUnlockedLetter(id);
      setServerOffsetMs(res.serverNow - Date.now());
      setOpenedLetter(res.letter);
      await loadLetters();
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : 'Letter is still sealed.');
    }
  };

  const estimatedServerNow = tickNow + serverOffsetMs;

  return (
    <div className="min-h-screen bg-[#191f17] px-4 py-10 text-[#f5ebd6] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-between">
          <a
            href="/"
            className="wood-plaque inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-[#f3e5c7] transition hover:brightness-110"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return to Viktorie&apos;s Garden
          </a>

          {authenticated && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={loadLetters}
                className="wood-plaque flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${loadingLetters ? 'animate-spin' : ''}`} />
                Sync Server Time
              </button>
              <button
                type="button"
                onClick={handleLogout}
                className="wood-plaque flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" />
                Lock Mailbox
              </button>
            </div>
          )}
        </div>

        <div className="text-center">
          <p className="text-xs tracking-widest text-[#d4bc8e] uppercase">
            Private Recipient Desk
          </p>
          <h1 className="mt-1 font-display text-4xl italic text-[#faf0dc]">
            Letters from the Secret Mailbox
          </h1>
        </div>

        {checking ? (
          <div className="mt-14 text-center text-sm text-[#d6c7a8]">
            Checking the wax seal...
          </div>
        ) : !authenticated ? (
          <motion.form
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            onSubmit={handleLogin}
            className="parchment-surface mx-auto mt-10 max-w-md rounded-2xl p-8 text-[#382414]"
          >
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#8c3240]/15 text-[#8c3240]">
              <KeyRound className="h-5 w-5" />
            </div>
            <h2 className="text-center font-display text-2xl italic">
              Recipient Key Required
            </h2>
            <p className="mt-1 text-center text-xs text-[#6d4f34]">
              Enter your private recipient passphrase to inspect the mailbox countdown or open
              unlocked letters.
            </p>

            <input
              type="password"
              value={passphrase}
              onChange={(e) => setPassphrase(e.target.value)}
              placeholder="Private garden passphrase"
              required
              className="mt-5 w-full rounded-xl border border-[#8b6a46]/40 bg-[#fffaf0]/85 px-4 py-2.5 text-sm text-[#321f11] focus:border-[#8c3240] focus:outline-none"
            />

            {authError && (
              <p className="mt-3 rounded-lg bg-[#942c39]/12 px-3 py-2 text-xs text-[#82222f]">
                {authError}
              </p>
            )}

            <button
              type="submit"
              className="wax-seal-btn mt-5 w-full rounded-full py-2.5 text-sm font-medium text-[#fdf6eb]"
            >
              Unlock Private Mailbox
            </button>
          </motion.form>
        ) : (
          <div className="mt-10 space-y-6">
            {openError && (
              <div className="rounded-xl border border-[#e39b9b]/40 bg-[#4b2327]/70 px-4 py-3 text-center text-xs text-[#fde2e2]">
                {openError}
              </div>
            )}

            {letters.length === 0 ? (
              <div className="parchment-surface rounded-2xl p-10 text-center text-[#3b2716]">
                <p className="font-hand text-3xl">The mailbox is empty for now.</p>
                <p className="mt-2 text-xs text-[#6e5035]">
                  When Viktorie leaves a secret letter inside the cottage mailbox, it will appear
                  here with a 14-day wax seal.
                </p>
              </div>
            ) : (
              letters.map((letter) => {
                const liveRemaining = Math.max(0, letter.unlockAt - estimatedServerNow);
                const isReady = letter.status === 'unlocked' || liveRemaining === 0;
                const sealInfo = SEAL_BADGE[letter.waxSeal] ?? SEAL_BADGE['crimson-rose'];

                return (
                  <motion.div
                    key={letter.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="parchment-surface relative overflow-hidden rounded-2xl p-7 text-[#372415] sm:p-8"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#8b6a46]/25 pb-4">
                      <div className="flex items-center gap-3">
                        <span
                          className={`flex h-9 w-9 items-center justify-center rounded-full text-sm text-[#fdf5eb] ${sealInfo.bg}`}
                        >
                          ♡
                        </span>
                        <div>
                          <p className="text-[11px] font-semibold tracking-wider text-[#7c5838] uppercase">
                            {sealInfo.label}
                          </p>
                          <p className="text-xs text-[#5d4229]">
                            Delivered {new Date(letter.createdAt).toLocaleString()}
                          </p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
                          isReady
                            ? 'bg-[#56744c]/18 text-[#36532d]'
                            : 'bg-[#8c3240]/15 text-[#7d2431]'
                        }`}
                      >
                        {isReady ? <MailOpen className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />}
                        {isReady ? 'Unlocked & Ready' : 'Wax Sealed'}
                      </span>
                    </div>

                    {!isReady ? (
                      <div className="py-6 text-center">
                        <p className="font-hand text-3xl text-[#3f2817]">
                          &ldquo;Someone left a little something for you.&rdquo;
                        </p>
                        <p className="mt-1.5 font-display text-lg italic text-[#6c4c31]">
                          Patience, flower. Some gifts are worth waiting for.
                        </p>

                        <div className="mt-5 inline-block rounded-xl border border-[#8b6a46]/30 bg-[#fffaf0]/75 px-6 py-3">
                          <p className="text-[10px] tracking-widest text-[#7c5838] uppercase">
                            Server-Verified Countdown
                          </p>
                          <p className="mt-1 font-display text-2xl font-semibold tracking-wider text-[#4e2d1b]">
                            {formatCountdown(liveRemaining)}
                          </p>
                          <p className="mt-1 text-[11px] text-[#7a5b3e]">
                            Unlocks on {new Date(letter.unlockAt).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="py-5 text-center">
                        <p className="font-display text-2xl italic text-[#412b18]">
                          Two weeks have passed — the wax seal is ready to open.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleOpenLetter(letter.id)}
                          className="wax-seal-btn mt-4 rounded-full px-7 py-2.5 text-sm font-medium text-[#fdf6eb] transition hover:brightness-110"
                        >
                          Break Wax Seal &amp; Read Letter 💌
                        </button>
                      </div>
                    )}
                  </motion.div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Unfolded Unlocked Letter Modal */}
      <AnimatePresence>
        {openedLetter && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0f130e]/80 p-4 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scaleY: 0.35, y: 20 }}
              animate={{ opacity: 1, scaleY: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.55 }}
              className="parchment-surface parchment-scroll relative max-h-[88vh] w-full max-w-xl overflow-y-auto rounded-2xl p-8 text-[#342113] sm:p-10"
            >
              <p className="text-[11px] tracking-widest text-[#7d5839] uppercase">
                From Viktorie · Delivered {new Date(openedLetter.createdAt).toLocaleDateString()}
              </p>
              {openedLetter.senderMood && (
                <p className="mt-1 text-xs italic text-[#7a5b3e]">
                  Mood while writing: {openedLetter.senderMood}
                </p>
              )}

              <div className="my-5 border-y border-[#8b6a46]/25 py-6">
                <p className="font-hand whitespace-pre-wrap text-3xl leading-relaxed text-[#2c1b0e]">
                  {openedLetter.body}
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setOpenedLetter(null)}
                  className="wax-seal-btn rounded-full px-6 py-2 text-xs font-medium text-[#fdf6eb]"
                >
                  Fold Letter Carefully
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
