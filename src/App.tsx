import { useEffect, useState } from 'react';
import { CZECH_TRANSLATIONS } from './config/universeConfig';
import {
  applyThemeCssVariables,
  useUniverseStore,
} from './state/useUniverseStore';
import { UniverseCanvas } from './three/UniverseCanvas';
import { LoadingCurtain } from './components/universe/LoadingCurtain';
import { NavigationChrome } from './components/universe/NavigationChrome';
import { OpeningOverlay } from './components/universe/OpeningOverlay';
import { GardenOverlay } from './components/universe/GardenOverlay';
import { ConstellationOverlay } from './components/universe/ConstellationOverlay';
import { PickAPetalOverlay } from './components/universe/PickAPetalOverlay';
import { MemoryMuseumScene } from './components/universe/MemoryMuseumScene';
import { PostcardScene } from './components/universe/PostcardScene';
import { CairoToPragueScene } from './components/universe/CairoToPragueScene';
import { TimelineScene } from './components/universe/TimelineScene';
import { QuizScene } from './components/universe/QuizScene';
import { FinalRoomOverlay } from './components/universe/FinalRoomOverlay';
import { CustomSceneView } from './components/universe/CustomSceneView';
import { PersonalizationDashboard } from './components/universe/PersonalizationDashboard';
import {
  FairytaleErrorBoundary,
  StarlightBackdropFallback,
} from './components/universe/StarlightBackdropFallback';
import { RecipientPortalPage } from './pages/RecipientPortalPage';
import { universeAudio } from './audio/UniverseAudio';

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

function ViktorieUniverseExperience() {
  const config = useUniverseStore((s) => s.config);
  const language = useUniverseStore((s) => s.language);
  const chapter = useUniverseStore((s) => s.progress.currentChapter);
  const setLoaded = useUniverseStore((s) => s.setLoaded);
  const setCreatorOpen = useUniverseStore((s) => s.setCreatorOpen);

  const [hasWebGL] = useState(() =>
    typeof window !== 'undefined' ? isWebGLSupported() : true,
  );

  // Sync theme CSS variables, document title, audio preset, and ?creator=1 / shortcut
  useEffect(() => {
    applyThemeCssVariables(config.theme);
    document.title = language === 'cz' ? CZECH_TRANSLATIONS.common.siteTitle : config.siteTitle;
    void universeAudio.setAudioConfig({
      themePreset: config.audio.themePreset,
      customAudioDataId: config.audio.customAudioDataId,
      customAudioUrl: config.audio.customAudioUrl,
      ambientRainLevel: config.audio.ambientRainLevel,
    });
  }, [config, language]);

  useEffect(() => {
    if (!hasWebGL) {
      setLoaded(true);
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('creator') === '1') {
      setCreatorOpen(true);
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'v') {
        e.preventDefault();
        useUniverseStore.getState().setCreatorOpen(!useUniverseStore.getState().creatorOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasWebGL, setLoaded, setCreatorOpen]);

  const activeCustomScene = chapter.startsWith('custom-')
    ? config.customScenes.find((s) => `custom-${s.id}` === chapter)
    : undefined;

  return (
    <main className="relative h-screen w-screen overflow-hidden bg-[var(--color-midnight)] text-[var(--color-cream)]">
      {hasWebGL ? (
        <FairytaleErrorBoundary>
          <UniverseCanvas />
        </FairytaleErrorBoundary>
      ) : (
        <StarlightBackdropFallback />
      )}

      {/* Subtle fairytale vignette & cinema grain */}
      <div className="fairytale-vignette" aria-hidden="true" />
      <div className="film-grain-overlay" aria-hidden="true" />

      {/* Active Chapter Layer */}
      {chapter === 'opening' && <OpeningOverlay />}
      {chapter === 'garden' && <GardenOverlay />}
      {chapter === 'constellation' && <ConstellationOverlay />}
      {chapter === 'pick-a-petal' && <PickAPetalOverlay />}
      {chapter === 'museum' && <MemoryMuseumScene />}
      {chapter === 'postcard' && <PostcardScene />}
      {chapter === 'distance-map' && <CairoToPragueScene />}
      {chapter === 'timeline' && <TimelineScene />}
      {chapter === 'quiz' && <QuizScene />}
      {chapter === 'final-room' && <FinalRoomOverlay />}
      {activeCustomScene && <CustomSceneView scene={activeCustomScene} />}

      {/* Persistent Chrome, Creator Dashboard, & Loading Curtain */}
      <NavigationChrome />
      <PersonalizationDashboard />
      <LoadingCurtain />
    </main>
  );
}

export function App() {
  const [pathname, setPathname] = useState(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/',
  );

  useEffect(() => {
    const onPop = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  if (pathname.startsWith('/recipient') || pathname.startsWith('/letters')) {
    return <RecipientPortalPage />;
  }

  return <ViktorieUniverseExperience />;
}

export default App;
