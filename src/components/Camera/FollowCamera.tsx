import { useFrame } from '@react-three/fiber';
import { PerspectiveCamera, Vector3 } from 'three';
import { CAMERA, CAMERA_PROFILES } from '../../core/constants';
import { runtime } from '../../core/runtime';
import { useRace } from '../../core/store';

const target = new Vector3(),
  look = new Vector3(),
  smoothLook = new Vector3();

let bankAngle = 0;

export function FollowCamera() {
  useFrame(({ camera }, dt) => {
    const p = runtime.position;
    if (useRace.getState().phase === 'menu') {
      target.set(-45, 85, -120);
      camera.position.lerp(target, 1 - Math.exp(-2 * dt));
      camera.lookAt(-15, 0, -8);
      smoothLook.set(-15, 0, -8);
      bankAngle = 0;
      if (camera instanceof PerspectiveCamera) {
        camera.fov = 48;
        camera.updateProjectionMatrix();
      }
      return;
    }

    const mode = runtime.cameraMode || 'chase';
    const profile = CAMERA_PROFILES[mode] || CAMERA_PROFILES.chase;
    const boostFov = runtime.boosting ? 12 : 0;
    const boostOffset = runtime.boosting && mode !== 'hood' ? 0.7 : 0;

    target.set(
      p.x - Math.sin(runtime.yaw) * (profile.distance + boostOffset),
      p.y + profile.height,
      p.z - Math.cos(runtime.yaw) * (profile.distance + boostOffset),
    );

    camera.position.lerp(target, 1 - Math.exp(-profile.smoothing * dt));

    // Dynamic high-speed & boost camera shake
    const speedVal = Math.abs(runtime.speed);
    if (runtime.boosting || speedVal > 38) {
      const shakeMag = runtime.boosting ? 0.032 : Math.min(0.022, (speedVal - 38) * 0.002);
      camera.position.x += (Math.random() - 0.5) * shakeMag;
      camera.position.y += (Math.random() - 0.5) * shakeMag;
    }

    look.set(
      p.x + Math.sin(runtime.yaw) * profile.lookAhead,
      p.y + (mode === 'hood' ? 0.35 : 0.8),
      p.z + Math.cos(runtime.yaw) * profile.lookAhead,
    );

    // Smooth LookAt interpolation
    smoothLook.lerp(look, 1 - Math.exp(-14 * dt));
    camera.lookAt(smoothLook);

    // Dynamic camera bank / roll into curves
    if (mode !== 'hood') {
      const targetBank = -runtime.lateralSpeed * 0.0035 * (runtime.drift ? 1.5 : 1);
      bankAngle += (targetBank - bankAngle) * (1 - Math.exp(-8 * dt));
      camera.rotation.z += bankAngle;
    }

    if (camera instanceof PerspectiveCamera) {
      const targetFov = profile.fov + Math.abs(runtime.speed) * CAMERA.speedFov + boostFov;
      camera.fov += (targetFov - camera.fov) * (1 - Math.exp(-4 * dt));
      camera.updateProjectionMatrix();
    }
  });

  return null;
}
