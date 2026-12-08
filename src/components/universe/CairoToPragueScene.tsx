import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Compass, RotateCcw } from 'lucide-react';
import { PERSONAL_CAIRO_PRAGUE } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function CairoToPragueScene() {
  const language = useUniverseStore((s) => s.language);
  const goToNextChapter = useUniverseStore((s) => s.goToNextChapter);

  const isCz = language === 'cz';
  const [animKey, setAnimKey] = useState(0);
  const [kmDisplay, setKmDisplay] = useState(0);

  useEffect(() => {
    setKmDisplay(0);
    const target = PERSONAL_CAIRO_PRAGUE.distanceKm;
    const duration = 1900;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setKmDisplay(Math.round(eased * target));
      if (p < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [animKey]);

  return (
    <div className="universe-scroll fixed inset-0 z-20 flex flex-col items-center justify-start px-4 pb-24 pt-24 sm:justify-center sm:px-6">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="velvet-panel w-full max-w-3xl rounded-2xl p-5 sm:p-6"
      >
        <div className="text-center">
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
            {isCz ? PERSONAL_CAIRO_PRAGUE.badgeCz : PERSONAL_CAIRO_PRAGUE.badgeEn}
          </p>
          <h2 className="font-display mt-1 text-3xl italic text-[#f6eee3] sm:text-4xl">
            {isCz ? PERSONAL_CAIRO_PRAGUE.titleCz : PERSONAL_CAIRO_PRAGUE.titleEn}
          </h2>
        </div>

        {/* Animated Cartographic Sky Map */}
        <div className="relative mt-5 overflow-hidden rounded-xl border border-[#d6b16b]/30 bg-gradient-to-br from-[#070d21] via-[#131533] to-[#2c1224] p-3 shadow-inner sm:p-4">
          <svg
            key={animKey}
            viewBox="0 0 760 360"
            className="h-48 w-full sm:h-60"
            fill="none"
            role="img"
            aria-label="Animated map connecting Cairo and Prague"
          >
            {/* Subtle Map Graticule */}
            {[90, 180, 270].map((y) => (
              <line
                key={`lat-${y}`}
                x1="0"
                y1={y}
                x2="760"
                y2={y}
                stroke="#d6b16b"
                strokeOpacity="0.09"
                strokeDasharray="4 6"
              />
            ))}
            {[150, 300, 450, 600].map((x) => (
              <line
                key={`lon-${x}`}
                x1={x}
                y1="0"
                x2={x}
                y2="360"
                stroke="#d6b16b"
                strokeOpacity="0.09"
                strokeDasharray="4 6"
              />
            ))}

            {/* Abstract European / Mediterranean / North African Landmass Contours */}
            <path
              d="M60 40 C120 35, 220 32, 310 58 C365 74, 390 112, 340 135 C295 155, 230 148, 185 162 C135 178, 82 145, 58 102 Z"
              fill="#19213a"
              fillOpacity="0.72"
              stroke="#d6b16b"
              strokeOpacity="0.18"
            />
            <path
              d="M360 198 C450 185, 570 192, 690 218 L730 330 L390 335 C375 280, 342 238, 360 198 Z"
              fill="#1f182e"
              fillOpacity="0.78"
              stroke="#d6b16b"
              strokeOpacity="0.18"
            />

            {/* Prague Skyline Accent near NW Pin */}
            <path
              d="M174 102 L174 86 L181 72 L188 86 L188 102 M194 102 L194 82 L201 64 L208 82 L208 102"
              stroke="#e4bf7c"
              strokeOpacity="0.55"
              strokeWidth="1.2"
              fill="#10152b"
            />

            {/* Cairo Pyramids Accent near SE Pin */}
            <path
              d="M542 272 L566 240 L590 272 Z M582 272 L600 248 L618 272 Z"
              fill="#26192c"
              stroke="#d6b16b"
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />

            {/* Dotted Baseline Track */}
            <path
              d="M578 266 Q382 88 192 104"
              stroke="#d6b16b"
              strokeOpacity="0.22"
              strokeWidth="2"
              strokeDasharray="5 6"
            />

            {/* Animated Golden Connecting Line */}
            <motion.path
              d="M578 266 Q382 88 192 104"
              stroke="#f0cb83"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0, opacity: 0.4 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 2.0, ease: 'easeInOut' }}
            />

            {/* Traveling Starlight Spark along Path */}
            <circle r="5" fill="#fff5da">
              <animateMotion
                dur="3.8s"
                repeatCount="indefinite"
                path="M578 266 Q382 88 192 104"
              />
            </circle>

            {/* Cairo Marker */}
            <circle cx="578" cy="266" r="14" fill="#d6b16b" fillOpacity="0.18" />
            <circle cx="578" cy="266" r="6" fill="#e8c37c" />
            <text
              x="578"
              y="296"
              textAnchor="middle"
              fill="#fae7be"
              fontSize="14"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
            >
              {isCz ? 'Káhira · 30.0°N' : 'Cairo · 30.0°N'}
            </text>

            {/* Prague Marker */}
            <circle cx="192" cy="104" r="14" fill="#d89ab0" fillOpacity="0.22" />
            <circle cx="192" cy="104" r="6" fill="#e5a3b5" />
            <text
              x="192"
              y="134"
              textAnchor="middle"
              fill="#f6dfe7"
              fontSize="14"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontStyle="italic"
            >
              {isCz ? 'Praha · 50.1°N' : 'Prague · 50.1°N'}
            </text>
          </svg>

          {/* Animated Distance Counter Pill */}
          <div className="mt-2 flex flex-col items-center justify-center gap-1 border-t border-[#d6b16b]/20 pt-3 text-center">
            <div className="inline-flex items-baseline gap-2">
              <span className="font-display text-4xl font-semibold tracking-wide text-[#fae8c0] sm:text-5xl">
                {kmDisplay.toLocaleString()}
              </span>
              <span className="font-display text-xl italic text-[#d6b16b]">km</span>
            </div>
            <p className="font-hand mt-1 max-w-xl text-2xl leading-snug text-[#f6eee3] sm:text-3xl">
              “{isCz ? PERSONAL_CAIRO_PRAGUE.sweetLineCz : PERSONAL_CAIRO_PRAGUE.sweetLineEn}”
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              universeAudio.playFlowerBloom('distance-chime');
              setAnimKey((k) => k + 1);
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#d6b16b]/40 bg-white/5 px-4 py-1.5 text-xs text-[#fae7be] transition hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            {isCz ? 'Přehrát trasu znovu' : 'Replay flight line'}
          </button>

          <button
            type="button"
            onClick={() => {
              universeAudio.playPaperTurn();
              goToNextChapter();
            }}
            className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#421020] px-6 py-2 text-xs font-medium text-[#fae8c0] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5c162d]"
          >
            <Compass className="h-3.5 w-3.5 text-[#d6b16b]" />
            {isCz ? 'Pokračovat k našemu příběhu' : 'Continue to Our Story'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
