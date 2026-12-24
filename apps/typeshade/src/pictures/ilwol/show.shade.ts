"use typeshade";

// The sun, the moon and the five peaks, after the screen that stood behind the Joseon throne.
// Many hands draw it in ink at the same time. Then it is coloured in the old order: a thin ground in
// every rock and wave, which runs through the wet paper as far as the outline; a deeper colour that
// is led out from the edges with water; bands of blue, stroke by stroke; and light lines and dots.

class Scene {
  view: vec2;
  center: vec2;
  sky: vec2;
  scale: f32;
  yaw: f32;
  tilt: f32;
  time: f32;
  // 0 is white paper, 1 the night: the dark ground of the page, with lapis only round the peaks.
  night: f32;
  // How far below the middle the picture ends.
  deep: f32;
  // Seconds since the first line.
  since: f32;
  // Where a layer lies: its middle and half its size.
  landAt: vec4;
  seaAt: vec4;
  pineAt: vec4;
}

declare const scene: uniform<Scene>;
declare const land: texture_2d<f32>;
declare const landFlat: texture_2d<f32>;
declare const landDraft: texture_2d<f32>;
declare const landWet: texture_2d<f32>;
declare const sea: texture_2d<f32>;
declare const seaFlat: texture_2d<f32>;
declare const seaDraft: texture_2d<f32>;
declare const seaWet: texture_2d<f32>;
declare const pine: texture_2d<f32>;
declare const pineFlat: texture_2d<f32>;
declare const pineDraft: texture_2d<f32>;
declare const pineWet: texture_2d<f32>;
declare const smooth: sampler;

const EYE: f32 = 9.0;
/** The ground of a dark page: --color-ground. */
const PAGE = vec3(0.078, 0.078, 0.078);

function speck(p: vec2): f32 {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.545);
}

function noise(p: vec2): f32 {
  const i = floor(p);
  const f = fract(p);
  const e = f * f * (3.0 - 2.0 * f);
  const low = mix(speck(i), speck(i + vec2(1.0, 0.0)), e.x);
  const high = mix(speck(i + vec2(0.0, 1.0)), speck(i + vec2(1.0, 1.0)), e.x);
  return mix(low, high, e.y);
}

function cloud(p: vec2): f32 {
  return noise(p) * 0.55 + noise(p * 2.1 + 7.3) * 0.28 + noise(p * 4.3 + 3.1) * 0.17;
}

// It goes from 0 to 1, runs a little past it and springs back.
function spring(t: f32): f32 {
  return t <= 0.0 ? 0.0 : 1.0 - exp(-4.6 * t) * cos(8.6 * t);
}

// A push that has died away again: up, a little under, and still.
function bounce(t: f32): f32 {
  return t <= 0.0 ? 0.0 : exp(-4.2 * t) * sin(9.5 * t);
}

function unplace(q: vec2, z: f32): vec2 {
  const near = EYE / (EYE - z);
  const p = q / near;
  return vec2((p.x - z * sin(scene.yaw)) / cos(scene.yaw), (p.y + z * sin(scene.tilt)) / cos(scene.tilt));
}

function over(under: vec3, paint: vec4): vec3 {
  return under * (1.0 - paint.w) + paint.xyz;
}

const LONGEST: f32 = 14.0;
/** The last stroke has dried by now. */
const DONE: f32 = 11.8;
/** After a rest the moon opens, and the sun is the last thing that is painted. */
const MOON: f32 = 10.5;
const SUN: f32 = 11.2;

// Wet paint strays a little over the lines, and gathers behind them as it dries.
function stray(p: vec2): vec2 {
  return (vec2(cloud(p * 7.0 + 3.0), cloud(p * 7.0 + 41.0)) - 0.5) * 0.16;
}

