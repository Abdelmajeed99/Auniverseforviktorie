import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Flower, RotateCcw, Sparkles } from 'lucide-react';
import { CZECH_TRANSLATIONS, PERSONAL_PETAL_PAYOFF } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import {
  pickAPetalBridge,
  subscribePickAPetal,
  type PickAPetalStateSnapshot,
} from '../../three/chapters/PickAPetal3D';

export function PickAPetalOverlay() {
  const cfg = useUniverseStore((s) => s.config.pickAPetal);
  const language = useUniverseStore((s) => s.language);
  const goToChapter = useUniverseStore((s) => s.goToChapter);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.pickAPetal;

  const [snap, setSnap] = useState<PickAPetalStateSnapshot>(() => ({ ...pickAPetalBridge }));
  const [countdown, setCountdown] = useState<number | null>(null);
  const [pausedAutoMove, setPausedAutoMove] = useState(false);

  useEffect(() => {
    setSnap({ ...pickAPetalBridge });
    return subscribePickAPetal(() => {
      setSnap({ ...pickAPetalBridge });
    });
  }, []);

  // Automatically move Viktorie gently to Memory Museum after reading the 7th surprise petal
  useEffect(() => {
    if (!snap.isFinished) {
      setCountdown(null);
      setPausedAutoMove(false);
      return;
    }
    if (pausedAutoMove) return;

    setCountdown(PERSONAL_PETAL_PAYOFF.autoAdvanceDelaySeconds);
    const interval = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(interval);
          goToChapter('museum');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [snap.isFinished, pausedAutoMove, goToChapter]);

  const remaining = Math.max(0, snap.totalPetals - snap.pluckedCount);

  const spokenLine =
    snap.pluckedCount > 0
      ? isCz
        ? snap.isFinished
          ? cz.finalLine
          : cz.petalLines[(snap.pluckedCount - 1) % cz.petalLines.length] ?? cz.finalLine
        : snap.currentLine
      : null;

  const sevenThingsList = isCz
    ? PERSONAL_PETAL_PAYOFF.sevenThingsCz
    : PERSONAL_PETAL_PAYOFF.sevenThings;

  const activePersonalNote =
    snap.pluckedCount > 0
      ? sevenThingsList[Math.min(snap.pluckedCount - 1, sevenThingsList.length - 1)]
      : null;

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
      {/* Header */}
      <div className="text-center">
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
          {isCz ? cz.chapterBadge : 'Chapter IV · A Quiet Little Game'}
        </p>
        <h2 className="font-display mt-1 text-2xl italic text-[#f6eee3] drop-shadow-[0_4px_16px_rgba(0,0,0,0.85)] sm:text-4xl">
          {isCz ? cz.title : cfg.title}
        </h2>
        <p className="mt-1 text-xs text-[#f6eee3]/75 sm:text-sm">{isCz ? cz.subtitle : cfg.subtitle}</p>
        <p className="mt-1 text-[11px] tracking-widest uppercase text-[#c98698]">
          {isCz
            ? cz.remainingLabel(remaining)
            : remaining > 0
              ? `${remaining} ${remaining === 1 ? 'petal' : 'petals'} remaining`
              : 'All petals softly fallen'}
        </p>
      </div>

      {/* Bottom Spoken Petal Line & Controls */}
      <div className="flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {spokenLine ? (
            <motion.div
              key={`${snap.pluckedCount}-${spokenLine}`}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.42 }}
              className={`pointer-events-auto w-full max-w-lg rounded-2xl px-6 py-5 text-center ${
                snap.isFinished ? 'fairytale-parchment' : 'velvet-panel'
              }`}
            >
              {snap.isFinished ? (
                <>
                  <div className="mb-1.5 flex items-center justify-center gap-2 text-xs tracking-[0.2em] uppercase text-[#7c4d35]">
                    <Sparkles className="h-3.5 w-3.5 text-[#b77832]" />
                    <span>{isCz ? cz.finalBadge : 'Petal 7 · The Final Surprise'}</span>
                  </div>
                  <p className="font-display text-2xl italic leading-snug text-[#3d1120] sm:text-3xl">
                    “{spokenLine}”
                  </p>
                  {activePersonalNote && (
                    <p className="font-hand mt-2.5 rounded-xl border border-[#8a6532]/25 bg-[#eee0c4]/85 px-4 py-2 text-xl text-[#4f1927]">
                      {activePersonalNote}
                    </p>
                  )}
                  {!pausedAutoMove && countdown !== null && countdown > 0 && (
                    <p className="mt-3 text-[11px] italic text-[#6d4838]">
                      {isCz
                        ? cz.autoAdvance(countdown)
                        : `Gently guiding you to the Memory Museum in ${countdown}s...`}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        setPausedAutoMove(true);
                        snap.resetFlower?.();
                      }}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#8a6532]/35 px-4 py-2 text-xs text-[#4b2d22] transition hover:bg-[#8a6532]/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      {isCz ? cz.replayLabel : cfg.replayLabel}
                    </button>
                    {!pausedAutoMove && (
                      <button
                        type="button"
                        onClick={() => setPausedAutoMove(true)}
                        className="rounded-full border border-[#8a6532]/25 px-3.5 py-2 text-xs text-[#5d3a2f] hover:bg-[#8a6532]/10"
                      >
                        {isCz ? cz.stayButton : 'Stay a moment'}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => goToChapter('museum')}
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#421020] px-5 py-2 text-xs font-medium text-[#fae8c0] transition hover:bg-[#5c162d]"
                    >
                      {isCz ? cz.visitMuseumButton : 'Visit Memory Museum'}{' '}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </>
              ) : (
                <>
                  <p className="text-[11px] tracking-[0.22em] uppercase text-[#d6b16b]/85">
                    {isCz
                      ? cz.petalCounter(snap.pluckedCount, snap.totalPetals)
                      : `Petal ${snap.pluckedCount} of ${snap.totalPetals}`}
                  </p>
                  <p className="font-display mt-1 text-2xl italic text-[#f6eee3] sm:text-3xl">
                    “{spokenLine}”
                  </p>
                  {activePersonalNote && (
                    <p className="font-hand mt-2 text-xl text-[#fae6ba]">{activePersonalNote}</p>
                  )}
                </>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="petal-prompt"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="velvet-panel pointer-events-auto rounded-full px-5 py-2 text-xs text-[#f6eee3]/85"
            >
              {isCz ? cz.emptyPrompt : 'Click any petal directly on the flower — or pull one below.'}
            </motion.div>
          )}
        </AnimatePresence>

        {!snap.isFinished && (
          <button
            type="button"
            onClick={() => snap.pluckNext?.()}
            className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[#d6b16b]/55 bg-[#421020]/85 px-6 py-2.5 text-xs font-medium tracking-[0.14em] uppercase text-[#fae8c0] shadow-[0_8px_28px_rgba(66,16,32,0.55)] backdrop-blur-md transition hover:scale-[1.03] hover:bg-[#58162c]"
          >
            <Flower className="h-3.5 w-3.5 text-[#d6b16b]" />
            {isCz ? cz.pickButton : 'Pick a Petal'}
          </button>
        )}
      </div>
    </div>
  );
}
