import { motion } from 'framer-motion';
import { ArrowRight, CalendarHeart, Gamepad2, MessageCircleHeart, Smile, Sparkles } from 'lucide-react';
import { PERSONAL_TIMELINE } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function TimelineScene() {
  const language = useUniverseStore((s) => s.language);
  const goToNextChapter = useUniverseStore((s) => s.goToNextChapter);

  const isCz = language === 'cz';

  const getIcon = (category: string) => {
    if (category === 'first-message') return MessageCircleHeart;
    if (category === 'first-game') return Gamepad2;
    if (category === 'first-joke') return Smile;
    return Sparkles;
  };

  return (
    <div className="universe-scroll fixed inset-0 z-20 px-4 pb-28 pt-24 sm:px-6">
      <div className="mx-auto max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
            {isCz ? PERSONAL_TIMELINE.badgeCz : PERSONAL_TIMELINE.badgeEn}
          </p>
          <h2 className="font-display mt-1 text-3xl italic text-[#f6eee3] sm:text-5xl">
            {isCz ? PERSONAL_TIMELINE.titleCz : PERSONAL_TIMELINE.titleEn}
          </h2>
          <p className="mx-auto mt-2 max-w-lg text-xs text-[#f6eee3]/75 sm:text-sm">
            {isCz ? PERSONAL_TIMELINE.subtitleCz : PERSONAL_TIMELINE.subtitleEn}
          </p>
        </motion.div>

        {/* Vertical Timeline Cards */}
        <div className="relative mt-8 space-y-6 pl-7 sm:pl-9">
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-3 top-4 w-px bg-gradient-to-b from-[#d6b16b]/70 via-[#c98698]/55 to-[#d6b16b]/20 sm:left-4"
          />

          {PERSONAL_TIMELINE.items.map((item, idx) => {
            const Icon = getIcon(item.category);
            const rawDate = isCz ? (item.dateCz?.trim() || item.date.trim()) : item.date.trim();
            const displayDate = rawDate
              ? rawDate
              : isCz
                ? 'Chvíle uchovaná v paměti'
                : 'A moment kept by heart';

            return (
              <motion.article
                key={item.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.45, delay: idx * 0.12 }}
                className="relative"
              >
                {/* Timeline node emblem */}
                <div className="absolute -left-7 top-5 flex h-7 w-7 items-center justify-center rounded-full border border-[#d6b16b]/70 bg-[#2a1220] text-[#fae7be] shadow-[0_0_14px_rgba(214,177,107,0.3)] sm:-left-9 sm:h-8 sm:w-8">
                  <Icon className="h-3.5 w-3.5" />
                </div>

                <div className="fairytale-parchment rounded-2xl p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#8a6532]/20 pb-2.5">
                    <h3 className="font-display text-2xl italic text-[#3d1422]">
                      {isCz ? item.titleCz : item.titleEn}
                    </h3>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#8a6532]/30 bg-[#ede0c6] px-3 py-1 text-[11px] font-medium text-[#5c2c34]">
                      <CalendarHeart className="h-3 w-3 text-[#8a4534]" />
                      {displayDate}
                    </span>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-[#2f1d20] sm:text-[15px]">
                    {isCz ? item.storyCz : item.storyEn}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => {
              universeAudio.playPaperTurn();
              goToNextChapter();
            }}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-full bg-[#421020] px-6 py-2 text-xs font-medium tracking-wider uppercase text-[#fae8c0] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5c162d]"
          >
            {isCz ? 'Pokračovat ke kvízu' : 'Continue to Our Quiz'}
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