// Seconds since the ground colour came to p. Where there is none it never comes.
function since(p: vec2, draft: vec4): f32 {
  const come = draft.w > 0.02 ? draft.z / draft.w * LONGEST : 99.0;
  return scene.since - come - (cloud(p * 8.0) - 0.5) * 0.45 - (cloud(p * 27.0 + 5.0) - 0.5) * 0.16;
}

// What is there of a layer: all its finished colours, flat the ground colours where the wet paint has
// strayed to, wet when the finished ones come. free is how much of the paper is not kept clear for
// what will stand before it.
function sofar(under: vec3, all: vec4, flat: vec4, draft: vec4, wet: vec4, p: vec2, free: f32): vec3 {
  const age = since(p, draft);
  // The front of the water carries the most colour, and leaves a line where it stands.
  const come = smoothstep(0.0, 0.4, age);
  const edge = come * exp(-max(age, 0.0) * 3.4);
  const ground = max(flat.xyz / max(flat.w, 0.002), vec3(0.02));
  const there = flat.w * come * free;
  const wash = under * mix(vec3(1.0), ground ** vec3(0.42 + 0.55 * edge + 0.4 * smoothstep(0.2, 1.8, age)), there);
  let c = mix(wash, mix(under, ground, there * (0.7 + 0.3 * edge)), scene.night);
  const drawn = draft.y / max(draft.x, 0.002) * LONGEST;
  c = lay(c, lineInk(p), draft.x * mix(0.8, 1.0, scene.night) * free * smoothstep(0.0, 0.07, scene.since - drawn));
  // The deeper colours soak in slowly. The lines come as the brush goes.
  const soft = wet.y / max(wet.w, 0.002);
  const late = scene.since - wet.x / max(wet.w, 0.002) * LONGEST - (cloud(p * 6.0 + 17.0) - 0.5) * 0.6 * soft;
  const deep = smoothstep(0.0, 0.09 + 1.05 * soft, late);
  return c * (1.0 - all.w * deep * free) + all.xyz * deep * free;
}

// The drawing is ink on white paper. On the dark ground it is gold, as in the old books on indigo
// paper, and the gold is not even.
function lineInk(p: vec2): vec3 {
  const gold = mix(vec3(0.8, 0.62, 0.3), vec3(1.0, 0.88, 0.58), smoothstep(0.3, 0.7, cloud(p * 5.0 + 71.0)));
  return mix(vec3(0.1, 0.1, 0.13), gold, scene.night);
}

function lay(under: vec3, paint: vec3, amount: f32): vec3 {
  return mix(under, paint, clamp(amount, 0.0, 1.0));
}

function within(p: vec2, at: vec4): vec2 {
  const q = (p - at.xy) / at.zw;
  return vec2(0.5 + 0.5 * q.x, 0.5 - 0.5 * q.y);
}

function inside(uv: vec2): f32 {
  return uv.x > 0.0 && uv.x < 1.0 && uv.y > 0.0 && uv.y < 1.0 ? 1.0 : 0.0;
}

// On a screen that is wider than the picture the paint thins out to both sides.
function sides(p: vec2): f32 {
  return 1.0 - smoothstep(4.1, 4.7, abs(p.x) + (cloud(p * 1.7 + 23.0) - 0.5) * 0.5);
}

