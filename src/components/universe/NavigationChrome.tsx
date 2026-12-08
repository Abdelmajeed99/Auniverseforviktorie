import { useState } from 'react';
import {
  BookHeart,
  ChevronLeft,
  ChevronRight,
  Compass,
  Menu,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  CHAPTER_META,
  CZECH_TRANSLATIONS,
  type BuiltInChapterId,
  type ChapterId,
} from '../../config/universeConfig';
import { getOrderedChapters, useUniverseStore } from '../../state/useUniverseStore';
import { universeAudio } from '../../audio/UniverseAudio';

export function NavigationChrome() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const config = useUniverseStore((s) => s.config);
  const progress = useUniverseStore((s) => s.progress);
  const musicPlaying = useUniverseStore((s) => s.musicPlaying);
  const sfxEnabled = useUniverseStore((s) => s.sfxEnabled);
  const qualityTier = useUniverseStore((s) => s.qualityTier);
  const language = useUniverseStore((s) => s.language);
  const isLoaded = useUniverseStore((s) => s.isLoaded);

  const goToChapter = useUniverseStore((s) => s.goToChapter);
  const goToNextChapter = useUniverseStore((s) => s.goToNextChapter);
  const goToPrevChapter = useUniverseStore((s) => s.goToPrevChapter);
  const setMusicPlaying = useUniverseStore((s) => s.setMusicPlaying);
  const setSfxEnabled = useUniverseStore((s) => s.setSfxEnabled);
  const setQualityTier = useUniverseStore((s) => s.setQualityTier);
  const setLanguage = useUniverseStore((s) => s.setLanguage);

  if (!isLoaded) return null;

  const isCz = language === 'cz';
  const navCz = CZECH_TRANSLATIONS.nav;
  const chapters = getOrderedChapters(config);
  const currentIdx = chapters.indexOf(progress.currentChapter);

  const getChapterDisplay = (id: ChapterId) => {
    if (id.startsWith('custom-')) {
      const cid = id.replace('custom-', '');
      const found = config.customScenes.find((s) => s.id === cid);
      return {
        num: '✦',
        short: found?.title.slice(0, 14) || (isCz ? navCz.customShortFallback : 'Chapter'),
        full: found?.title || (isCz ? navCz.customFullFallback : 'Custom Scene'),
      };
    }
    const builtInId = id as BuiltInChapterId;
    const meta = CHAPTER_META[builtInId];
    const czMeta = navCz.chapters[builtInId];
    return {
      num: meta.number,
      short: isCz && czMeta ? czMeta.shortLabel : meta.shortLabel,
      full: isCz && czMeta ? czMeta.label : meta.label,
    };
  };

  const handleToggleMusic = async () => {
    const next = !musicPlaying;
    await universeAudio.setAudioConfig({
      themePreset: config.audio.themePreset,
      customAudioDataId: config.audio.customAudioDataId,
      customAudioUrl: config.audio.customAudioUrl,
      ambientRainLevel: config.audio.ambientRainLevel,
    });
    universeAudio.setMusicEnabled(next);
    setMusicPlaying(next);
  };

  const handleToggleSfx = () => {
    const next = !sfxEnabled;
    universeAudio.setSfxEnabled(next);
    setSfxEnabled(next);
  };

  const qualityLabel = isCz
    ? qualityTier === 'cinematic'
      ? navCz.qualityCinematic
      : navCz.qualityBalanced
    : qualityTier;

  return (
    <>
      {/* Top Fairytale Navigation Bar */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-center justify-between gap-1.5 px-2.5 py-2.5 sm:gap-3 sm:px-6 sm:py-3">
        {/* Brand Emblem */}
        <div className="pointer-events-auto flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-full border border-[#d6b16b]/25 bg-[#080b1a]/75 px-3 py-1.5 backdrop-blur-md sm:gap-2">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#d6b16b] sm:h-4 sm:w-4" />
          <span className="font-display text-sm italic tracking-wide text-[#f6eee3] sm:text-base xl:text-lg">
            {config.recipientName}
          </span>
          <span className="hidden text-xs text-[#d6b16b]/70 xl:inline">
            · {isCz ? CZECH_TRANSLATIONS.common.birthDateDisplay : config.birthDateDisplay}
          </span>
        </div>

        {/* Desktop Chapter Compass Pills */}
        <nav
          aria-label={isCz ? navCz.chaptersTitle : 'Universe Chapters'}
          className="no-scrollbar pointer-events-auto hidden min-w-0 items-center gap-0.5 overflow-x-auto rounded-full border border-[#d6b16b]/20 bg-[#080b1a]/70 px-1.5 py-1 backdrop-blur-md lg:flex"
        >
          {chapters.map((ch) => {
            const info = getChapterDisplay(ch);
            const active = progress.currentChapter === ch;
            const visited = progress.visitedChapters.includes(ch);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => goToChapter(ch)}
                title={info.full}
                className={`flex shrink-0 items-center gap-1 rounded-full px-1.5 py-1 text-[11px] tracking-wide transition 2xl:px-2.5 ${
                  active
                    ? 'bg-[#d6b16b]/25 text-[#f9e7be] ring-1 ring-[#d6b16b]/55'
                    : visited
                      ? 'text-[#f6eee3]/80 hover:bg-white/5 hover:text-[#f6eee3]'
                      : 'text-[#f6eee3]/50 hover:bg-white/5 hover:text-[#f6eee3]/85'
                }`}
              >
                <span className="font-display text-[11px] italic text-[#d6b16b]">{info.num}</span>
                <span>{info.short}</span>
              </button>
            );
          })}
        </nav>

        {/* Right Controls: CZ/EN Toggle, Music, SFX, Quality & Mobile Menu */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setLanguage(isCz ? 'en' : 'cz')}
            aria-label={isCz ? 'Přepnout jazyk čeština nebo angličtina' : 'Toggle language Czech or English'}
            title={isCz ? 'Přepnout CZ / EN' : 'Switch CZ / EN'}
            className="flex min-h-[36px] items-center rounded-full border border-[#d6b16b]/35 bg-[#080b1a]/80 px-2.5 py-1.5 text-[11px] font-medium tracking-wider text-[#fae7be] backdrop-blur-md transition hover:border-[#d6b16b]"
          >
            <span className={isCz ? 'text-[#fae7be]' : 'text-[#f6eee3]/45'}>CZ</span>
            <span className="mx-1 text-[#d6b16b]/45">/</span>
            <span className={!isCz ? 'text-[#fae7be]' : 'text-[#f6eee3]/45'}>EN</span>
          </button>

          <button
            type="button"
            onClick={handleToggleMusic}
            aria-label={
              musicPlaying
                ? isCz
                  ? 'Pozastavit hudbu'
                  : 'Pause music'
                : isCz
                  ? 'Spustit hudbu'
                  : 'Play music'
            }
            className={`flex min-h-[36px] min-w-[36px] items-center justify-center gap-1.5 rounded-full border px-2.5 py-1.5 text-xs backdrop-blur-md transition sm:px-3 ${
              musicPlaying
                ? 'border-[#d6b16b]/60 bg-[#421020]/75 text-[#fae5b8] shadow-[0_0_18px_rgba(214,177,107,0.22)]'
                : 'border-white/15 bg-[#080b1a]/75 text-[#f6eee3]/80 hover:border-[#d6b16b]/45 hover:text-[#f6eee3]'
            }`}
          >
            {musicPlaying ? (
              <Volume2 className="h-3.5 w-3.5 text-[#d6b16b]" />
            ) : (
              <VolumeX className="h-3.5 w-3.5 text-[#c98698]" />
            )}
            <span className="hidden 2xl:inline">
              {musicPlaying ? (isCz ? navCz.musicOn : 'Music On') : isCz ? navCz.musicOff : 'Music Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleToggleSfx}
            title={
              sfxEnabled
                ? isCz
                  ? 'Ztlumit zvukové efekty'
                  : 'Mute sound effects'
                : isCz
                  ? 'Zapnout zvukové efekty'
                  : 'Enable sound effects'
            }
            className="hidden rounded-full border border-white/15 bg-[#080b1a]/75 px-2.5 py-1.5 text-[11px] text-[#f6eee3]/75 backdrop-blur-md transition hover:border-[#d6b16b]/40 2xl:inline-flex"
          >
            {sfxEnabled ? (isCz ? navCz.sfxOn : 'SFX On') : isCz ? navCz.sfxOff : 'SFX Off'}
          </button>

          <button
            type="button"
            onClick={() => setQualityTier(qualityTier === 'cinematic' ? 'balanced' : 'cinematic')}
            title={isCz ? 'Přepnout kvalitu grafiky' : 'Toggle graphics detail'}
            className="hidden rounded-full border border-white/15 bg-[#080b1a]/75 px-2.5 py-1.5 text-[11px] capitalize text-[#f6eee3]/70 backdrop-blur-md transition hover:border-[#d6b16b]/40 2xl:inline-flex"
          >
            {qualityLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label={isCz ? 'Otevřít seznam kapitol' : 'Open chapter navigation'}
            className="flex min-h-[36px] min-w-[36px] items-center justify-center gap-1 rounded-full border border-white/15 bg-[#080b1a]/80 p-2 text-[#f6eee3] backdrop-blur-md lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </header>

      {/* Mobile / Tablet Drawer Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex items-start justify-end bg-black/60 p-4 pt-16 backdrop-blur-sm lg:hidden">
          <div className="velvet-panel w-full max-w-xs rounded-2xl p-5 text-[#f6eee3]">
            <div className="mb-3 flex items-center justify-between border-b border-[#d6b16b]/20 pb-2">
              <span className="font-display flex items-center gap-2 text-lg italic text-[#d6b16b]">
                <Compass className="h-4 w-4" /> {isCz ? navCz.chaptersTitle : 'Chapters'}
              </span>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={isCz ? 'Zavřít navigaci' : 'Close menu'}
                className="rounded-full p-1 text-[#f6eee3]/70 hover:bg-white/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="space-y-1.5">
              {chapters.map((ch) => {
                const info = getChapterDisplay(ch);
                const active = progress.currentChapter === ch;
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => {
                      goToChapter(ch);
                      setMobileMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                      active
                        ? 'bg-[#d6b16b]/20 text-[#fae7be] ring-1 ring-[#d6b16b]/45'
                        : 'text-[#f6eee3]/80 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <span className="font-display italic text-[#d6b16b]">{info.num}.</span>
                      <span>{info.full}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-white/10 pt-3">
              <button
                type="button"
                onClick={handleToggleSfx}
                className="rounded-full border border-white/15 px-3 py-1 text-xs text-[#f6eee3]/80"
              >
                {sfxEnabled ? (isCz ? navCz.sfxOn : 'SFX: On') : isCz ? navCz.sfxOff : 'SFX: Off'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setQualityTier(qualityTier === 'cinematic' ? 'balanced' : 'cinematic')
                }
                className="rounded-full border border-white/15 px-3 py-1 text-xs capitalize text-[#f6eee3]/80"
              >
                {isCz ? `${navCz.qualityLabel}: ${qualityLabel}` : `Quality: ${qualityTier}`}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Subtle Bottom Chapter Stepper (hidden during opening before envelope is opened) */}
      {(progress.currentChapter !== 'opening' || progress.envelopeOpened) && (
        <footer className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex items-center justify-between px-3 py-2.5 sm:px-6 sm:py-3">
          <button
            type="button"
            disabled={currentIdx <= 0}
            onClick={goToPrevChapter}
            className="pointer-events-auto flex min-h-[38px] items-center gap-1 rounded-full border border-white/15 bg-[#080b1a]/70 px-3.5 py-1.5 text-xs text-[#f6eee3]/75 backdrop-blur-md transition hover:border-[#d6b16b]/45 hover:text-[#f6eee3] disabled:pointer-events-none disabled:opacity-0"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{isCz ? navCz.previous : 'Previous'}</span>
          </button>

          <div className="hidden items-center gap-2 rounded-full border border-[#d6b16b]/15 bg-[#080b1a]/60 px-4 py-1 text-[11px] tracking-wider text-[#f6eee3]/60 backdrop-blur-md md:flex">
            <BookHeart className="h-3 w-3 text-[#c98698]" />
            <span className="italic">{isCz ? CZECH_TRANSLATIONS.common.tagline : config.tagline}</span>
          </div>

          <button
            type="button"
            disabled={currentIdx < 0 || currentIdx >= chapters.length - 1}
            onClick={goToNextChapter}
            className="pointer-events-auto flex min-h-[38px] items-center gap-1 rounded-full border border-[#d6b16b]/35 bg-[#421020]/70 px-3.5 py-1.5 text-xs text-[#fae8c0] backdrop-blur-md transition hover:border-[#d6b16b] hover:bg-[#421020]/95 disabled:pointer-events-none disabled:opacity-0"
          >
            <span>{isCz ? navCz.nextChapter : 'Next Chapter'}</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </footer>
      )}
    </>
  );
}
