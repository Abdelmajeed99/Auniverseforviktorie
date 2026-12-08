import { create } from 'zustand';
import {
  DEFAULT_GARDEN_STORY,
  type AreaId,
  type GardenBookPage,
  type GardenStoryContent,
} from '../config/gardenStory';
import {
  detectDefaultQuality,
  type GraphicsQuality,
} from '../config/graphicsPresets';

const SAVE_STORAGE_KEY = 'viktorie_garden_save_v1';

export type GamePhase = 'loading' | 'opening' | 'playing' | 'daisy' | 'ending' | 'paused';

export type ActiveModalType =
  | 'none'
  | 'note'
  | 'personal-letter'
  | 'garden-book'
  | 'mailbox'
  | 'journal'
  | 'message';

export interface MessageModalPayload {
  badge: string;
  title: string;
  lines: string[];
  signature?: string;
  accent?: 'warm' | 'water' | 'heart' | 'butterfly';
}

export interface NearbyInteractable {
  id: string;
  label: string;
  sublabel?: string;
}

export interface AudioSettings {
  masterVolume: number;
  musicMuted: boolean;
  sfxMuted: boolean;
}

export interface PersistedGardenSave {
  visitedAreas: AreaId[];
  discoveredNotes: string[];
  collectedFlowers: string[];
  discoveredHearts: string[];
  wishingTreeCount: number;
  fountainWishCount: number;
  pondTouched: boolean;
  butterflyFound: boolean;
  personalLetterRead: boolean;
  daisyCompletedCount: number;
  sentLetterCount: number;
  endingWatched: boolean;
  tutorialDismissed: boolean;
  graphicsQuality: GraphicsQuality;
  audio: AudioSettings;
  customPersonalLetter?: GardenStoryContent['personalLetter'];
  customGardenBook?: GardenStoryContent['gardenBook'];
}

const DEFAULT_SAVE: PersistedGardenSave = {
  visitedAreas: ['entrance'],
  discoveredNotes: [],
  collectedFlowers: [],
  discoveredHearts: [],
  wishingTreeCount: 0,
  fountainWishCount: 0,
  pondTouched: false,
  butterflyFound: false,
  personalLetterRead: false,
  daisyCompletedCount: 0,
  sentLetterCount: 0,
  endingWatched: false,
  tutorialDismissed: false,
  graphicsQuality: detectDefaultQuality(),
  audio: {
    masterVolume: 0.72,
    musicMuted: false,
    sfxMuted: false,
  },
};

function loadSavedProgress(): PersistedGardenSave {
  if (typeof window === 'undefined') return DEFAULT_SAVE;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw) as Partial<PersistedGardenSave>;
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      audio: {
        ...DEFAULT_SAVE.audio,
        ...(parsed.audio ?? {}),
      },
    };
  } catch {
    return DEFAULT_SAVE;
  }
}

function writeSavedProgress(state: PersistedGardenSave): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

function extractPersistable(state: GameStoreState): PersistedGardenSave {
  return {
    visitedAreas: state.visitedAreas,
    discoveredNotes: state.discoveredNotes,
    collectedFlowers: state.collectedFlowers,
    discoveredHearts: state.discoveredHearts,
    wishingTreeCount: state.wishingTreeCount,
    fountainWishCount: state.fountainWishCount,
    pondTouched: state.pondTouched,
    butterflyFound: state.butterflyFound,
    personalLetterRead: state.personalLetterRead,
    daisyCompletedCount: state.daisyCompletedCount,
    sentLetterCount: state.sentLetterCount,
    endingWatched: state.endingWatched,
    tutorialDismissed: state.tutorialDismissed,
    graphicsQuality: state.graphicsQuality,
    audio: state.audio,
    customPersonalLetter: state.customPersonalLetter,
    customGardenBook: state.customGardenBook,
  };
}

