import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { COLLECTIBLE_FLOWERS, DEFAULT_GARDEN_STORY } from '../config/gardenStory';
import { LANDMARKS } from '../config/gardenWorld';
import { useGameStore } from '../state/useGameStore';
import { inputState, subscribeInteract } from '../state/useInputStore';
import { audioManager } from '../audio/AudioManager';

interface InteractableDef {
  id: string;
  label: string;
  sublabel?: string;
  x: number;
  z: number;
  radius: number;
  onInteract: () => void;
}

export function InteractionManager() {
  const phase = useGameStore((s) => s.phase);
  const activeModal = useGameStore((s) => s.activeModal);
  const collectedFlowers = useGameStore((s) => s.collectedFlowers);
  const complimentIndexRef = useMemo(() => ({ idx: 0 }), []);

  const interactables = useMemo<InteractableDef[]>(() => {
    const store = useGameStore.getState();
    const list: InteractableDef[] = [
      {
        id: 'welcome-sign',
        label: 'Read Welcome Note',
        sublabel: "Viktorie's Garden",
        x: LANDMARKS.welcomeSignPos[0],
        z: LANDMARKS.welcomeSignPos[1],
        radius: 3.1,
        onInteract: () => {
          audioManager.playPaperRustle();
          useGameStore.getState().openMessageModal({
            badge: "Viktorie's Garden",
            title: 'Pinned to the Welcome Post',
            lines: [
              ...DEFAULT_GARDEN_STORY.opening.noteLines,
              `Plaque nearby: "${DEFAULT_GARDEN_STORY.entrance.plaqueText}"`,
            ],
            accent: 'warm',
          });
        },
      },
      {
        id: 'entrance-plaque',
        label: 'Inspect Wooden Plaque',
        x: LANDMARKS.plaquePos[0],
        z: LANDMARKS.plaquePos[1],
        radius: 2.8,
        onInteract: () => {
          audioManager.playDiscoverChime();
          useGameStore.getState().openMessageModal({
            badge: 'Entrance Plaque',
            title: 'Carved in Oak',
            lines: [DEFAULT_GARDEN_STORY.entrance.plaqueText],
            accent: 'warm',
          });
        },
      },
      {
        id: 'wishing-fountain',
        label: 'Toss a Wishing Coin',
        sublabel: 'Area A · Wishing Fountain',
        x: LANDMARKS.fountainPos[0],
        z: LANDMARKS.fountainPos[1],
        radius: 3.7,
        onInteract: () => {
          audioManager.playCoinSplash();
          useGameStore.getState().triggerFountainWish();
        },
      },
      {
        id: 'heart-entrance',
        label: 'Pick Up Carved Heart',
        sublabel: 'Hidden Discovery',
        x: LANDMARKS.entranceHeartPos[0],
        z: LANDMARKS.entranceHeartPos[1],
        radius: 2.8,
        onInteract: () => {
          audioManager.playDiscoverChime();
          useGameStore
            .getState()
            .discoverHeart('heart-entrance', DEFAULT_GARDEN_STORY.entrance.hiddenHeartText);
        },
      },
      {
        id: 'special-daisy',
        label: 'Play "He Loves Me..."',
        sublabel: 'The Special Daisy',
        x: LANDMARKS.specialDaisyPos[0],
        z: LANDMARKS.specialDaisyPos[1],
        radius: 3.2,
        onInteract: () => {
          audioManager.playDiscoverChime();
          document.exitPointerLock?.();
          useGameStore.getState().setPhase('daisy');
        },
      },
      {
        id: 'compliment-flower',
        label: 'Touch the Blush Blossom',
        sublabel: 'Compliment Flower',
        x: LANDMARKS.complimentFlowerPos[0],
        z: LANDMARKS.complimentFlowerPos[1],
        radius: 2.8,
        onInteract: () => {
          audioManager.playDiscoverChime();
          useGameStore.getState().triggerComplimentFlower(complimentIndexRef.idx);
          complimentIndexRef.idx += 1;
        },
      },
      {
        id: 'wishing-tree',
        label: 'Make a Wish at the Ancient Tree',
        sublabel: 'Everyone deserves a little wish',
        x: LANDMARKS.wishingTreePos[0],
        z: LANDMARKS.wishingTreePos[1],
        radius: 4.5,
        onInteract: () => {
          audioManager.playMagicBloom();
          useGameStore.getState().triggerWishingTree();
        },
      },
      {
        id: 'garden-book',
        label: 'Open the Personal Garden Book',
        sublabel: 'Resting on the bench',
        x: LANDMARKS.gardenBookPos[0],
        z: LANDMARKS.gardenBookPos[1],
        radius: 2.9,
        onInteract: () => {
          audioManager.playPaperRustle();
          useGameStore.getState().openGardenBook();
        },
      },
      {
        id: 'comfort-corner',
        label: 'Sit at the Comfort Corner',
        sublabel: 'Having a difficult day?',
        x: LANDMARKS.comfortCornerPos[0],
        z: LANDMARKS.comfortCornerPos[1],
        radius: 3.2,
        onInteract: () => {
          audioManager.playDiscoverChime();
          useGameStore.getState().triggerComfortCorner();
        },
      },
      {
        id: 'pond-touch',
        label: DEFAULT_GARDEN_STORY.pond.promptText,
        sublabel: 'The Little Pond',
        x: LANDMARKS.pondTouchPos[0],
        z: LANDMARKS.pondTouchPos[1],
        radius: 3.2,
        onInteract: () => {
          audioManager.playWaterRipple();
          useGameStore
            .getState()
            .triggerPondTouch(LANDMARKS.pondTouchPos[0] - 1.6, LANDMARKS.pondTouchPos[1]);
        },
      },
      {
        id: 'secret-mailbox',
        label: 'Open the Secret Letterbox',
        sublabel: DEFAULT_GARDEN_STORY.mailbox.signText,
        x: LANDMARKS.mailboxPos[0],
        z: LANDMARKS.mailboxPos[1],
        radius: 3.1,
        onInteract: () => {
          audioManager.playMailboxSound();
          document.exitPointerLock?.();
          useGameStore.getState().openMailboxModal();
        },
      },
      {
        id: 'personal-desk',
        label: 'Read the Letter on the Desk',
        sublabel: 'Secluded Wooden Desk',
        x: LANDMARKS.deskPos[0],
        z: LANDMARKS.deskPos[1],
        radius: 3.1,
        onInteract: () => {
          audioManager.playPaperRustle();
          document.exitPointerLock?.();
          useGameStore.getState().openPersonalLetter();
        },
      },
      {
        id: 'butterfly-shrine',
        label: 'Inspect the Azure Blossom',
        sublabel: 'Where the butterfly landed',
        x: LANDMARKS.butterflyDestinationPos[0],
        z: LANDMARKS.butterflyDestinationPos[1],
        radius: 3.0,
        onInteract: () => {
          audioManager.playMagicBloom();
          useGameStore.getState().triggerSpecialButterfly();
        },
      },
      {
        id: 'heart-secret',
        label: 'Pick Up Hidden Heart',
        sublabel: 'A Secret Beyond the Rocks',
        x: LANDMARKS.difficultHeartPos[0],
        z: LANDMARKS.difficultHeartPos[1],
        radius: 2.9,
        onInteract: () => {
          audioManager.playMagicBloom();
          useGameStore
            .getState()
            .discoverHeart('heart-secret', DEFAULT_GARDEN_STORY.difficultHiddenHeartText);
        },
      },
      {
        id: 'sunset-bench',
        label: 'Watch the Sunset Together',
        sublabel: 'The Sunset Garden Overlook',
        x: LANDMARKS.sunsetBenchPos[0],
        z: LANDMARKS.sunsetBenchPos[1],
        radius: 3.8,
        onInteract: () => {
          audioManager.playMagicBloom();
          document.exitPointerLock?.();
          useGameStore.getState().markEndingWatched();
          useGameStore.getState().setPhase('ending');
        },
      },
    ];

    // Hidden Notes
    for (const note of DEFAULT_GARDEN_STORY.hiddenNotes) {
      list.push({
        id: `note-${note.id}`,
        label: `Read "${note.title}"`,
        sublabel: note.locationLabel,
        x: note.position[0],
        z: note.position[1],
        radius: 2.8,
        onInteract: () => {
          audioManager.playPaperRustle();
          document.exitPointerLock?.();
          useGameStore.getState().openNoteModal(note.id);
        },
      });
    }

    // Collectible Botanical Flowers
    for (const fl of COLLECTIBLE_FLOWERS) {
      list.push({
        id: `collect-${fl.id}`,
        label: `Press ${fl.name} into Journal`,
        sublabel: fl.isSecret ? 'Secret Botanical Specimen' : 'Wildflower Collection',
        x: fl.position[0],
        z: fl.position[1],
        radius: 2.5,
        onInteract: () => {
          audioManager.playDiscoverChime();
          useGameStore.getState().collectFlower(fl.id, fl.name);
        },
      });
    }

    void store;
    return list;
  }, [complimentIndexRef]);

  useFrame(() => {
    if (phase !== 'playing' || activeModal !== 'none') {
      useGameStore.getState().setNearbyInteractable(null);
      return;
    }

    let best: InteractableDef | null = null;
    let bestDist = Infinity;

    for (const item of interactables) {
      if (item.id.startsWith('collect-')) {
        const flowerId = item.id.replace('collect-', '');
        if (collectedFlowers.includes(flowerId)) continue;
      }
      const d = Math.hypot(inputState.playerX - item.x, inputState.playerZ - item.z);
      if (d <= item.radius && d < bestDist) {
        bestDist = d;
        best = item;
      }
    }

    useGameStore
      .getState()
      .setNearbyInteractable(
        best ? { id: best.id, label: best.label, sublabel: best.sublabel } : null,
      );
  });

  useEffect(() => {
    return subscribeInteract(() => {
      const state = useGameStore.getState();
      if (state.phase !== 'playing' || state.activeModal !== 'none') return;
      const nearby = state.nearbyInteractable;
      if (!nearby) return;
      const target = interactables.find((i) => i.id === nearby.id);
      target?.onInteract();
    });
  }, [interactables]);

  return null;
}