// Ink that has touched wet paper and bleeds. x is the ink itself, y the dark line where it has
// stopped, z the thin colour that the water carries on past it.
function blot(p: vec2, size: f32, t: f32, own: f32): vec3 {
  const far = length(p);
  if (t <= 0.0 || far > size * 3.4) {
    return vec3(0.0);
  }
  const young = exp(-t * 1.7);
  const grown = size * sqrt(1.0 - exp(-t * 4.5)) * (1.0 + 0.3 * bounce(t));
  // The paper drinks unevenly: broad tongues, and fine feathers along their edges.
  const tongues = noise(p * 4.6 + own) * 0.75 + noise(p * 9.0 + own) * 0.25 - 0.5;
  const feathers = cloud(p * 19.0 + own) - 0.5;
  const fibre = noise(p * 70.0 + own) - 0.5;
  const reach = far / max(grown, 0.0001) + tongues * (0.1 + 1.1 * young) + feathers * (0.13 + 0.5 * young) + fibre * 0.04;
  const ink = 1.0 - smoothstep(0.93 - 0.25 * young, 1.03 + 0.1 * young, reach);
  const line = smoothstep(0.8, 0.97, reach) * ink;
  const run = grown * (1.3 + 0.65 * (1.0 - exp(-t * 0.9)));
  // The thin colour stops in steps, one tide mark after the other.
  const tide = far / run + tongues * 0.7 + feathers * 0.2 + fibre * 0.03;
  const wash = 0.4 * (1.0 - smoothstep(0.8, 1.0, tide)) + 0.6 * (1.0 - smoothstep(0.35, 0.8, tide))
    + 0.16 * smoothstep(0.86, 0.96, tide) * (1.0 - smoothstep(0.97, 1.0, tide));
  return vec3(ink, line, wash * (1.0 - exp(-t * 3.0)));
}

interface Page {
  pos: builtin<"position">;
  at: location<0, vec2>;
}

@vertex
export function showVs(vi: builtin<"vertex_index">): Page {
  const corner = vec2(f32(vi / 2) * 4.0 - 1.0, f32(vi % 2) * 4.0 - 1.0);
  const at = (corner - scene.center) / scene.scale;
  return { pos: vec4(corner, 0.0, 1.0), at: vec2(at.x * scene.view.x, at.y) };
}