export interface GameStoreState extends PersistedGardenSave {
  phase: GamePhase;
  phaseBeforePause: GamePhase;
  currentArea: AreaId;
  activeModal: ActiveModalType;
  activeNoteId: string | null;
  messagePayload: MessageModalPayload | null;
  journalTab: 'flowers' | 'notes' | 'map';
  nearbyInteractable: NearbyInteractable | null;
  toastText: string | null;
  pondRippleEvent: { x: number; z: number; nonce: number } | null;
  coinTossNonce: number;
  mailboxDoorOpen: boolean;
  teleportRequest: { x: number; z: number; yaw?: number; nonce: number } | null;
  fallback2DMode: boolean;
  loadingProgress: number;
  isTouchDevice: boolean;
  hasUserInteracted: boolean;
  butterflyGuidedToEnd: boolean;

  // Derived getter helpers
  getStoryContent: () => GardenStoryContent;

  // Actions
  setLoadingProgress: (value: number) => void;
  setHasUserInteracted: () => void;
  setPhase: (phase: GamePhase) => void;
  togglePause: () => void;
  setCurrentArea: (area: AreaId) => void;
  setNearbyInteractable: (item: NearbyInteractable | null) => void;
  showToast: (text: string) => void;
  clearToast: () => void;
  closeModal: () => void;
  openNoteModal: (noteId: string) => void;
  openMessageModal: (payload: MessageModalPayload) => void;
  openPersonalLetter: () => void;
  openGardenBook: () => void;
  openMailboxModal: () => void;
  setMailboxDoorOpen: (open: boolean) => void;
  openJournal: (tab?: 'flowers' | 'notes' | 'map') => void;
  collectFlower: (flowerId: string, flowerName: string) => void;
  discoverHeart: (heartId: string, text: string) => void;
  triggerWishingTree: () => void;
  triggerFountainWish: () => void;
  triggerPondTouch: (x: number, z: number) => void;
  triggerComplimentFlower: (index: number) => void;
  triggerComfortCorner: () => void;
  triggerSpecialButterfly: () => void;
  setButterflyGuidedToEnd: () => void;
  incrementDaisyCompleted: () => void;
  markSentLetter: () => void;
  markEndingWatched: () => void;
  dismissTutorial: () => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  setAudioSettings: (patch: Partial<AudioSettings>) => void;
  setFallback2DMode: (enabled: boolean) => void;
  setIsTouchDevice: (isTouch: boolean) => void;
  requestTeleportToEntrance: () => void;
  requestTeleportToArea: (x: number, z: number, yaw?: number) => void;
  updateCustomPersonalLetter: (letter: GardenStoryContent['personalLetter']) => void;
  updateCustomGardenBook: (title: string, pages: GardenBookPage[]) => void;
  resetCustomizations: () => void;
}

const initialSave = loadSavedProgress();

