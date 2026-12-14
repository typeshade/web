import { expect, test } from 'bun:test';
import {
  clampCamera,
  dragAnchor,
  eyeOf,
  groundAt,
  keySpeed,
  LIMITS,
  moveOnGround,
  zoomToward,
  type Camera,
} from '../src/ocean-demo/camera.ts';
import { lookAt, mul, perspective } from '../src/ocean-demo/renderer/mat.ts';

const limits = { ...LIMITS, halfExtent: 1024 };
const aspect = 16 / 9;
const base: Camera = {
  tx: 100,
  tz: -200,
  azimuth: 0.7,
  elevation: 0.3,
  radius: 40,
  height: 6,
  fov: 0.9,
};

/** Screen position (ndc) of a water-plane point, through the renderer's own view and projection. */
function project(cam: Camera, x: number, z: number): [number, number] {
  const m = mul(
    perspective(cam.fov, aspect, 0.5, 12000),
    lookAt(eyeOf(cam), [cam.tx, cam.height * 0.4, cam.tz]),
  );
  const w = m[3]! * x + m[11]! * z + m[15]!;
  return [(m[0]! * x + m[8]! * z + m[12]!) / w, (m[1]! * x + m[9]! * z + m[13]!) / w];
}

test('a ground point found under a screen point projects back to it', () => {
  for (const [nx, ny] of [
    [0, 0],
    [0.6, -0.5],
    [-0.8, -0.9],
  ] as const) {
    const p = groundAt(base, nx, ny, aspect)!;
    const [sx, sy] = project(base, p[0], p[1]);
    expect(sx).toBeCloseTo(nx, 6);
    expect(sy).toBeCloseTo(ny, 6);
  }
});

test('the sky above the horizon has no ground point', () => {
  expect(groundAt({ ...base, elevation: 0.02, height: 3 }, 0, 1, aspect)).toBeNull();
});

test('dragging pulls the grabbed water point along with the pointer', () => {
  const anchor = groundAt(base, 0.2, -0.3, aspect)!;
  const moved = dragAnchor(base, anchor, 0.5, -0.1, aspect, limits);
  const [sx, sy] = project(moved, anchor[0], anchor[1]);
  expect(sx).toBeCloseTo(0.5, 6);
  expect(sy).toBeCloseTo(-0.1, 6);
  expect(moved.tx).not.toBe(base.tx);
  expect(moved.azimuth).toBe(base.azimuth);
});

test('moving forward goes along the view over the water, right goes to its right', () => {
  const north = moveOnGround({ ...base, azimuth: 0 }, 10, 0, limits); // eye at +z looks toward -z
  expect(north.tx).toBeCloseTo(base.tx, 9);
  expect(north.tz).toBeCloseTo(base.tz - 10, 9);
  const east = moveOnGround({ ...base, azimuth: 0 }, 0, 10, limits);
  expect(east.tx).toBeCloseTo(base.tx + 10, 9);
  const turned = moveOnGround({ ...base, azimuth: Math.PI / 2 }, 10, 0, limits); // looks toward -x
  expect(turned.tx).toBeCloseTo(base.tx - 10, 9);
  expect(turned.tz).toBeCloseTo(base.tz, 9);
  // Moving never changes the height of the eye.
  expect(eyeOf(north)[1]).toBeCloseTo(eyeOf(base)[1], 9);
});

test('the target stays inside the covered area', () => {
  const far = moveOnGround({ ...base, tx: 1000, tz: 1000, azimuth: Math.PI }, 5000, 5000, limits);
  const edge = limits.halfExtent - limits.margin;
  expect(Math.abs(far.tx)).toBeLessThanOrEqual(edge);
  expect(Math.abs(far.tz)).toBeLessThanOrEqual(edge);
  const clamped = clampCamera({ ...base, tx: -5000, tz: 5000 }, limits);
  expect(clamped.tx).toBe(-edge);
  expect(clamped.tz).toBe(edge);
});

test('the eye stays above the water and every range holds', () => {
  const low = clampCamera({ ...base, height: 0, elevation: -0.5, radius: 60 }, limits);
  expect(eyeOf(low)[1]).toBeGreaterThanOrEqual(limits.minEye - 1e-9);
  expect(low.elevation).toBe(limits.minElevation);
  const huge = clampCamera({ ...base, radius: 1e6, height: 1e6 }, limits);
  expect(huge.radius).toBe(limits.maxRadius);
  expect(huge.height).toBe(limits.maxHeight);
});

test('zooming toward a point keeps that water point under the cursor', () => {
  const ndc: [number, number] = [0.45, -0.35];
  const anchor = groundAt(base, ndc[0], ndc[1], aspect)!;
  const closer = zoomToward(base, base.radius * 0.5, anchor, ndc[0], ndc[1], aspect, limits);
  expect(closer.radius).toBeCloseTo(20, 9);
  const [sx, sy] = project(closer, anchor[0], anchor[1]);
  expect(sx).toBeCloseTo(ndc[0], 6);
  expect(sy).toBeCloseTo(ndc[1], 6);
  // The same point stays fixed zooming out, and the target moved toward the cursor going in.
  const out = zoomToward(base, base.radius * 2, anchor, ndc[0], ndc[1], aspect, limits);
  const [ox, oy] = project(out, anchor[0], anchor[1]);
  expect(ox).toBeCloseTo(ndc[0], 6);
  expect(oy).toBeCloseTo(ndc[1], 6);
  const gain = (c: Camera) => Math.hypot(anchor[0] - c.tx, anchor[1] - c.tz);
  expect(gain(closer)).toBeLessThan(gain(base));
});

test('zooming with no ground point under the cursor only changes the radius', () => {
  const zoomed = zoomToward(base, 20, null, 0, 1, aspect, limits);
  expect(zoomed.tx).toBe(base.tx);
  expect(zoomed.tz).toBe(base.tz);
  expect(zoomed.radius).toBe(20);
});

test('key speed grows with the height of the eye', () => {
  expect(keySpeed({ ...base, height: 100 })).toBeGreaterThan(keySpeed({ ...base, height: 3 }));
});
