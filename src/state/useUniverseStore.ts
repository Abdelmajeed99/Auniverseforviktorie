import { create } from 'zustand';
import {
  DEFAULT_UNIVERSE_CONFIG,
  FONT_PAIRINGS,
  type ChapterId,
  type ConstellationStarItem,
  type CustomSceneItem,
  type FlowerSoundProfile,
  type GardenFlowerItem,
  type MemoryFrameItem,
  type ThemePalette,
  type UniverseConfig,
} from '../config/universeConfig';
import { exportAllMedia, importMediaBundle } from '../utils/mediaStorage';

const CONFIG_STORAGE_KEY = 'viktorie_universe_config_v1';
const PROGRESS_STORAGE_KEY = 'viktorie_universe_progress_v1';

export type QualityTier = 'cinematic' | 'balanced';
export type UniverseLanguage = 'cz' | 'en';

export interface UniverseProgress {
  currentChapter: ChapterId;
  visitedChapters: ChapterId[];
  envelopeOpened: boolean;
  bloomedFlowerIds: string[];
  litStarIds: string[];
  constellationCompleted: boolean;
  pluckedPetalsCount: number;
  openedMemoryIds: string[];
  postcardFlipped: boolean;
  finalBookOpened: boolean;
  secretRevealed: boolean;
}

export const DEFAULT_PROGRESS: UniverseProgress = {
  currentChapter: 'opening',
  visitedChapters: ['opening'],
  envelopeOpened: false,
  bloomedFlowerIds: [],
  litStarIds: [],
  constellationCompleted: false,
  pluckedPetalsCount: 0,
  openedMemoryIds: [],
  postcardFlipped: false,
  finalBookOpened: false,
  secretRevealed: false,
};

function mergeConfigWithDefaults(raw: Partial<UniverseConfig> | null | undefined): UniverseConfig {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_UNIVERSE_CONFIG);
  return {
    ...DEFAULT_UNIVERSE_CONFIG,
    ...raw,
    theme: {
      ...DEFAULT_UNIVERSE_CONFIG.theme,
      ...(raw.theme ?? {}),
    },
    audio: {
      ...DEFAULT_UNIVERSE_CONFIG.audio,
      ...(raw.audio ?? {}),
    },
    opening: {
      ...DEFAULT_UNIVERSE_CONFIG.opening,
      ...(raw.opening ?? {}),
      letterLines:
        Array.isArray(raw.opening?.letterLines) && raw.opening.letterLines.length > 0
          ? raw.opening.letterLines
          : DEFAULT_UNIVERSE_CONFIG.opening.letterLines,
    },
    garden: {
      ...DEFAULT_UNIVERSE_CONFIG.garden,
      ...(raw.garden ?? {}),
      flowers:
        Array.isArray(raw.garden?.flowers) && raw.garden.flowers.length > 0
          ? raw.garden.flowers
          : DEFAULT_UNIVERSE_CONFIG.garden.flowers,
    },
    constellation: {
      ...DEFAULT_UNIVERSE_CONFIG.constellation,
      ...(raw.constellation ?? {}),
      stars:
        Array.isArray(raw.constellation?.stars) && raw.constellation.stars.length > 0
          ? raw.constellation.stars
          : DEFAULT_UNIVERSE_CONFIG.constellation.stars,
    },
    pickAPetal: {
      ...DEFAULT_UNIVERSE_CONFIG.pickAPetal,
      ...(raw.pickAPetal ?? {}),
      petalLines:
        Array.isArray(raw.pickAPetal?.petalLines) && raw.pickAPetal.petalLines.length > 0
          ? raw.pickAPetal.petalLines
          : DEFAULT_UNIVERSE_CONFIG.pickAPetal.petalLines,
    },
    museum: {
      ...DEFAULT_UNIVERSE_CONFIG.museum,
      ...(raw.museum ?? {}),
      memories:
        Array.isArray(raw.museum?.memories) && raw.museum.memories.length > 0
          ? raw.museum.memories
          : DEFAULT_UNIVERSE_CONFIG.museum.memories,
    },
    postcard: {
      ...DEFAULT_UNIVERSE_CONFIG.postcard,
      ...(raw.postcard ?? {}),
      addressLines:
        Array.isArray(raw.postcard?.addressLines) && raw.postcard.addressLines.length > 0
          ? raw.postcard.addressLines
          : DEFAULT_UNIVERSE_CONFIG.postcard.addressLines,
      letterParagraphs:
        Array.isArray(raw.postcard?.letterParagraphs) && raw.postcard.letterParagraphs.length > 0
          ? raw.postcard.letterParagraphs
          : DEFAULT_UNIVERSE_CONFIG.postcard.letterParagraphs,
    },
    finalRoom: {
      ...DEFAULT_UNIVERSE_CONFIG.finalRoom,
      ...(raw.finalRoom ?? {}),
      letterParagraphs:
        Array.isArray(raw.finalRoom?.letterParagraphs) && raw.finalRoom.letterParagraphs.length > 0
          ? raw.finalRoom.letterParagraphs
          : DEFAULT_UNIVERSE_CONFIG.finalRoom.letterParagraphs,
    },
    customScenes: Array.isArray(raw.customScenes) ? raw.customScenes : [],
  };
}