export const useGameStore = create<GameStoreState>((set, get) => ({
  ...initialSave,

  phase: 'loading',
  phaseBeforePause: 'playing',
  currentArea: 'entrance',
  activeModal: 'none',
  activeNoteId: null,
  messagePayload: null,
  journalTab: 'flowers',
  nearbyInteractable: null,
  toastText: null,
  pondRippleEvent: null,
  coinTossNonce: 0,
  mailboxDoorOpen: false,
  teleportRequest: null,
  fallback2DMode: false,
  loadingProgress: 0,
  isTouchDevice:
    typeof window !== 'undefined'
      ? Boolean(window.matchMedia?.('(pointer: coarse)').matches)
      : false,
  hasUserInteracted: false,
  butterflyGuidedToEnd: initialSave.butterflyFound,

  getStoryContent: () => {
    const s = get();
    return {
      ...DEFAULT_GARDEN_STORY,
      personalLetter: s.customPersonalLetter ?? DEFAULT_GARDEN_STORY.personalLetter,
      gardenBook: s.customGardenBook ?? DEFAULT_GARDEN_STORY.gardenBook,
    };
  },

  setLoadingProgress: (value) => set({ loadingProgress: Math.min(100, Math.max(0, value)) }),

  setHasUserInteracted: () => set({ hasUserInteracted: true }),

  setPhase: (phase) => set({ phase }),

  togglePause: () => {
    const { phase, phaseBeforePause, activeModal } = get();
    if (activeModal !== 'none') {
      set({ activeModal: 'none', mailboxDoorOpen: false });
      return;
    }
    if (phase === 'loading' || phase === 'opening') return;
    if (phase === 'paused') {
      set({ phase: phaseBeforePause });
    } else {
      set({ phaseBeforePause: phase, phase: 'paused' });
    }
  },

  setCurrentArea: (area) =>
    set((state) => {
      if (state.currentArea === area && state.visitedAreas.includes(area)) return state;
      const visitedAreas = state.visitedAreas.includes(area)
        ? state.visitedAreas
        : [...state.visitedAreas, area];
      const next = { ...state, currentArea: area, visitedAreas };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  setNearbyInteractable: (item) =>
    set((state) => {
      if (state.nearbyInteractable?.id === item?.id && state.nearbyInteractable?.label === item?.label) {
        return state;
      }
      return { nearbyInteractable: item };
    }),

  showToast: (text) => set({ toastText: text }),
  clearToast: () => set({ toastText: null }),

  closeModal: () => set({ activeModal: 'none', mailboxDoorOpen: false }),

  openNoteModal: (noteId) =>
    set((state) => {
      const discoveredNotes = state.discoveredNotes.includes(noteId)
        ? state.discoveredNotes
        : [...state.discoveredNotes, noteId];
      const next = {
        ...state,
        discoveredNotes,
        activeModal: 'note' as const,
        activeNoteId: noteId,
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  openMessageModal: (payload) =>
    set({
      activeModal: 'message',
      messagePayload: payload,
    }),

  openPersonalLetter: () =>
    set((state) => {
      const next = {
        ...state,
        personalLetterRead: true,
        activeModal: 'personal-letter' as const,
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  openGardenBook: () => set({ activeModal: 'garden-book' }),

  openMailboxModal: () => set({ activeModal: 'mailbox', mailboxDoorOpen: true }),

  setMailboxDoorOpen: (open) => set({ mailboxDoorOpen: open }),

  openJournal: (tab = 'flowers') => set({ activeModal: 'journal', journalTab: tab }),

  collectFlower: (flowerId, flowerName) =>
    set((state) => {
      if (state.collectedFlowers.includes(flowerId)) return state;
      const collectedFlowers = [...state.collectedFlowers, flowerId];
      const next = {
        ...state,
        collectedFlowers,
        toastText: `Pressed into your journal: ${flowerName} ✿`,
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  discoverHeart: (heartId, text) =>
    set((state) => {
      const discoveredHearts = state.discoveredHearts.includes(heartId)
        ? state.discoveredHearts
        : [...state.discoveredHearts, heartId];
      const next = {
        ...state,
        discoveredHearts,
        activeModal: 'message' as const,
        messagePayload: {
          badge: 'Hidden Secret',
          title: 'A Little Carved Heart',
          lines: text.split('\n'),
          accent: 'heart' as const,
        },
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  triggerWishingTree: () =>
    set((state) => {
      const wishes = DEFAULT_GARDEN_STORY.wishingTree.wishes;
      const index = state.wishingTreeCount % wishes.length;
      const nextCount = state.wishingTreeCount + 1;
      const next = {
        ...state,
        wishingTreeCount: nextCount,
        activeModal: 'message' as const,
        messagePayload: {
          badge: 'The Wishing Tree',
          title:
            nextCount === 1
              ? 'Everyone deserves a little wish.'
              : 'Another Ribbon on the Branches',
          lines: [wishes[index]],
          signature: 'Interact again for another wish',
          accent: 'warm' as const,
        },
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  triggerFountainWish: () =>
    set((state) => {
      const wishes = DEFAULT_GARDEN_STORY.fountainWishes;
      const index = state.fountainWishCount % wishes.length;
      const nextCount = state.fountainWishCount + 1;
      const next = {
        ...state,
        fountainWishCount: nextCount,
        coinTossNonce: state.coinTossNonce + 1,
        activeModal: 'message' as const,
        messagePayload: {
          badge: 'Wishing Fountain',
          title: 'A Copper Coin & Rippling Water',
          lines: [wishes[index]],
          signature: 'The fountain holds your wish gently',
          accent: 'water' as const,
        },
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  triggerPondTouch: (x, z) =>
    set((state) => {
      const next = {
        ...state,
        pondTouched: true,
        pondRippleEvent: { x, z, nonce: Date.now() },
        activeModal: 'message' as const,
        messagePayload: {
          badge: 'The Little Pond',
          title: 'Ripples Across Still Water',
          lines: [DEFAULT_GARDEN_STORY.pond.discoveredMessage],
          accent: 'water' as const,
        },
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  triggerComplimentFlower: (index) => {
    const lines = DEFAULT_GARDEN_STORY.complimentFlowerLines;
    const text = lines[index % lines.length];
    set({
      activeModal: 'message',
      messagePayload: {
        badge: 'Compliment Blossom',
        title: 'A Whisper from the Petals',
        lines: [text],
        accent: 'warm',
      },
    });
  },

  triggerComfortCorner: () =>
    set({
      activeModal: 'message',
      messagePayload: {
        badge: 'Comfort Corner',
        title: DEFAULT_GARDEN_STORY.comfortCorner.signText,
        lines: DEFAULT_GARDEN_STORY.comfortCorner.messageLines,
        accent: 'warm',
      },
    }),

  triggerSpecialButterfly: () =>
    set((state) => {
      const next = {
        ...state,
        butterflyFound: true,
        butterflyGuidedToEnd: true,
        activeModal: 'message' as const,
        messagePayload: {
          badge: 'The Azure Morpho',
          title: 'She Led You Somewhere Special',
          lines: [DEFAULT_GARDEN_STORY.specialButterflyMessage],
          accent: 'butterfly' as const,
        },
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  setButterflyGuidedToEnd: () => set({ butterflyGuidedToEnd: true }),

  incrementDaisyCompleted: () =>
    set((state) => {
      const next = { ...state, daisyCompletedCount: state.daisyCompletedCount + 1 };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  markSentLetter: () =>
    set((state) => {
      const next = { ...state, sentLetterCount: state.sentLetterCount + 1 };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  markEndingWatched: () =>
    set((state) => {
      const next = { ...state, endingWatched: true };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  dismissTutorial: () =>
    set((state) => {
      const next = { ...state, tutorialDismissed: true };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  setGraphicsQuality: (graphicsQuality) =>
    set((state) => {
      const next = { ...state, graphicsQuality };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  setAudioSettings: (patch) =>
    set((state) => {
      const next = { ...state, audio: { ...state.audio, ...patch } };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  setFallback2DMode: (fallback2DMode) => set({ fallback2DMode }),
  setIsTouchDevice: (isTouchDevice) => set({ isTouchDevice }),

  requestTeleportToEntrance: () =>
    set({
      phase: 'playing',
      activeModal: 'none',
      teleportRequest: { x: 0, z: 41.5, yaw: Math.PI, nonce: Date.now() },
    }),

  requestTeleportToArea: (x, z, yaw = 0) =>
    set({
      phase: 'playing',
      activeModal: 'none',
      teleportRequest: { x, z, yaw, nonce: Date.now() },
    }),

  updateCustomPersonalLetter: (letter) =>
    set((state) => {
      const next = { ...state, customPersonalLetter: letter };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  updateCustomGardenBook: (title, pages) =>
    set((state) => {
      const next = { ...state, customGardenBook: { title, pages } };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),

  resetCustomizations: () =>
    set((state) => {
      const next = {
        ...state,
        customPersonalLetter: undefined,
        customGardenBook: undefined,
      };
      writeSavedProgress(extractPersistable(next));
      return next;
    }),
}));
