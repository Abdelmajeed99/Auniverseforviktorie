import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { CZECH_TRANSLATIONS, type CustomSceneItem } from '../../config/universeConfig';
import { useUniverseStore } from '../../state/useUniverseStore';
import { loadMediaDataUrl } from '../../utils/mediaStorage';
import { universeAudio } from '../../audio/UniverseAudio';

export function CustomSceneView({ scene }: { scene: CustomSceneItem }) {
  const language = useUniverseStore((s) => s.language);
  const goToNextChapter = useUniverseStore((s) => s.goToNextChapter);
  const [imageSrc, setImageSrc] = useState<string | null>(scene.imageUrl ?? null);
  const [keepsakeShown, setKeepsakeShown] = useState(false);

  const isCz = language === 'cz';
  const cz = CZECH_TRANSLATIONS.customScene;

  useEffect(() => {
    let active = true;
    setKeepsakeShown(false);
    if (scene.imageUrl) {
      setImageSrc(scene.imageUrl);
      return;
    }
    if (scene.imageDataId) {
      void loadMediaDataUrl(scene.imageDataId).then((url) => {
        if (active) setImageSrc(url);
      });
    } else {
      setImageSrc(null);
    }
    return () => {
      active = false;
    };
  }, [scene.id, scene.imageDataId, scene.imageUrl]);

  return (
    <div className="universe-scroll fixed inset-0 z-20 flex flex-col items-center justify-center px-4 pb-20 pt-20 sm:px-6">
      <motion.div
        key={scene.id}
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="fairytale-parchment w-full max-w-2xl rounded-2xl p-6 sm:p-9"
      >
        <p
          className="text-center text-[11px] tracking-[0.28em] uppercase"
          style={{ color: scene.accentColor || '#7f5336' }}
        >
          {scene.badge || (isCz ? cz.addedChapterBadge : 'Added Chapter')}
        </p>
        <h2 className="font-display mt-1 text-center text-3xl italic text-[#381421] sm:text-4xl">
          {scene.title}
        </h2>
        {scene.subtitle && (
          <p className="mt-1 text-center text-xs italic text-[#6c4838] sm:text-sm">
            {scene.subtitle}
          </p>
        )}

        {imageSrc && (
          <div className="mt-5 overflow-hidden rounded-xl border-4 border-[#fffaf0] shadow-md">
            <img src={imageSrc} alt={scene.title} className="max-h-72 w-full object-cover" />
          </div>
        )}

        <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#2f1d20] sm:text-base">
          {scene.prose.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>

        {scene.keepsakeQuote && (
          <div className="mt-6 text-center">
            {keepsakeShown ? (
              <motion.p
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                className="font-hand rounded-xl border border-[#8a6532]/25 bg-[#efe0c4]/80 px-4 py-3 text-2xl text-[#4a1825]"
              >
                “{scene.keepsakeQuote}”
              </motion.p>
            ) : (
              <button
                type="button"
                onClick={() => {
                  universeAudio.playFlowerBloom('crystal-wish');
                  setKeepsakeShown(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#8a6532]/40 px-4 py-1.5 text-xs text-[#4b2d22] hover:bg-[#8a6532]/10"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#a97635]" />
                {isCz ? cz.revealKeepsake : 'Reveal Chapter Keepsake'}
              </button>
            )}
          </div>
        )}

        <div className="mt-6 flex justify-center border-t border-[#8a6532]/20 pt-4">
          <button
            type="button"
            onClick={goToNextChapter}
            className="inline-flex items-center gap-2 rounded-full bg-[#421020] px-6 py-2 text-xs text-[#fae8c0] hover:bg-[#5c162d]"
          >
            {isCz ? cz.continueJourney : 'Continue Journey'} <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </motion.div>
    </div>
  );
}
