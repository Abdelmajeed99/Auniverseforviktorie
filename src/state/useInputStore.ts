export interface InputSnapshot {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprint: boolean;
  joystickX: number; // -1..1
  joystickY: number; // -1..1 (up is positive)
  cameraYaw: number;
  cameraPitch: number;
  cameraZoom: number;
  playerX: number;
  playerY: number;
  playerZ: number;
  playerYaw: number;
  isMoving: boolean;
  isRunning: boolean;
}

/**
 * Mutable high-frequency input & spatial state read inside R3F useFrame loops
 * without triggering React component re-renders at 60 FPS.
 */
export const inputState: InputSnapshot = {
  forward: false,
  backward: false,
  left: false,
  right: false,
  sprint: false,
  joystickX: 0,
  joystickY: 0,
  cameraYaw: 0, // facing North (-Z) from South Entrance (+Z)
  cameraPitch: 0.34,
  cameraZoom: 6.4,
  playerX: 0,
  playerY: 1.05,
  playerZ: 41.5,
  playerYaw: Math.PI,
  isMoving: false,
  isRunning: false,
};

type InteractListener = () => void;
const interactListeners = new Set<InteractListener>();

export function subscribeInteract(fn: InteractListener): () => void {
  interactListeners.add(fn);
  return () => {
    interactListeners.delete(fn);
  };
}

export function triggerInteractInput(): void {
  for (const fn of interactListeners) {
    fn();
  }
}

export function resetMovementKeys(): void {
  inputState.forward = false;
  inputState.backward = false;
  inputState.left = false;
  inputState.right = false;
  inputState.sprint = false;
  inputState.joystickX = 0;
  inputState.joystickY = 0;
}
