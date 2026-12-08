import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, RotateCcw, Sparkles } from 'lucide-react';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function FinalRoomOverlay() {
  const finalRoom = useUniverseStore((s) => s.config.finalRoom);
  const finalSignature = useUniverseStore((s) => s.config.finalSignature);
  const footerKeepsake = useUniverseStore((s) => s.config.footerKeepsake);
  const centralMessage = useUniverseStore((s) => s.config.centralMessage);

  const finalBookOpened = useUniverseStore((s) => s.progress.finalBookOpened);
  const secretRevealed = useUniverseStore((s) => s.progress.secretRevealed);
  const setFinalBookOpened = useUniverseStore((s) => s.setFinalBookOpened);
  const setSecretRevealed = useUniverseStore((s) => s.setSecretRevealed);
  const goToChapter = useUniverseStore((s) => s.goToChapter);

  const handleOpenBook = () => {
    universeAudio.playEnvelopeOpen();
    setFinalBookOpened(true);
  };

  const handleTriggerSecret = () => {
    universeAudio.playSecretFinale();
    setSecretRevealed(true);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
      {/* Top Header (hidden during Secret Reveal so the floral name owns the starry dome) */}
      <div className="text-center">
        {!secretRevealed && (
          <>
            <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
              Final Chapter · Sanctuary Under Glass
            </p>
            <h2 className="font-display mt-1 text-2xl italic text-[#f6eee3] drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-4xl">
              “{finalRoom.title}”
            </h2>
            {!finalBookOpened && (
              <p className="mx-auto mt-1 max-w-lg text-xs text-[#f6eee3]/80 sm:text-sm">
                {finalRoom.subtitle}
              </p>
            )}
          </>
        )}
      </div>

      {/* Main Content Area */}
      <div className="flex flex-col items-center justify-end">
        <AnimatePresence mode="wait">
          {secretRevealed ? (
            <motion.div
              key="secret-revealed-banner"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.55, delay: 0.25 }}
              className="velvet-panel pointer-events-auto w-full max-w-xl rounded-2xl px-6 py-5 text-center"
            >
              <p className="font-display text-2xl italic leading-snug text-[#fae8c0] sm:text-3xl">
                “{finalRoom.secretRevealLine}”
              </p>
              <p className="mt-2 text-xs italic leading-relaxed text-[#f6eee3]/90 sm:text-sm">
                {centralMessage}
              </p>
              <p className="mt-2.5 text-xs tracking-widest text-[#e6c278]">{footerKeepsake}</p>

              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => setSecretRevealed(false)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#d6b16b]/45 bg-white/5 px-4 py-1.5 text-xs text-[#f6eee3] hover:bg-white/10"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#d6b16b]" />
                  Re-read the final letter
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSecretRevealed(false);
                    goToChapter('opening');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/5 px-4 py-1.5 text-xs text-[#f6eee3]/85 hover:border-[#d6b16b]/55"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  Return to Opening
                </button>
              </div>
            </motion.div>
          ) : finalBookOpened ? (
            <motion.div
              key="final-book-letter"
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5 }}
              className="fairytale-parchment pointer-events-auto flex max-h-[73vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl px-6 py-5 sm:px-9 sm:py-6"
            >
              <div className="mb-3 shrink-0 text-center">
                <p className="text-[10px] tracking-[0.3em] uppercase text-[#7f5336]/85">
                  {finalRoom.bookCoverTitle} · {finalRoom.bookCoverSubtitle}
                </p>
                <div className="mx-auto mt-1.5 h-px w-24 bg-[#8a6532]/35" />
              </div>

              <div className="universe-scroll min-h-0 flex-1 pr-2">
                <p className="font-display text-2xl italic text-[#3f1422] sm:text-3xl">
                  {finalRoom.letterSalutation}
                </p>

                <div className="mt-3 space-y-2.5 text-sm leading-relaxed text-[#2d1b1e] sm:text-[15px]">
                  {finalRoom.letterParagraphs.map((para, i) => (
                    <p key={i}>{para}</p>
                  ))}
                </div>

                <div className="mt-4 text-right">
                  <p className="font-signature text-2xl text-[#5a152c] sm:text-3xl">
                    {finalSignature || finalRoom.letterClosing}
                  </p>
                </div>
              </div>

              <div className="mt-4 shrink-0 border-t border-[#8a6532]/25 pt-3.5 text-center">
                <p className="font-display text-base italic text-[#5e343c]">{footerKeepsake}</p>

                <div className="mt-3">
                  <button
                    type="button"
                    onClick={handleTriggerSecret}
                    className="inline-flex items-center gap-2 rounded-full border border-[#d6b16b]/65 bg-gradient-to-r from-[#3a0d1b] via-[#57152a] to-[#3a0d1b] px-6 py-2 text-xs font-medium tracking-[0.16em] uppercase text-[#fae8bf] shadow-[0_0_26px_rgba(214,177,107,0.3)] transition hover:scale-[1.04] hover:shadow-[0_0_34px_rgba(214,177,107,0.5)]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[#f4d48c]" />
                    {finalRoom.secretButtonLabel}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="closed-book-prompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="velvet-panel pointer-events-auto flex flex-col items-center rounded-2xl px-6 py-5 text-center"
            >
              <p className="font-display text-xl italic text-[#fae7be]">
                {finalRoom.bookCoverTitle} — {finalRoom.bookCoverSubtitle}
              </p>
              <p className="mt-1 text-xs text-[#f6eee3]/75">
                Click the antique book on the pedestal—or open it here.
              </p>
              <button
                type="button"
                onClick={handleOpenBook}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#421020] px-6 py-2.5 text-xs font-medium tracking-wider uppercase text-[#fae8c0] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5b172d]"
              >
                <BookOpen className="h-3.5 w-3.5 text-[#d6b16b]" />
                Open the Antique Book
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
