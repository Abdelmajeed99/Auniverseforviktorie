import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mail, Sparkles, X } from 'lucide-react';
import { DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { useGameStore } from '../state/useGameStore';
import {
  submitSecretLetter,
  type SubmitLetterResult,
  type WaxSealStyle,
} from '../services/letterApi';
import { audioManager } from '../audio/AudioManager';

const WAX_SEALS: Array<{ id: WaxSealStyle; label: string; colorClass: string }> = [
  { id: 'crimson-rose', label: 'Crimson Rose', colorClass: 'bg-[#942c39]' },
  { id: 'warm-gold', label: 'Warm Gold', colorClass: 'bg-[#b8893a]' },
  { id: 'pressed-lavender', label: 'Lavender', colorClass: 'bg-[#7d6596]' },
  { id: 'sage-leaf', label: 'Sage Leaf', colorClass: 'bg-[#56744c]' },
];

export function SecretMailboxModal() {
  const activeModal = useGameStore((s) => s.activeModal);
  const closeModal = useGameStore((s) => s.closeModal);
  const markSentLetter = useGameStore((s) => s.markSentLetter);

  const [body, setBody] = useState('');
  const [waxSeal, setWaxSeal] = useState<WaxSealStyle>('crimson-rose');
  const [senderMood, setSenderMood] = useState('');
  const [stage, setStage] = useState<'compose' | 'folding' | 'sealed' | 'delivered'>('compose');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmitLetterResult | null>(null);

  if (activeModal !== 'mailbox') return null;

  const resetAndClose = () => {
    setStage('compose');
    setError(null);
    setBody('');
    setSenderMood('');
    setReceipt(null);
    closeModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmed = body.trim();
    if (!trimmed) {
      setError('Write a few words first, Viki. ♡');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitSecretLetter({
        body: trimmed,
        waxSeal,
        senderMood: senderMood.trim(),
      });

      // Clear local draft immediately so letter text does not linger in React memory/UI
      setBody('');
      setSenderMood('');
      setReceipt(result);
      markSentLetter();

      // Tactile folding -> wax sealing -> mailbox delivery sequence
      audioManager.playPaperRustle();
      setStage('folding');
      window.setTimeout(() => {
        audioManager.playMailboxSound();
        setStage('sealed');
      }, 950);
      window.setTimeout(() => {
        audioManager.playDiscoverChime();
        setStage('delivered');
      }, 2100);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong delivering your letter.');
    } finally {
      setSubmitting(false);
    }
  };

  const { promptTitle, placeholder, submitLabel, confirmationLines } = DEFAULT_GARDEN_STORY.mailbox;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#10140f]/75 p-4 backdrop-blur-xs">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="parchment-surface relative w-full max-w-xl rounded-2xl p-7 text-[#372415] sm:p-9"
      >
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close mailbox"
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#6b4c32] hover:bg-[#8c6642]/15"
        >
          <X className="h-5 w-5" />
        </button>

        <AnimatePresence mode="wait">
          {stage === 'compose' && (
            <motion.form
              key="compose"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scaleY: 0.7 }}
              onSubmit={handleSubmit}
            >
              <div className="flex items-center gap-2 text-[#7e583a]">
                <Mail className="h-4 w-4" />
                <span className="text-[11px] font-semibold tracking-widest uppercase">
                  The Secret 14-Day Letterbox
                </span>
              </div>

              <h2 className="mt-2 font-hand text-3xl text-[#3f2817] sm:text-4xl">
                {promptTitle}
              </h2>
              <p className="mt-1 text-xs text-[#6d4f34]">
                Once dropped in the mailbox, your letter is locked and encrypted for 14 days before
                it can be opened.
              </p>

              <textarea
                rows={7}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder={placeholder}
                maxLength={8000}
                className="font-hand mt-4 w-full rounded-xl border border-[#8b6a46]/35 bg-[#fffaf0]/85 p-4 text-2xl leading-relaxed text-[#2f1e10] placeholder:text-[#9c7e5d] focus:border-[#7c4034] focus:outline-none"
              />

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[#6b4c32]">Wax Seal:</span>
                  {WAX_SEALS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setWaxSeal(s.id)}
                      title={s.label}
                      className={`h-6 w-6 rounded-full ${s.colorClass} transition ${
                        waxSeal === s.id
                          ? 'scale-110 ring-2 ring-[#452a16] ring-offset-2 ring-offset-[#efe0c2]'
                          : 'opacity-70 hover:opacity-100'
                      }`}
                    />
                  ))}
                </div>

                <input
                  type="text"
                  value={senderMood}
                  onChange={(e) => setSenderMood(e.target.value)}
                  placeholder="Optional little note (e.g. smiling)"
                  maxLength={60}
                  className="rounded-lg border border-[#8b6a46]/30 bg-[#fffaf0]/75 px-3 py-1.5 text-xs text-[#3b2716]"
                />
              </div>

              {error && (
                <p className="mt-3 rounded-lg bg-[#942c39]/10 px-3 py-2 text-xs text-[#842430]">
                  {error}
                </p>
              )}

              <div className="mt-5 flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="wax-seal-btn rounded-full px-7 py-2.5 text-sm font-medium text-[#fdf6eb] transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? 'Sealing envelope...' : submitLabel}
                </button>
              </div>
            </motion.form>
          )}

          {stage === 'folding' && (
            <motion.div
              key="folding"
              initial={{ opacity: 0, scaleY: 1 }}
              animate={{ opacity: 1, scaleY: 0.55 }}
              transition={{ duration: 0.7 }}
              className="flex flex-col items-center py-14 text-center"
            >
              <div className="h-28 w-44 rounded-lg border-2 border-[#b79468] bg-[#f7ebd1] shadow-md" />
              <p className="mt-5 font-display text-2xl italic">Folding your parchment...</p>
            </motion.div>
          )}

          {stage === 'sealed' && (
            <motion.div
              key="sealed"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: -12 }}
              transition={{ duration: 0.8 }}
              className="flex flex-col items-center py-12 text-center"
            >
              <div className="relative flex h-32 w-52 items-center justify-center rounded-xl border border-[#a9865b] bg-[#ecd6ad] shadow-xl">
                <motion.div
                  initial={{ scale: 2.2, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 18 }}
                  className="wax-seal-btn flex h-12 w-12 items-center justify-center rounded-full text-lg text-[#fbe9db]"
                >
                  ♡
                </motion.div>
              </div>
              <p className="mt-5 font-display text-2xl italic">
                Sealing with wax &amp; slipping into the mailbox...
              </p>
            </motion.div>
          )}

          {stage === 'delivered' && (
            <motion.div
              key="delivered"
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center py-6 text-center"
            >
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-[#8e2f3d]/15 text-[#8e2f3d]">
                <Sparkles className="h-6 w-6" />
              </div>
              <p className="font-hand text-4xl text-[#3b2515]">{confirmationLines[0]}</p>
              <p className="mt-2 font-display text-xl italic text-[#6b482e]">
                {confirmationLines[1]}
              </p>

              {receipt && (
                <div className="mt-5 rounded-xl border border-[#8b6a46]/25 bg-[#fffaf0]/70 px-5 py-3 text-xs text-[#65482e]">
                  <p>
                    Sealed on{' '}
                    <strong>{new Date(receipt.createdAt).toLocaleString()}</strong>
                  </p>
                  <p className="mt-1">
                    Unlocks after 14 days:{' '}
                    <strong>{new Date(receipt.unlockAt).toLocaleString()}</strong>
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={resetAndClose}
                className="wax-seal-btn mt-6 rounded-full px-7 py-2.5 text-sm font-medium text-[#fdf6eb]"
              >
                Return to the Garden
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