function loadPersistedConfig(): UniverseConfig {
  if (typeof window === 'undefined') return structuredClone(DEFAULT_UNIVERSE_CONFIG);
  try {
    const raw = window.localStorage.getItem(CONFIG_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_UNIVERSE_CONFIG);
    const parsed = JSON.parse(raw) as Partial<UniverseConfig>;
    // Ensure visitors with older cached config automatically receive newly deployed content
    if ((parsed.version ?? 1) < DEFAULT_UNIVERSE_CONFIG.version) {
      return structuredClone(DEFAULT_UNIVERSE_CONFIG);
    }
    return mergeConfigWithDefaults(parsed);
  } catch {
    return structuredClone(DEFAULT_UNIVERSE_CONFIG);
  }
}

function savePersistedConfig(config: UniverseConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

function loadPersistedProgress(): UniverseProgress {
  if (typeof window === 'undefined') return { ...DEFAULT_PROGRESS };
  try {
    const raw = window.localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<UniverseProgress>;
    return {
      ...DEFAULT_PROGRESS,
      ...parsed,
      visitedChapters: Array.isArray(parsed.visitedChapters)
        ? parsed.visitedChapters
        : DEFAULT_PROGRESS.visitedChapters,
      bloomedFlowerIds: Array.isArray(parsed.bloomedFlowerIds) ? parsed.bloomedFlowerIds : [],
      litStarIds: Array.isArray(parsed.litStarIds) ? parsed.litStarIds : [],
      openedMemoryIds: Array.isArray(parsed.openedMemoryIds) ? parsed.openedMemoryIds : [],
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

function savePersistedProgress(progress: UniverseProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

export function applyThemeCssVariables(theme: ThemePalette): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--color-midnight', theme.midnight);
  root.style.setProperty('--color-burgundy', theme.burgundy);
  root.style.setProperty('--color-gold', theme.gold);
  root.style.setProperty('--color-rose', theme.rose);
  root.style.setProperty('--color-lavender', theme.lavender);
  root.style.setProperty('--color-cream', theme.cream);

  const pairing = FONT_PAIRINGS[theme.fontPairing] ?? FONT_PAIRINGS['fairytale-serif'];
  root.style.setProperty('--font-display', pairing.display);
  root.style.setProperty('--font-serif', pairing.serif);
  root.style.setProperty('--font-hand', pairing.hand);
  root.style.setProperty('--font-signature', pairing.signature);
}

export function getOrderedChapters(config: UniverseConfig): ChapterId[] {
  const customIds = config.customScenes.map((s) => `custom-${s.id}` as ChapterId);
  return [
    'opening',
    'garden',
    'constellation',
    'pick-a-petal',
    'museum',
    'postcard',
    'distance-map',
    'timeline',
    'quiz',
    ...customIds,
    'final-room',
  ];
}

export interface UniverseStoreState {
  // Ephemeral runtime state
  isLoaded: boolean;
  loadingProgress: number;
  qualityTier: QualityTier;
  language: UniverseLanguage;
  musicPlaying: boolean;
  sfxEnabled: boolean;
  masterVolume: number;
  creatorOpen: boolean;

  activeFlowerId: string | null;
  gardenTargetPos: [number, number] | null;
  activeStarId: string | null;
  activeMemoryId: string | null;
  lastGardenSoundTrigger: { id: string; profile: FlowerSoundProfile; nonce: number } | null;

  config: UniverseConfig;
  progress: UniverseProgress;

  // Loading & Audio actions
  setLoaded: (loaded: boolean) => void;
  setLoadingProgress: (pct: number) => void;
  setQualityTier: (tier: QualityTier) => void;
  setLanguage: (lang: UniverseLanguage) => void;
  setMusicPlaying: (playing: boolean) => void;
  setSfxEnabled: (enabled: boolean) => void;
  setMasterVolume: (vol: number) => void;
  setCreatorOpen: (open: boolean) => void;

  // Navigation & Progress actions
  goToChapter: (chapter: ChapterId) => void;
  goToNextChapter: () => void;
  goToPrevChapter: () => void;
  markEnvelopeOpened: (opened?: boolean) => void;
  selectFlower: (flowerId: string | null) => void;
  setGardenTargetPos: (pos: [number, number] | null) => void;
  bloomFlower: (flowerId: string, soundProfile: FlowerSoundProfile) => void;
  lightStar: (starId: string) => void;
  revealAllStars: () => void;
  setPluckedPetalsCount: (count: number) => void;
  openMemory: (memoryId: string | null) => void;
  setPostcardFlipped: (flipped: boolean) => void;
  setFinalBookOpened: (opened: boolean) => void;
  setSecretRevealed: (revealed: boolean) => void;
  resetProgress: () => void;

  // Personalization Dashboard actions
  updateConfig: (updater: (prev: UniverseConfig) => UniverseConfig) => void;
  addCustomFlower: (flower: GardenFlowerItem) => void;
  removeFlower: (flowerId: string) => void;
  addConstellationStar: (star: ConstellationStarItem) => void;
  removeConstellationStar: (starId: string) => void;
  addMemory: (memory: MemoryFrameItem) => void;
  updateMemory: (memoryId: string, patch: Partial<MemoryFrameItem>) => void;
  removeMemory: (memoryId: string) => void;
  addCustomScene: (scene: CustomSceneItem) => void;
  updateCustomScene: (sceneId: string, patch: Partial<CustomSceneItem>) => void;
  removeCustomScene: (sceneId: string) => void;
  resetConfigToDefault: () => void;
  exportUniverseBundle: () => Promise<string>;
  importUniverseBundle: (jsonText: string) => Promise<void>;
}

const initialConfig = loadPersistedConfig();
const initialProgress = loadPersistedProgress();

export const useUniverseStore = create<UniverseStoreState>((set, get) => ({
  isLoaded: false,
  loadingProgress: 12,
  qualityTier:
    typeof window !== 'undefined' && window.innerWidth < 768 ? 'balanced' : 'cinematic',
  language: 'cz',
  musicPlaying: false, // Never autoplay before explicit interaction
  sfxEnabled: true,
  masterVolume: 0.72,
  creatorOpen: false,

  activeFlowerId: null,
  gardenTargetPos: null,
  activeStarId: null,
  activeMemoryId: null,
  lastGardenSoundTrigger: null,

  config: initialConfig,
  progress: initialProgress,

  setLoaded: (loaded) => set({ isLoaded: loaded, loadingProgress: loaded ? 100 : 12 }),
  setLoadingProgress: (pct) => set({ loadingProgress: Math.min(100, Math.max(0, pct)) }),
  setQualityTier: (tier) => set({ qualityTier: tier }),
  setLanguage: (language) => set({ language }),
  setMusicPlaying: (playing) => set({ musicPlaying: playing }),
  setSfxEnabled: (enabled) => set({ sfxEnabled: enabled }),
  setMasterVolume: (vol) => set({ masterVolume: Math.min(1, Math.max(0, vol)) }),
  setCreatorOpen: (open) => set({ creatorOpen: open }),

  goToChapter: (chapter) => {
    set((state) => {
      const visited = state.progress.visitedChapters.includes(chapter)
        ? state.progress.visitedChapters
        : [...state.progress.visitedChapters, chapter];
      const nextProgress: UniverseProgress = {
        ...state.progress,
        currentChapter: chapter,
        visitedChapters: visited,
      };
      savePersistedProgress(nextProgress);
      return {
        progress: nextProgress,
        activeFlowerId: null,
        activeMemoryId: null,
        activeStarId: null,
      };
    });
  },

  goToNextChapter: () => {
    const { config, progress, goToChapter } = get();
    const order = getOrderedChapters(config);
    const idx = order.indexOf(progress.currentChapter);
    if (idx >= 0 && idx < order.length - 1) {
      goToChapter(order[idx + 1]);
    }
  },

  goToPrevChapter: () => {
    const { config, progress, goToChapter } = get();
    const order = getOrderedChapters(config);
    const idx = order.indexOf(progress.currentChapter);
    if (idx > 0) {
      goToChapter(order[idx - 1]);
    }
  },

  markEnvelopeOpened: (opened = true) => {
    set((state) => {
      const nextProgress: UniverseProgress = {
        ...state.progress,
        envelopeOpened: opened,
      };
      savePersistedProgress(nextProgress);
      return { progress: nextProgress };
    });
  },

  selectFlower: (flowerId) => set({ activeFlowerId: flowerId }),
  setGardenTargetPos: (pos) => set({ gardenTargetPos: pos }),

  bloomFlower: (flowerId, soundProfile) => {
    set((state) => {
      const bloomed = state.progress.bloomedFlowerIds.includes(flowerId)
        ? state.progress.bloomedFlowerIds
        : [...state.progress.bloomedFlowerIds, flowerId];
      const nextProgress: UniverseProgress = {
        ...state.progress,
        bloomedFlowerIds: bloomed,
      };
      savePersistedProgress(nextProgress);
      return {
        progress: nextProgress,
        activeFlowerId: flowerId,
        lastGardenSoundTrigger: {
          id: flowerId,
          profile: soundProfile,
          nonce: Date.now() + Math.random(),
        },
      };
    });
  },

  lightStar: (starId) => {
    set((state) => {
      const lit = state.progress.litStarIds.includes(starId)
        ? state.progress.litStarIds
        : [...state.progress.litStarIds, starId];
      const totalStars = state.config.constellation.stars.length;
      const completed = lit.length >= totalStars;
      const nextProgress: UniverseProgress = {
        ...state.progress,
        litStarIds: lit,
        constellationCompleted: state.progress.constellationCompleted || completed,
      };
      savePersistedProgress(nextProgress);
      return {
        progress: nextProgress,
        activeStarId: starId,
      };
    });
  },

  revealAllStars: () => {
    set((state) => {
      const allIds = state.config.constellation.stars.map((s) => s.id);
      const nextProgress: UniverseProgress = {
        ...state.progress,
        litStarIds: allIds,
        constellationCompleted: true,
      };
      savePersistedProgress(nextProgress);
      return {
        progress: nextProgress,
        activeStarId: allIds[allIds.length - 1] ?? null,
      };
    });
  },

  setPluckedPetalsCount: (count) => {
    set((state) => {
      const nextProgress: UniverseProgress = {
        ...state.progress,
        pluckedPetalsCount: count,
      };
      savePersistedProgress(nextProgress);
      return { progress: nextProgress };
    });
  },

  openMemory: (memoryId) => {
    set((state) => {
      if (!memoryId) return { activeMemoryId: null };
      const opened = state.progress.openedMemoryIds.includes(memoryId)
        ? state.progress.openedMemoryIds
        : [...state.progress.openedMemoryIds, memoryId];
      const nextProgress: UniverseProgress = {
        ...state.progress,
        openedMemoryIds: opened,
      };
      savePersistedProgress(nextProgress);
      return {
        activeMemoryId: memoryId,
        progress: nextProgress,
      };
    });
  },

  setPostcardFlipped: (flipped) => {
    set((state) => {
      const nextProgress: UniverseProgress = {
        ...state.progress,
        postcardFlipped: flipped,
      };
      savePersistedProgress(nextProgress);
      return { progress: nextProgress };
    });
  },

  setFinalBookOpened: (opened) => {
    set((state) => {
      const nextProgress: UniverseProgress = {
        ...state.progress,
        finalBookOpened: opened,
      };
      savePersistedProgress(nextProgress);
      return { progress: nextProgress };
    });
  },

  setSecretRevealed: (revealed) => {
    set((state) => {
      const nextProgress: UniverseProgress = {
        ...state.progress,
        secretRevealed: revealed,
      };
      savePersistedProgress(nextProgress);
      return { progress: nextProgress };
    });
  },

  resetProgress: () => {
    const fresh = { ...DEFAULT_PROGRESS };
    savePersistedProgress(fresh);
    set({
      progress: fresh,
      activeFlowerId: null,
      activeStarId: null,
      activeMemoryId: null,
    });
  },

  updateConfig: (updater) => {
    set((state) => {
      const next = updater(state.config);
      savePersistedConfig(next);
      applyThemeCssVariables(next.theme);
      if (typeof document !== 'undefined' && next.siteTitle) {
        document.title = next.siteTitle;
      }
      return { config: next };
    });
  },

  addCustomFlower: (flower) => {
    get().updateConfig((prev) => ({
      ...prev,
      garden: {
        ...prev.garden,
        flowers: [...prev.garden.flowers, flower],
      },
    }));
  },

  removeFlower: (flowerId) => {
    get().updateConfig((prev) => ({
      ...prev,
      garden: {
        ...prev.garden,
        flowers: prev.garden.flowers.filter((f) => f.id !== flowerId),
      },
    }));
  },

  addConstellationStar: (star) => {
    get().updateConfig((prev) => ({
      ...prev,
      constellation: {
        ...prev.constellation,
        stars: [...prev.constellation.stars, star],
      },
    }));
  },

  removeConstellationStar: (starId) => {
    get().updateConfig((prev) => ({
      ...prev,
      constellation: {
        ...prev.constellation,
        stars: prev.constellation.stars.filter((s) => s.id !== starId),
      },
    }));
  },

  addMemory: (memory) => {
    get().updateConfig((prev) => ({
      ...prev,
      museum: {
        ...prev.museum,
        memories: [memory, ...prev.museum.memories],
      },
    }));
  },

  updateMemory: (memoryId, patch) => {
    get().updateConfig((prev) => ({
      ...prev,
      museum: {
        ...prev.museum,
        memories: prev.museum.memories.map((m) => (m.id === memoryId ? { ...m, ...patch } : m)),
      },
    }));
  },

  removeMemory: (memoryId) => {
    get().updateConfig((prev) => ({
      ...prev,
      museum: {
        ...prev.museum,
        memories: prev.museum.memories.filter((m) => m.id !== memoryId),
      },
    }));
  },

  addCustomScene: (scene) => {
    get().updateConfig((prev) => ({
      ...prev,
      customScenes: [...prev.customScenes, scene],
    }));
  },

  updateCustomScene: (sceneId, patch) => {
    get().updateConfig((prev) => ({
      ...prev,
      customScenes: prev.customScenes.map((s) => (s.id === sceneId ? { ...s, ...patch } : s)),
    }));
  },

  removeCustomScene: (sceneId) => {
    const targetChapter = `custom-${sceneId}` as ChapterId;
    const { progress, goToChapter } = get();
    if (progress.currentChapter === targetChapter) {
      goToChapter('museum');
    }
    get().updateConfig((prev) => ({
      ...prev,
      customScenes: prev.customScenes.filter((s) => s.id !== sceneId),
    }));
  },

  resetConfigToDefault: () => {
    const fresh = structuredClone(DEFAULT_UNIVERSE_CONFIG);
    savePersistedConfig(fresh);
    applyThemeCssVariables(fresh.theme);
    if (typeof document !== 'undefined') {
      document.title = fresh.siteTitle;
    }
    set({ config: fresh });
  },

  exportUniverseBundle: async () => {
    const { config } = get();
    const mediaIds: string[] = [];
    for (const mem of config.museum.memories) {
      if (mem.imageDataId) mediaIds.push(mem.imageDataId);
    }
    for (const scene of config.customScenes) {
      if (scene.imageDataId) mediaIds.push(scene.imageDataId);
    }
    if (config.audio.customAudioDataId) {
      mediaIds.push(config.audio.customAudioDataId);
    }
    const media = await exportAllMedia(mediaIds);
    return JSON.stringify({ config, media }, null, 2);
  },

  importUniverseBundle: async (jsonText: string) => {
    const parsed = JSON.parse(jsonText) as {
      config?: Partial<UniverseConfig>;
      media?: Record<string, string>;
    };
    if (parsed.media && typeof parsed.media === 'object') {
      await importMediaBundle(parsed.media);
    }
    const nextConfig = mergeConfigWithDefaults(parsed.config ?? (parsed as Partial<UniverseConfig>));
    savePersistedConfig(nextConfig);
    applyThemeCssVariables(nextConfig.theme);
    if (typeof document !== 'undefined') {
      document.title = nextConfig.siteTitle;
    }
    set({ config: nextConfig });
  },
}));
