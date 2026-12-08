import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Clock, Sparkles, Star } from 'lucide-react';
import { CZECH_TRANSLATIONS, PERSONAL_TALKING_COUNTER } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

function formatElapsedSince(startIso: string, nowMs: number) {
  const startMs = Date.parse(startIso);
  const diff = Number.isFinite(startMs) ? Math.max(0, nowMs - startMs) : 0;
  const totalSec = Math.floor(diff / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const mins = Math.floor((totalSec % 3600) / 60);
  const secs = totalSec % 60;
  return { days, hours, mins, secs };
}

export function ConstellationOverlay() {
  const constellation = useUniverseStore((s) => s.config.constellation);
  const language = useUniverseStore((s) => s.language);
  const litIds = useUniverseStore((s) => s.progress.litStarIds);
  const completed = useUniverseStore((s) => s.progress.constellationCompleted);
  const activeStarId = useUniverseStore((s) => s.activeStarId);
  const lightStar = useUniverseStore((s) => s.lightStar);
  const revealAllStars = useUniverseStore((s) => s.revealAllStars);
  const goToChapter = useUniverseStore((s) => s.goToChapter);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.constellation;

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);
  const elapsed = formatElapsedSince(PERSONAL_TALKING_COUNTER.startDateIso, nowMs);

  const activeStar =
    constellation.stars.find((s) => s.id === activeStarId) ??
    (litIds.length > 0
      ? constellation.stars.find((s) => s.id === litIds[litIds.length - 1])
      : undefined);

  const activeStarCz = activeStar ? cz.stars[activeStar.id] : undefined;

  const handleStarChipClick = (id: string) => {
    const already = litIds.includes(id);
    const willComplete = !already && litIds.length + 1 >= constellation.stars.length;
    universeAudio.playStarChime(litIds.length, willComplete);
    lightStar(id);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between px-4 pb-16 pt-16 sm:px-6 sm:pt-20">
      {/* Top 05 · 03 Celestial Header */}
      <div className="flex flex-col items-center text-center">
        <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
          {isCz ? cz.chapterBadge : 'Chapter III · Night Sky Dedication'}
        </p>
        <div className="font-display mt-1 text-4xl font-semibold tracking-[0.22em] text-[#fae6ba] drop-shadow-[0_0_24px_rgba(214,177,107,0.45)] sm:text-6xl">
          {constellation.dateDisplay}
        </div>
        <h2 className="font-display mt-1 text-xl italic text-[#f6eee3]/90 sm:text-2xl">
          {isCz ? cz.title : constellation.title}
        </h2>
        <p className="mt-1 text-xs text-[#cbb8e6]/80">
          {isCz
            ? `${cz.awakenedTemplate(litIds.length, constellation.stars.length)} · ${cz.subtitle}`
            : `${litIds.length} of ${constellation.stars.length} stars awakened · ${constellation.subtitle}`}
        </p>

        {/* Star Selector Pills for effortless clicking & accessibility */}
        <div className="pointer-events-auto mt-3 flex max-w-xl flex-wrap justify-center gap-1.5">
          {constellation.stars.map((star, idx) => {
            const isLit = litIds.includes(star.id);
            const isActive = activeStar?.id === star.id;
            return (
              <button
                key={star.id}
                type="button"
                onClick={() => handleStarChipClick(star.id)}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] transition ${
                  isActive
                    ? 'border-[#d6b16b] bg-[#d6b16b]/25 text-[#fff2d1]'
                    : isLit
                      ? 'border-[#d6b16b]/45 bg-white/10 text-[#fae7be]'
                      : 'border-white/15 bg-[#080b1a]/60 text-[#f6eee3]/65 hover:border-[#b8a3d8]/60 hover:text-[#f6eee3]'
                }`}
              >
                <Star
                  className="h-3 w-3"
                  fill={isLit ? '#e6c278' : 'none'}
                  stroke={isLit ? '#e6c278' : '#b8a3d8'}
                />
                <span>{idx + 1}</span>
              </button>
            );
          })}
        </div>

        {/* Live Days Since We Started Talking Counter */}
        <div className="mt-2.5 inline-flex flex-wrap items-center justify-center gap-1.5 rounded-full border border-[#d6b16b]/25 bg-[#080b1a]/75 px-3.5 py-1 text-[11px] text-[#f6eee3]/85 backdrop-blur-md">
          <Clock className="h-3 w-3 shrink-0 text-[#d6b16b]" />
          <span className="font-semibold text-[#fae7be]">{elapsed.days}</span>
          <span className="text-[#cbb8e6]/85">
            {isCz ? PERSONAL_TALKING_COUNTER.labelCz : PERSONAL_TALKING_COUNTER.labelEn}
          </span>
          <span className="text-[#d6b16b]/45">·</span>
          <span className="font-mono text-[10px] tracking-wide text-[#fae7be]/90">
            {String(elapsed.hours).padStart(2, '0')}h {String(elapsed.mins).padStart(2, '0')}m{' '}
            {String(elapsed.secs).padStart(2, '0')}s
          </span>
        </div>
      </div>

      {/* Bottom Star Message / Completion Reveal */}
      <div className="flex flex-col items-center gap-3">
        <AnimatePresence mode="wait">
          {completed ? (
            <motion.div
              key="constellation-complete"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.7 }}
              className="velvet-panel pointer-events-auto w-full max-w-xl rounded-2xl px-6 py-5 text-center"
            >
              <div className="mb-1.5 flex items-center justify-center gap-2 text-xs tracking-[0.22em] uppercase text-[#d6b16b]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{isCz ? cz.connectedBadge : 'Constellation Connected'}</span>
              </div>
              <p className="font-display text-2xl italic leading-snug text-[#fae9c6] sm:text-3xl">
                “{isCz ? cz.revealHeadline : constellation.revealHeadline}”
              </p>
              {activeStar && (
                <p className="mt-2 text-xs italic text-[#d5c7eb]/85">
                  {isCz && activeStarCz ? activeStarCz.message : activeStar.message}
                </p>
              )}
              <div className="mt-4 flex justify-center">
                <button
                  type="button"
                  onClick={() => goToChapter('pick-a-petal')}
                  className="inline-flex items-center gap-2 rounded-full bg-[#421020] px-5 py-2 text-xs font-medium tracking-wide text-[#fae7be] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5b172d]"
                >
                  {isCz ? cz.continueButton : 'Continue to Pick a Petal'}{' '}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ) : activeStar ? (
            <motion.div
              key={activeStar.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="velvet-panel pointer-events-auto w-full max-w-lg rounded-2xl px-6 py-4 text-center"
            >
              <p className="text-[11px] tracking-[0.22em] uppercase text-[#d6b16b]">
                {isCz && activeStarCz ? activeStarCz.label : activeStar.label}
              </p>
              <p className="font-display mt-1 text-xl italic text-[#f6eee3] sm:text-2xl">
                “{isCz && activeStarCz ? activeStarCz.message : activeStar.message}”
              </p>
              {litIds.length >= 2 && (
                <button
                  type="button"
                  onClick={() => {
                    universeAudio.playStarChime(litIds.length, true);
                    revealAllStars();
                  }}
                  className="mt-3 text-[11px] tracking-wider text-[#d6b16b]/80 underline-offset-4 hover:text-[#fae8be] hover:underline"
                >
                  {isCz ? cz.connectRemaining : 'Connect all remaining stars ✧'}
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="constellation-hint"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="pointer-events-auto rounded-full border border-[#d6b16b]/25 bg-[#080b1a]/70 px-5 py-2 text-xs text-[#f6eee3]/80 backdrop-blur-md"
            >
              {isCz
                ? cz.emptyHint
                : 'Click any glowing star in the night sky above to reveal its note.'}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
