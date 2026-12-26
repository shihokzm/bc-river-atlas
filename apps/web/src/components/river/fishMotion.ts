import {
  cameraAt,
  DIVE_X,
  clamp,
  cross,
  lerp,
  norm,
  riverCenter,
  riverWidth,
  salmonSpecies,
  smooth,
  sub,
  waterHeight,
} from './riverGeometry';
import type { Species } from './types';
export interface FishPose {
  x: number;
  y: number;
  z: number;
  yaw: number;
  scale: number;
  phase: number;
  visible: boolean;
  variant?: number;
  tailAmplitude?: number;
}
interface Focus {
  variant: number;
  start: number;
  previous: FishPose | null;
}
const TAU = Math.PI * 2;
export function createFishMotion() {
  let W = 1,
    H = 1,
    current = 0,
    reduced = false,
    selectedFocus: Focus | null = null;
  const fishVariants = [0, 2, 4, 1];
  function focusAnchor(
    progress: number,
    sideOffset: number,
    depth: number,
    // Above the middle, because the species panel covers the bottom.
    height = W < 640 ? 0.26 : 0.14,
  ) {
    const k = cameraAt(progress),
      forward = norm(sub(k.look, k.eye)),
      right = norm(cross(forward, [0, 1, 0]));
    const halfHeight = depth * Math.tan((k.fov * Math.PI) / 360),
      halfWidth = (halfHeight * W) / Math.max(1, H);
    const pos = k.eye.map(
      (v, j) => v + forward[j] * depth + right[j] * sideOffset * halfWidth,
    );
    return {
      x: pos[0],
      y: pos[1] + halfHeight * height,
      z: pos[2],
      yaw: Math.atan2(right[2], right[0]),
    };
  }
  function focusScale(progress: number, variant: number) {
    const halfWidth =
      (1.25 * Math.tan((cameraAt(progress).fov * Math.PI) / 360) * W) /
      Math.max(1, H);
    return Math.min(
      0.58,
      (halfWidth * (W < 640 ? 0.84 : 0.4)) /
        Math.max(1, salmonSpecies[variant].length),
    );
  }
  function focusPose(t: number, progress: number): FishPose {
    const f = selectedFocus!,
      elapsed = reduced ? 10 : Math.max(0, t - f.start),
      exitDuration = f.previous ? 0.35 : 0;
    if (f.previous && elapsed < exitDuration) {
      const old = f.previous,
        p = smooth(0, 1, elapsed / exitDuration),
        end = focusAnchor(progress, 1.65, 0.96);
      return {
        ...old,
        x: lerp(old.x, end.x, p),
        y: lerp(old.y, end.y, p),
        z: lerp(old.z, end.z, p),
        yaw: end.yaw,
        scale: lerp(old.scale, old.scale * 0.72, p),
        phase: t * 3.1,
        tailAmplitude: lerp(0.065, 0.12, p),
        visible: true,
      };
    }
    const arrive = 1 - Math.pow(1 - clamp((elapsed - exitDuration) / 1.4), 3),
      depth = lerp(1.12, 0.96, arrive);
    const pose = focusAnchor(
      progress,
      lerp(-1.5, W < 640 ? 0 : 0.08, arrive),
      depth,
    );
    const holding = arrive === 1;
    if (holding && !reduced) pose.y += 0.005 * Math.sin(t * 1.5);
    return {
      ...pose,
      variant: f.variant,
      scale: focusScale(progress, f.variant) * lerp(0.85, 1, arrive),
      phase: reduced ? 0 : t * 2.8,
      tailAmplitude: reduced ? 0 : lerp(0.12, 0.055, arrive),
      visible: true,
    };
  }
  function beginFishFocus(i: number, clock: number) {
    if (selectedFocus?.variant === i) return;
    const t = reduced ? 0 : clock;
    const previous = selectedFocus && !reduced ? focusPose(t, current) : null;
    selectedFocus = { variant: i, start: t, previous };
  }
  function fishPose(i: number, t: number, progress = current): FishPose {
    if (i === 0 && selectedFocus) return focusPose(t, progress);
    t *= 0.75; // Slow swimming and tail beats together; preserve paths and staggering.
    const hash = (n: number) => {
      const v = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return v - Math.floor(v);
    };
    if (i > 0) {
      // The others stay small and far away, so they never cover the selected fish.
      const period = [0, 52, 64, 58][i],
        u = (t / period + [0, 0.24, 0.62, 0.85][i]) % 1,
        dir = i === 2 ? -1 : 1,
        depth = [0, 7, 8.5, 9.5][i],
        pose = focusAnchor(
          progress,
          dir * lerp(-1.25, 1.25, u),
          depth,
          [0, 0.24, -0.12, 0.36][i] + 0.03 * Math.sin(u * TAU * 2 + i),
        );
      return {
        ...pose,
        yaw: pose.yaw + (dir > 0 ? 0 : Math.PI),
        scale: depth * [0, 0.085, 0.07, 0.055][i],
        phase: t * 3.7 + i * 2,
        visible: true,
      };
    }
    const period = 10.8,
      clock = t + 1.5,
      cycle = Math.floor(clock / period),
      u = (clock % period) / period,
      seed = cycle * 19;
    const dir = hash(seed + 2) > 0.5 ? 1 : -1,
      travel = 0.66 + hash(seed + 3) * 0.14,
      k = Math.min(1, u / travel);
    // This one crosses the main channel near the dive location.
    const path = (p: number) => {
      const x =
        DIVE_X -
        0.77 +
        0.14 * Math.sin(p * Math.PI) +
        0.12 * (hash(seed + 4) - 0.5);
      const lane = dir * (2 * p - 1);
      return [x, riverCenter(x) + lane * riverWidth(x) * 0.65];
    };
    const [x, z] = path(k),
      [xx, zz] = path(k + 0.001),
      scale = 0.36 * (0.92 + 0.16 * hash(seed + 7));
    const y = waterHeight(x) - 0.2 + 0.02 * Math.sin(k * TAU);
    return {
      x,
      y,
      z,
      yaw: Math.atan2(zz - z, xx - x),
      scale,
      phase: t * (3.7 + hash(seed + 1) * 1.5),
      visible: u < travel,
    };
  }

  function update(
    progress: number,
    w: number,
    h: number,
    reduce: boolean,
    species: Species | null,
    seconds: number,
  ) {
    current = progress;
    W = w;
    H = h;
    const wasReduced = reduced;
    reduced = reduce;
    if (species === null || cameraAt(progress).underwater < 0.5) {
      selectedFocus = null;
      fishVariants.splice(0, 4, 0, 2, 4, 1);
      return;
    }
    const i = salmonSpecies.findIndex((s) => s.name === species);
    if (i < 0) return;
    beginFishFocus(i, seconds);
    if (wasReduced && !reduced && selectedFocus) {
      selectedFocus = { variant: i, start: seconds - 2, previous: null };
    }
    const rest = [2, 4, 0, 1, 3].filter((v) => v !== i);
    fishVariants.splice(0, 4, i, ...rest.slice(0, 3));
  }
  return { update, fishPose, fishVariants };
}
