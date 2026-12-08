import { AnimatePresence, motion } from 'framer-motion';
import { Music2, Sparkles } from 'lucide-react';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function OpeningOverlay() {
  const opening = useUniverseStore((s) => s.config.opening);
  const audioCfg = useUniverseStore((s) => s.config.audio);
  const centralMessage = useUniverseStore((s) => s.config.centralMessage);
  const envelopeOpened = useUniverseStore((s) => s.progress.envelopeOpened);
  const musicPlaying = useUniverseStore((s) => s.musicPlaying);

  const markEnvelopeOpened = useUniverseStore((s) => s.markEnvelopeOpened);
  const goToChapter = useUniverseStore((s) => s.goToChapter);
  const setMusicPlaying = useUniverseStore((s) => s.setMusicPlaying);

  const handleOpenClick = () => {
    if (envelopeOpened) return;
    universeAudio.playEnvelopeOpen();
    markEnvelopeOpened();
  };

  const handleEnterUniverse = async (withMusic?: boolean) => {
    if (withMusic) {
      await universeAudio.setAudioConfig({
        themePreset: audioCfg.themePreset,
        customAudioDataId: audioCfg.customAudioDataId,
        customAudioUrl: audioCfg.customAudioUrl,
        ambientRainLevel: audioCfg.ambientRainLevel,
      });
      universeAudio.setMusicEnabled(true);
      setMusicPlaying(true);
    }
    universeAudio.playPaperTurn();
    goToChapter('garden');
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between px-4 pb-10 pt-16 sm:px-6 sm:pt-20">
      {/* Top Scene Title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.2 }}
        className="text-center"
      >
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
          Chapter I · Opening
        </p>
        <h1 className="font-display mt-1 text-2xl italic tracking-wide text-[#f6eee3] drop-shadow-[0_4px_18px_rgba(0,0,0,0.85)] sm:text-4xl">
          “{opening.sceneTitle}”
        </h1>
      </motion.div>

      {/* Bottom Envelope Prompt OR Opened Handwritten Letter */}
      <div className="pointer-events-auto flex w-full max-w-xl flex-col items-center">
        <AnimatePresence mode="wait">
          {!envelopeOpened ? (
            <motion.div
              key="sealed-prompt"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.6 }}
              className="velvet-panel w-full max-w-md rounded-2xl px-6 py-5 text-center"
            >
              <p className="font-hand text-2xl text-[#f7e7c4] sm:text-3xl">
                {opening.envelopeFrontTitle}
              </p>
              <p className="mt-1.5 text-sm italic leading-relaxed text-[#f6eee3]/85 sm:text-base">
                {opening.envelopeFrontSubtitle}
              </p>

              <button
                type="button"
                onClick={handleOpenClick}
                className="gold-wax-seal mt-4 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold tracking-[0.16em] uppercase text-[#2c1908] transition hover:scale-[1.03] active:scale-[0.98]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Break the Golden Wax Seal
              </button>
            </motion.div>
          ) : (
            <motion.div
              key="opened-letter"
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.42, delay: 0.12, ease: 'easeOut' }}
              className="fairytale-parchment universe-scroll max-h-[74vh] w-full rounded-2xl px-6 py-5 sm:px-8 sm:py-6"
            >
              <div className="mb-3 flex items-center justify-center gap-3 text-[#8a6532]/75">
                <span className="h-px w-10 bg-[#8a6532]/35" />
                <Sparkles className="h-4 w-4" />
                <span className="h-px w-10 bg-[#8a6532]/35" />
              </div>

              <div className="font-hand space-y-2 text-center text-xl leading-snug text-[#2f1a1f] sm:text-2xl">
                {opening.letterLines.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>

              <p className="mt-4 border-t border-[#8a6532]/20 pt-3 text-center text-xs italic leading-relaxed text-[#5c3c42]/85">
                “{centralMessage}”
              </p>

              <div className="mt-4 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleEnterUniverse(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#421020] via-[#5e172d] to-[#421020] px-7 py-2.5 font-display text-lg italic tracking-wide text-[#f9e7be] shadow-[0_12px_32px_rgba(66,16,32,0.45)] ring-1 ring-[#d6b16b]/55 transition hover:scale-[1.03] hover:shadow-[0_14px_38px_rgba(214,177,107,0.3)]"
                >
                  {opening.enterButtonText}
                </button>

                <div className="flex flex-wrap items-center justify-center gap-4">
                  {!musicPlaying && (
                    <button
                      type="button"
                      onClick={() => handleEnterUniverse(false)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#6e4a35]/85 transition hover:text-[#421020]"
                    >
                      <Music2 className="h-3.5 w-3.5" />
                      Enter quietly without music
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => markEnvelopeOpened(false)}
                    className="text-[11px] text-[#6e4a35]/70 underline-offset-4 transition hover:text-[#421020] hover:underline"
                  >
                    Re-seal envelope
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
