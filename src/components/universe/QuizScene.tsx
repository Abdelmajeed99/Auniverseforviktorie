import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, HeartHandshake, RotateCcw, Sparkles } from 'lucide-react';
import { PERSONAL_QUIZ } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function QuizScene() {
  const language = useUniverseStore((s) => s.language);
  const goToNextChapter = useUniverseStore((s) => s.goToNextChapter);

  const isCz = language === 'cz';
  const questions = PERSONAL_QUIZ.questions;

  const [stepIdx, setStepIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const activeQ = questions[stepIdx];
  const options = isCz ? activeQ.optionsCz : activeQ.optionsEn;

  const handleSelectOption = (idx: number) => {
    if (selectedIdx !== null) return;
    setSelectedIdx(idx);
    const isCorrect = idx === activeQ.correctIndex;
    if (isCorrect) {
      setScore((s) => s + 1);
      universeAudio.playStarChime(stepIdx, false);
    } else {
      universeAudio.playPaperTurn();
    }
  };

  const handleNext = () => {
    if (stepIdx + 1 >= questions.length) {
      universeAudio.playSecretFinale();
      setFinished(true);
    } else {
      setStepIdx((i) => i + 1);
      setSelectedIdx(null);
    }
  };

  const handleRestart = () => {
    setStepIdx(0);
    setSelectedIdx(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="universe-scroll fixed inset-0 z-20 flex flex-col items-center justify-center px-4 pb-20 pt-20 sm:px-6">
      <div className="w-full max-w-2xl">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-5 text-center"
        >
          <p className="text-[11px] tracking-[0.28em] uppercase text-[#d6b16b]/85">
            {isCz ? PERSONAL_QUIZ.badgeCz : PERSONAL_QUIZ.badgeEn}
          </p>
          <h2 className="font-display mt-1 text-3xl italic text-[#f6eee3] sm:text-4xl">
            {isCz ? PERSONAL_QUIZ.titleCz : PERSONAL_QUIZ.titleEn}
          </h2>
          <p className="mx-auto mt-1 max-w-md text-xs text-[#f6eee3]/75 sm:text-sm">
            {isCz ? PERSONAL_QUIZ.subtitleCz : PERSONAL_QUIZ.subtitleEn}
          </p>
        </motion.div>

        <AnimatePresence mode="wait">
          {!finished ? (
            <motion.div
              key={activeQ.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.35 }}
              className="fairytale-parchment rounded-2xl p-6 sm:p-8"
            >
              <div className="flex items-center justify-between border-b border-[#8a6532]/20 pb-3 text-xs text-[#7f5336]">
                <span className="font-semibold tracking-wider uppercase">
                  {isCz ? `Otázka ${stepIdx + 1} z ${questions.length}` : `Question ${stepIdx + 1} of ${questions.length}`}
                </span>
                <div className="flex items-center gap-1">
                  {questions.map((q, idx) => (
                    <span
                      key={q.id}
                      className={`h-2 w-2 rounded-full ${
                        idx < stepIdx
                          ? 'bg-[#6b4830]'
                          : idx === stepIdx
                            ? 'bg-[#421020]'
                            : 'bg-[#8a6532]/25'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <h3 className="font-display mt-4 text-2xl italic leading-snug text-[#381421] sm:text-3xl">
                {isCz ? activeQ.questionCz : activeQ.questionEn}
              </h3>

              <div className="mt-5 space-y-2.5">
                {options.map((opt, idx) => {
                  const chosen = selectedIdx === idx;
                  const isCorrect = idx === activeQ.correctIndex;
                  const revealed = selectedIdx !== null;
                  let style =
                    'border-[#8a6532]/30 bg-[#fffaf0]/75 text-[#321f22] hover:border-[#5e172d] hover:bg-[#f4e5c8]';
                  if (revealed) {
                    if (isCorrect) {
                      style = 'border-[#4b6f44] bg-[#dfe9d8] text-[#22391f] font-medium';
                    } else if (chosen) {
                      style = 'border-[#9c4c5b] bg-[#f4dde1] text-[#4c1823]';
                    } else {
                      style = 'border-[#8a6532]/20 bg-[#fffaf0]/45 text-[#6a5248] opacity-75';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      disabled={revealed}
                      onClick={() => handleSelectOption(idx)}
                      className={`flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border px-4 py-2.5 text-left text-sm transition ${style}`}
                    >
                      <span>{opt}</span>
                      {revealed && isCorrect && (
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#4b6f44]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {selectedIdx !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 border-t border-[#8a6532]/20 pt-4"
                >
                  <p className="font-hand text-2xl text-[#4f1927]">
                    “{isCz ? activeQ.reactionCz : activeQ.reactionEn}”
                  </p>
                  <div className="mt-3 flex justify-end">
                    <button
                      type="button"
                      onClick={handleNext}
                      className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-[#421020] px-5 py-2 text-xs font-medium text-[#fae8c0] transition hover:bg-[#5c162d]"
                    >
                      {stepIdx + 1 >= questions.length
                        ? isCz
                          ? 'Zobrazit výsledek'
                          : 'See Result'
                        : isCz
                          ? 'Další otázka'
                          : 'Next Question'}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="quiz-result"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="velvet-panel rounded-2xl p-6 text-center sm:p-9"
            >
              <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-[#d6b16b]/50 bg-[#421020] text-[#fae7be]">
                <HeartHandshake className="h-5 w-5" />
              </div>

              <p className="text-xs tracking-[0.26em] uppercase text-[#d6b16b]">
                {isCz ? `Skóre: ${score} z ${questions.length}` : `Score: ${score} of ${questions.length}`}
              </p>

              <h3 className="font-display mt-2 text-2xl italic leading-snug text-[#fae8c0] sm:text-3xl">
                “{isCz ? PERSONAL_QUIZ.resultHeadlineCz : PERSONAL_QUIZ.resultHeadlineEn}”
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#f6eee3]/85">
                {isCz ? PERSONAL_QUIZ.resultNoteCz : PERSONAL_QUIZ.resultNoteEn}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#d6b16b]/40 bg-white/5 px-4 py-2 text-xs text-[#fae7be] hover:bg-white/10"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  {isCz ? 'Zkusit znovu' : 'Play Again'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    universeAudio.playPaperTurn();
                    goToNextChapter();
                  }}
                  className="inline-flex min-h-[38px] items-center gap-2 rounded-full bg-[#421020] px-6 py-2 text-xs font-medium text-[#fae8c0] ring-1 ring-[#d6b16b]/55 transition hover:bg-[#5c162d]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#d6b16b]" />
                  {isCz ? 'Poslední kapitola' : 'Enter Final Chapter'}
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
