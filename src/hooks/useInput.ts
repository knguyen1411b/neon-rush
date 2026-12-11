import { useEffect, useRef } from 'react';
import { useKeyboardControls } from '@react-three/drei';
import { useRace } from '../core/store';

export type Action =
  | 'forward'
  | 'backward'
  | 'left'
  | 'right'
  | 'handbrake'
  | 'reset'
  | 'boost'
  | 'camera';

export const keyboardMap = [
  { name: 'forward', keys: ['KeyW', 'ArrowUp'] },
  { name: 'backward', keys: ['KeyS', 'ArrowDown'] },
  { name: 'left', keys: ['KeyA', 'ArrowLeft'] },
  { name: 'right', keys: ['KeyD', 'ArrowRight'] },
  { name: 'handbrake', keys: ['Space'] },
  { name: 'reset', keys: ['KeyR'] },
  { name: 'boost', keys: ['ShiftLeft', 'ShiftRight', 'KeyN'] },
  { name: 'camera', keys: ['KeyC'] },
];

export interface DriveInput {
  throttle: number;
  steer: number;
  handbrake: boolean;
  reset: boolean;
  boost?: boolean;
}

export const neutralInput = (): DriveInput => ({
  throttle: 0,
  steer: 0,
  handbrake: false,
  reset: false,
  boost: false,
});

export const touchInput = {
  throttle: 0,
  steer: 0,
  handbrake: false,
  boost: false,
  active: false,
};

export function vibrateGamepad(duration = 100, weak = 0.4, strong = 0.4) {
  if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
  try {
    const gamepads = navigator.getGamepads();
    for (const gp of gamepads) {
      if (gp?.vibrationActuator?.playEffect) {
        gp.vibrationActuator
          .playEffect('dual-rumble', {
            startDelay: 0,
            duration,
            weakMagnitude: weak,
            strongMagnitude: strong,
          })
          .catch(() => {});
      }
    }
  } catch {
    // Ignore unsupported gamepad vibration
  }
}

export function useInput() {
  const [, get] = useKeyboardControls<Action>();
  const smoothedSteer = useRef(0);
  const lastCameraBtn = useRef(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement) return;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
        event.preventDefault();
      }
      if (event.code === 'KeyC') {
        useRace.getState().cycleCamera();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (): DriveInput => {
    const keys = get();
    let throttle = Number(keys.forward) - Number(keys.backward);
    const rawKbSteer = Number(keys.left) - Number(keys.right);
    let handbrake = keys.handbrake;
    let boost = Boolean(keys.boost);
    let reset = keys.reset;

    // Smooth keyboard steer to prevent twitching
    const dt = 1 / 60;
    const steerRate = rawKbSteer !== 0 ? 8.5 : 14.0;
    smoothedSteer.current += (rawKbSteer - smoothedSteer.current) * Math.min(1, steerRate * dt);
    let steer = smoothedSteer.current;

    // Gamepad controller support
    if (typeof navigator !== 'undefined' && navigator.getGamepads) {
      const gamepads = navigator.getGamepads();
      for (const gp of gamepads) {
        if (!gp) continue;
        // Left analog stick (X axis) or D-pad
        const axisX = gp.axes[0] ?? 0;
        const dpadLeft = gp.buttons[14]?.pressed ? 1 : 0;
        const dpadRight = gp.buttons[15]?.pressed ? 1 : 0;
        const dpadSteer = dpadLeft - dpadRight;

        if (Math.abs(axisX) > 0.08) {
          steer = -axisX; // standard: left is negative X, steering uses positive for left
        } else if (dpadSteer !== 0) {
          steer = dpadSteer;
        }

        // Triggers: RT (accelerate), LT (brake/reverse)
        const rt = gp.buttons[7]?.value ?? (gp.buttons[0]?.pressed ? 1 : 0);
        const lt = gp.buttons[6]?.value ?? (gp.buttons[2]?.pressed ? 1 : 0);
        if (rt > 0.1 || lt > 0.1) {
          throttle = rt - lt;
        }

        // Handbrake: B button (1) or RB (5)
        if (gp.buttons[1]?.pressed || gp.buttons[5]?.pressed) {
          handbrake = true;
        }

        // Boost: A button (0) or LB (4) or X button (2)
        if (gp.buttons[4]?.pressed || (rt > 0.1 && gp.buttons[0]?.pressed)) {
          boost = true;
        }

        // Camera toggle: Y button (3)
        const cameraBtn = Boolean(gp.buttons[3]?.pressed);
        if (cameraBtn && !lastCameraBtn.current) {
          useRace.getState().cycleCamera();
        }
        lastCameraBtn.current = cameraBtn;

        // Reset: Select/Back button (8) or thumbstick press (10/11)
        if (gp.buttons[8]?.pressed || gp.buttons[9]?.pressed) {
          reset = true;
        }
      }
    }

    // Touch controls override if active
    if (touchInput.active) {
      if (Math.abs(touchInput.throttle) > 0.01) throttle = touchInput.throttle;
      if (Math.abs(touchInput.steer) > 0.01) steer = touchInput.steer;
      if (touchInput.handbrake) handbrake = true;
      if (touchInput.boost) boost = true;
    }

    return {
      throttle: Math.max(-1, Math.min(1, throttle)),
      steer: Math.max(-1, Math.min(1, steer)),
      handbrake,
      reset,
      boost,
    };
  };
}