@fragment
export function showFs(at: location<0, vec2>): vec4 {
  const halo = vec2(at.x / 3.6, (at.y - 0.5) / 2.0);
  const lapis = vec3(0.055, 0.06, 0.2) * exp(-1.6 * dot(halo, halo)) * (0.8 + 0.4 * cloud(at * 0.9));
  let c = mix(vec3(1.0), PAGE + lapis, scene.night);

  // The land is drawn round what stands before it, so look at the nearest layer first.
  const painting = scene.since < DONE;
  const calm = smoothstep(12.0, 14.0, scene.since);
  let t = unplace(at, 1.0);
  const unfolding = scene.since < DONE;
  if (unfolding) {
    // The pines shoot up out of the rocks last, and nod when their colour comes.
    const up = max(spring(scene.since - 0.75 - 0.1 * abs(abs(t.x) - 3.5)), 0.02);
    const nod = 0.05 * bounce(scene.since - 4.3 - 0.12 * (t.y + 2.0)) + 0.03 * bounce(scene.since - 6.7 - 0.1 * (t.y + 2.0));
    t = vec2(t.x + sign(t.x) * nod * max(t.y + 1.8, 0.0) * 0.6, -2.0 + (t.y + 2.0) / up);
  }
  const high = max(t.y + 1.2, 0.0);
  const sway = vec2(sin(scene.time * 0.8 + t.y * 1.3 + t.x) * 0.010, sin(scene.time * 1.1 + t.x * 2.1) * 0.006) * (high * calm);
  // On a tall screen the picture ends in the edge of the paint. On a wide one it fills the screen.
  const end = 1.0 - smoothstep(-0.015, 0.015, -at.y - scene.deep + (cloud(vec2(at.x * 2.2, at.y * 5.0)) - 0.5) * 0.16);
  // One pine is the mirror of the other.
  const pineUv = within(vec2(abs(t.x), t.y) + sway, scene.pineAt);
  // The rocks thin out. The pines on them stay whole.
  const pineEnd = inside(pineUv) * end * mix(sides(t), 1.0, smoothstep(-1.1, -0.6, t.y));
  const pines = textureSampleLevel(pine, smooth, pineUv, 0.0) * pineEnd;

  let w = unplace(at, 0.4);
  if (unfolding) {
    // The water rolls out from the shore like a scroll. Its rows heave one after the other with the
    // colour, and again when the foam breaks in.
    const near = max(-w.y - 1.0, 0.0);
    const roll = max(spring(scene.since - 0.4 - abs(w.x) * 0.1), 0.02);
    const heave = 0.1 * bounce(scene.since - 3.5 - near * 0.4 - abs(w.x) * 0.05) + 0.12 * bounce(scene.since - 9.0 - near * 0.3 - abs(w.x) * 0.04);
    w = vec2(w.x, -1.05 + (w.y + 1.05) / roll - heave);
  }
  const swim = vec2(sin(scene.time * 0.6 + w.y * 2.4) * 0.05, sin(w.x * 1.1 + scene.time * 0.8) * 0.03) * calm;
  const seaUv = within(w + swim, scene.seaAt);
  const seaEnd = end * inside(seaUv) * sides(w);
  const waters = textureSampleLevel(sea, smooth, seaUv, 0.0) * seaEnd;

  let l = unplace(at, -0.3);
  if (unfolding) {
    // The peaks rise like a screen that is thrown open, from the middle to both sides.
    const far = abs(l.x);
    const rise = max(spring(scene.since - 0.1 - far * 0.2), 0.02);
    const swell = 1.0 + 0.05 * bounce(scene.since - 2.4 - far * 0.26) + 0.045 * bounce(scene.since - 5.6 - far * 0.26);
    l = vec2(l.x, -1.2 + (l.y + 1.2) / (rise * swell));
  }
  const landUv = within(l, scene.landAt);
  const landEnd = inside(landUv) * sides(l) * smoothstep(-1.34, -1.16, l.y + (cloud(l * 5.0) - 0.5) * 0.14);
  const lands = textureSampleLevel(land, smooth, landUv, 0.0) * landEnd;

  const beforeSky = (1.0 - pines.w) * (1.0 - lands.w);
  const s = unplace(at, -2.0) - scene.sky;
  const m = unplace(at, -2.0) - vec2(-scene.sky.x, scene.sky.y);
  if (painting) {
    // One sweep of the brush for each of the two rounds.
    const nib = scene.scale / scene.view.y;
    const sweep = (scene.since - 0.3) / 1.1;
    const thin = 0.8 * beforeSky;
    const a = fract(atan2(s.y, s.x) / 6.2832 + 0.75);
    const b = fract(atan2(m.y, -m.x) / 6.2832 + 0.75);
    c = lay(c, lineInk(at), thin * smoothstep(SUN + 0.7, SUN + 0.2, scene.since) * smoothstep(1.8, 0.8, abs(length(s) - 0.33) * nib) * smoothstep(0.0, 0.02, sweep - a));
    c = lay(c, lineInk(at), thin * smoothstep(MOON + 0.9, MOON + 0.3, scene.since) * smoothstep(1.8, 0.8, abs(length(m) - 0.33) * nib) * smoothstep(0.0, 0.02, sweep - 0.1 - b));
  }
  // Their colour is a drop of ink that bleeds out to the line.
  const sun = blot(s, 0.33, scene.since - SUN, 5.0);
  c = lay(c, vec3(0.93, 0.3, 0.22), sun.z * 0.14 * beforeSky);
  c = lay(c, mix(vec3(0.86, 0.1, 0.07), vec3(0.6, 0.02, 0.04), sun.y * 0.8), sun.x * (0.84 + 0.3 * cloud(s * 5.0 + 11.0)) * beforeSky);
  // The moon is clean water in blue ink: it pushes the colour out and leaves the paper.
  const moon = blot(m, 0.33, scene.since - MOON, 9.0);
  c = lay(c, mix(vec3(0.2, 0.28, 0.68), vec3(0.55, 0.58, 0.95), scene.night), moon.z * 0.32 * (0.55 + 0.9 * cloud(m * 4.0)) * beforeSky);
  c = lay(c, vec3(0.995, 0.99, 0.98), moon.x * beforeSky);
  c = lay(c, vec3(0.3, 0.38, 0.74), moon.y * (1.0 - scene.night) * 0.35 * beforeSky);

  if (painting) {
    const strays = within(l + stray(l) * exp(-1.7 * max(since(l, textureSampleLevel(landDraft, smooth, landUv, 0.0)), 0.0)), scene.landAt);
    c = sofar(c, lands, textureSampleLevel(landFlat, smooth, strays, 0.0) * landEnd, textureSampleLevel(landDraft, smooth, landUv, 0.0) * landEnd,
      textureSampleLevel(landWet, smooth, landUv, 0.0), l, (1.0 - waters.w) * (1.0 - pines.w));
  } else {
    c = over(c, lands);
  }
  // The falls run: threads of blue slide down the bare paper of each.
  const side = abs(l.x);
  const down = smoothstep(-0.1, -0.3, l.y) * smoothstep(-1.12, -0.9, l.y);
  const spread = 0.125;
  const lane = smoothstep(1.0, 0.75, abs(side - 2.583) / spread);
  const thread = noise(vec2((side - 2.583) / spread * 5.0 + 40.0, l.y * 1.6 + scene.time * 2.2));
  c = lay(c, vec3(0.2, 0.3, 0.72), down * lane * smoothstep(0.58, 0.85, thread) * 0.28 * calm);
  // Spray stands where they meet the water.
  const foot = vec2((side - 2.583) * 2.8, (l.y + 1.08) * 3.4);
  const spray = exp(-dot(foot, foot)) * (0.35 + 0.65 * cloud(vec2(side * 5.0, l.y * 5.0 - scene.time * 0.5)));
  c = lay(c, vec3(0.97, 0.985, 1.0), spray * 0.45 * calm);
  // Mist drifts before the rocks.
  const h = (l.y - 0.05) * 1.7;
  const mist = exp(-h * h) * smoothstep(0.45, 0.8, cloud(vec2(l.x * 0.7 - scene.time * 0.1, l.y * 2.4)));
  c = lay(c, mix(vec3(1.0), vec3(0.6, 0.66, 0.95), scene.night), mist * 0.5 * calm * sides(l));

  if (painting) {
    const seaInk = textureSampleLevel(seaDraft, smooth, seaUv, 0.0);
    const seaIn = within(w + swim + stray(w + 7.0) * exp(-1.7 * max(since(w, seaInk), 0.0)), scene.seaAt);
    c = sofar(c, waters, textureSampleLevel(seaFlat, smooth, seaIn, 0.0) * seaEnd, seaInk * seaEnd,
      textureSampleLevel(seaWet, smooth, seaUv, 0.0), w, 1.0 - pines.w);
    const pineInk = textureSampleLevel(pineDraft, smooth, pineUv, 0.0);
    const pineIn = within(vec2(abs(t.x), t.y) + sway + stray(t + 19.0) * 0.6 * exp(-1.7 * max(since(t, pineInk), 0.0)), scene.pineAt);
    c = sofar(c, pines, textureSampleLevel(pineFlat, smooth, pineIn, 0.0) * pineEnd, pineInk * pineEnd,
      textureSampleLevel(pineWet, smooth, pineUv, 0.0), t, 1.0);
  } else {
    c = over(over(c, waters), pines);
  }

  // The paint is thin, here more and there less, and white paper shines through it.
  c = mix(c, vec3(1.0), (0.05 + 0.2 * smoothstep(0.3, 0.75, cloud(at * 2.3 + 60.0))) * (1.0 - scene.night));

  // Paint settles in the hollows of the paper.
  const px = at * scene.scale / scene.view.y;
  const tooth = noise(px * 0.9) * 0.5 + noise(px * 0.37) * 0.5 - 0.5;
  const paint = 1.0 - min(c.x, min(c.y, c.z));
  c *= 1.0 - tooth * 0.22 * paint * (1.2 - paint);
  return vec4(c, 1.0);
}
