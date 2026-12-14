// Camera math of the ocean demo: no DOM, no GPU. main.ts feeds it pointer and key input.
//
// The camera orbits a target point on the sea (tx, tz). `height` lifts the eye above the target and
// `radius` is the horizontal-and-vertical orbit distance, exactly as renderer/scene.ts builds the view.
import type { CameraState } from './renderer/scene.ts';

type Vec3 = [number, number, number];
export type Camera = CameraState & { tx: number; tz: number; fov: number };

export interface CameraLimits {
  /** Half the side of the square the renderer covers, in metres (terrain size / 2). */
  halfExtent: number;
  /** The target stays this far inside the edge. */
  margin: number;
  /** Lowest eye height above the mean water level, in metres. */
  minEye: number;
  minHeight: number;
  maxHeight: number;
  minRadius: number;
  maxRadius: number;
  minElevation: number;
  maxElevation: number;
  /** Ground points farther than this from the eye are not used to anchor a drag or a zoom. */
  maxPick: number;
}

export const LIMITS: Omit<CameraLimits, 'halfExtent'> = {
  margin: 16,
  minEye: 1.5,
  minHeight: 0.5,
  maxHeight: 400,
  minRadius: 6,
  maxRadius: 1200,
  minElevation: -0.02,
  maxElevation: 0.9,
  maxPick: 3000,
};

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

export function eyeOf(cam: Camera): Vec3 {
  return [
    cam.tx + Math.sin(cam.azimuth) * Math.cos(cam.elevation) * cam.radius,
    cam.height + Math.sin(cam.elevation) * cam.radius,
    cam.tz + Math.cos(cam.azimuth) * Math.cos(cam.elevation) * cam.radius,
  ];
}

/** Keeps the target on the covered area, the eye above the water and every angle and distance in range. */
export function clampCamera(cam: Camera, limits: CameraLimits): Camera {
  const edge = limits.halfExtent - limits.margin;
  const elevation = clamp(cam.elevation, limits.minElevation, limits.maxElevation);
  const radius = clamp(cam.radius, limits.minRadius, limits.maxRadius);
  // The eye is height + sin(elevation) * radius; raise the height when that falls under the water.
  const lowest = limits.minEye - Math.sin(elevation) * radius;
  const height = clamp(Math.max(cam.height, lowest), limits.minHeight, limits.maxHeight);
  return {
    ...cam,
    tx: clamp(cam.tx, -edge, edge),
    tz: clamp(cam.tz, -edge, edge),
    elevation,
    radius,
    height,
  };
}

/** World-space ray through a screen point; ndc is in [-1, 1], y up. */
export function rayAt(cam: Camera, ndcX: number, ndcY: number, aspect: number) {
  const eye = eyeOf(cam);
  const target: Vec3 = [cam.tx, cam.height * 0.4, cam.tz];
  const f = normalize([target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]]);
  const right = normalize([-f[2], 0, f[0]]); // f x up, with up = (0, 1, 0)
  const up: Vec3 = [
    right[1] * f[2] - right[2] * f[1],
    right[2] * f[0] - right[0] * f[2],
    right[0] * f[1] - right[1] * f[0],
  ];
  const t = Math.tan(cam.fov / 2);
  const dir = normalize([
    f[0] + right[0] * ndcX * t * aspect + up[0] * ndcY * t,
    f[1] + right[1] * ndcX * t * aspect + up[1] * ndcY * t,
    f[2] + right[2] * ndcX * t * aspect + up[2] * ndcY * t,
  ]);
  return { eye, dir };
}

/** The point of the water plane (y = 0) under a screen point, or null above the horizon or too far away. */
export function groundAt(
  cam: Camera,
  ndcX: number,
  ndcY: number,
  aspect: number,
  maxPick = LIMITS.maxPick,
): [number, number] | null {
  const { eye, dir } = rayAt(cam, ndcX, ndcY, aspect);
  if (dir[1] >= -1e-4) return null;
  const s = -eye[1] / dir[1];
  if (s < 0 || s > maxPick) return null;
  return [eye[0] + dir[0] * s, eye[2] + dir[2] * s];
}

/** Moves the target so the ground point `anchor` appears under the screen point (ndcX, ndcY). */
export function dragAnchor(
  cam: Camera,
  anchor: [number, number],
  ndcX: number,
  ndcY: number,
  aspect: number,
  limits: CameraLimits,
): Camera {
  const now = groundAt(cam, ndcX, ndcY, aspect, limits.maxPick);
  if (!now) return cam;
  return clampCamera(
    { ...cam, tx: cam.tx + anchor[0] - now[0], tz: cam.tz + anchor[1] - now[1] },
    limits,
  );
}

/**
 * Pans along the ground relative to the view: `forward` and `right` are in metres. Forward is the
 * view direction projected on the water, right is its right-hand side.
 */
export function moveOnGround(
  cam: Camera,
  forward: number,
  right: number,
  limits: CameraLimits,
): Camera {
  // The eye sits at azimuth `a` from the target, so the view looks along (-sin a, -cos a).
  const fx = -Math.sin(cam.azimuth);
  const fz = -Math.cos(cam.azimuth);
  return clampCamera(
    { ...cam, tx: cam.tx + fx * forward - fz * right, tz: cam.tz + fz * forward + fx * right },
    limits,
  );
}

/** Sets a new orbit radius and shifts the target so the ground point under the cursor stays put. */
export function zoomToward(
  cam: Camera,
  radius: number,
  anchor: [number, number] | null,
  ndcX: number,
  ndcY: number,
  aspect: number,
  limits: CameraLimits,
): Camera {
  const next = clampCamera({ ...cam, radius }, limits);
  if (!anchor) return next;
  return dragAnchor(next, anchor, ndcX, ndcY, aspect, limits);
}

/** Speed in metres per second for keys: grows with the eye height, so a high view covers more ground. */
export function keySpeed(cam: Camera): number {
  return 4 + 2.5 * Math.max(0, eyeOf(cam)[1]);
}

function normalize(v: Vec3): Vec3 {
  const n = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / n, v[1] / n, v[2] / n];
}
