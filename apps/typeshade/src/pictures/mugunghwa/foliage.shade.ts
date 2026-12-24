"use typeshade";

// The stems and leaves of the mugunghwa, made as its flowers are: thin sheets of paint, which
// the petals then cover.

class Scene {
  // Half the size of the screen in the units of the picture, and its middle.
  half: vec2;
  middle: vec2;
  // Seconds since the first line, and a clock that never starts again.
  since: f32;
  time: f32;
  // How far the picture is pushed to one side by a drag.
  push: vec2;
  // 1 on a light ground, 0 on a dark one.
  light: f32;
}

class Part {
  // A stem: its first two points. A leaf: x and y of its foot, its direction, its length.
  a: vec4;
  // A stem: its last two points. A leaf: half its width, how it bends, and how much of one half shows,
  // as it is turned away.
  b: vec4;
  // Seconds: when it comes, and for a stem how long it grows, in z. y is 1 where a branch leaves the wood.
  when: vec4;
  // x is 0 for a stem and 1 for a leaf, y a number of its own.
  // A stem: z and w are half its width at both ends. A leaf: z how yellow it is, w how far in front.
  kind: vec4;
}

declare const scene: uniform<Scene>;
declare const parts: storage<array<Part>>;
// What each strip is: its part * 16384, + the number of the piece of its sheet.
declare const strips: storage<array<u32>>;

const ALONG: f32 = 24.0;
const ACROSS: f32 = 12.0;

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
function spring(t: f32, quick: f32): f32 {
  return t <= 0.0 ? 0.0 : 1.0 - exp(-4.4 * quick * t) * cos(7.6 * quick * t);
}

function turned(p: vec2, a: f32): vec2 {
  return vec2(p.x * cos(a) - p.y * sin(a), p.x * sin(a) + p.y * cos(a));
}

// Wind and a drag bend everything that is near the same way, more toward the top.
function swayed(p: vec2): vec2 {
  const high = max(p.y + 1.1, 0.0);
  const wind = vec2(sin(scene.time * 0.8 + p.x * 1.4 + p.y), 0.5 * sin(scene.time * 1.1 + p.x * 2.3)) * 0.012;
  return p + (wind + scene.push * 0.5) * high;
}

// Half the width of a leaf at b of its length, where its sheet is 1. It widens from a wedge, has a short
// lobe on each side that leans forward, and blunt teeth above its middle.
function leafForm(b: f32, lobe: f32): f32 {
  const low = 1.0 - clamp(b / 0.4, 0.0, 1.0);
  const s = clamp((b - 0.4) / 0.6, 0.0, 1.0);
  const dip = 0.4 * lobe * smoothstep(0.02, 0.2, s) * (1.0 - smoothstep(0.24, 0.75, s));
  return (1.0 - low * low) * (1.0 - s) * (1.0 + 0.55 * s) * (1.0 - dip) * 0.88;
}

function leafWide(b: f32, lobe: f32): f32 {
  const tooth = fract(b * 7.5 + 0.1);
  return leafForm(b, lobe) + 0.085 * tooth * smoothstep(1.0, 0.55, tooth) * smoothstep(0.38, 0.6, b) * smoothstep(1.0, 0.86, b);
}

// Half the width of a stem: knotty where the wood is old, and swollen where a branch leaves it.
function girth(k: Part, at: vec2, u: f32): f32 {
  const wide = mix(k.kind.z, k.kind.w, u);
  const old = smoothstep(0.008, 0.03, wide);
  const knots = 0.26 * (noise(at * 6.5 + 3.7) - 0.45) + 0.16 * (noise(at * 17.0) - 0.5);
  return wide * (1.0 + old * knots + k.when.y * 1.1 * exp(-3.5 * max(u, 0.0)));
}

// The place in the picture of the point (u, v) of a part: u runs from its foot, v goes from -1 to 1.
function place(k: Part, u: f32, v: f32): vec2 {
  const born = scene.since - k.when.x;
  if (k.kind.x < 0.5) {
    const r = 1.0 - u;
    const mid = k.a.xy * (r * r * r) + k.a.zw * (3.0 * r * r * u) + k.b.xy * (3.0 * r * u * u) + k.b.zw * (u * u * u);
    const way = (k.a.zw - k.a.xy) * (r * r) + (k.b.xy - k.a.zw) * (2.0 * r * u) + (k.b.zw - k.b.xy) * (u * u);
    return mid + vec2(-way.y, way.x) / max(length(way), 0.0001) * (girth(k, mid, u) * v);
  }
  const pop = max(spring(born, 1.0), 0.0);
  const bend = k.b.y + (1.0 - pop) * 1.6;
  const angle = k.a.z - bend * 0.5 + bend * u;
  const aim = k.a.z + bend * (u - 1.0) * 0.5;
  return k.a.xy + (vec2(cos(aim), sin(aim)) * (k.a.w * u) + vec2(-sin(angle), cos(angle)) * (k.b.x * v * (v * (k.kind.y - 0.5) > 0.0 ? k.b.z : 1.0))) * pop;
}

interface Mark {
  pos: builtin<"position">;
  // Along it from its foot, and across it.
  at: location<0, vec2>;
  world: location<1, vec2>;
  // Half its width, its length, how far it has sprung out.
  size: location<2, vec3>;
  kind: location<3, vec4>;
  // 1 where a branch leaves the wood.
  joint: location<4, f32>;
}

@vertex
export function partVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Mark {
  // Three cells of one of the rows of a sheet.
  const code = strips[ii];
  const k = parts[code / 16384];
  const number = code % 16384;
  const side = f32(vi % 2) * 2.0 - 1.0;
  const born = scene.since - k.when.x;
  const stem = k.kind.x < 0.5;
  const grown = clamp(born / max(k.when.z, 0.01), 0.0, 1.0);
  const u = (f32(number % 8) * 3.0 + f32(vi / 2)) / ALONG;
  const v = (f32(number / 8) + side * 0.5 + 0.5) / ACROSS * 2.0 - 1.0;
  const p = swayed(place(k, stem ? u * grown : u, v));
  const size = stem ? vec3(mix(k.kind.z, k.kind.w, u), length(k.b.zw - k.a.xy), 1.0) : vec3(k.b.x, k.a.w, spring(born, 1.0));
  return { pos: vec4(born <= 0.0 ? vec2(3.0) : (p - scene.middle) / scene.half, 0.5, 1.0), at: vec2(u, v), world: p, size: size, kind: k.kind, joint: k.when.y };
}

interface Shade {
  pos: builtin<"position">;
  at: location<0, vec2>;
  size: location<1, vec3>;
}

// The soft shade that a leaf throws on what has been painted before it.
@vertex
export function shadeVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Shade {
  const code = strips[ii];
  const k = parts[code / 16384];
  const number = code % 16384;
  const side = f32(vi % 2) * 2.0 - 1.0;
  const u = (f32(number % 8) * 3.0 + f32(vi / 2)) / ALONG;
  const v = ((f32(number / 8) + side * 0.5 + 0.5) / ACROSS * 2.0 - 1.0) * 1.25;
  const born = scene.since - k.when.x;
  const p = swayed(place(k, 0.05 + u * 1.02, v)) + vec2(0.02, -0.036);
  return { pos: vec4(born <= 0.0 ? vec2(3.0) : (p - scene.middle) / scene.half, 0.5, 1.0), at: vec2(u, v), size: vec3(k.b.x, k.a.w, k.kind.y) };
}

@fragment
export function shadeFs(at: location<0, vec2>, size: location<1, vec3>): vec4 {
  const lobe = 0.35 + 0.65 * speck(vec2(size.z * 57.0, 3.0));
  const y = abs(at.y);
  const b = (at.x - 0.15) / 0.85;
  const far = min((leafForm(b - 0.14 * lobe * y, lobe) - y) * size.x, b * size.y * 0.5);
  const a = smoothstep(-0.032, 0.045, far) * 0.5;
  return vec4(vec3(0.07, 0.12, 0.05) * a, a);
}

@fragment
export function partFs(at: location<0, vec2>, world: location<1, vec2>, size: location<2, vec3>, kind: location<3, vec4>, joint: location<4, f32>): vec4 {
  // The wash: thin, uneven, and lost at its edge.
  const own = kind.y * 57.0;
  // How far a point is from the rim of its leaf. The edge is as soft as one pixel, whatever the size.
  const y = abs(at.y);
  const b = (at.x - 0.15) / 0.85;
  const lobe = 0.35 + 0.65 * speck(vec2(own, 3.0));
  const pixel = clamp(length(vec2(dpdx(world.x), dpdy(world.x))), 0.0004, 0.01);
  const across = fwidth(at.y);
  const sideways = vec2(dpdx(at.y), -dpdy(at.y));
  const forward = vec2(dpdx(at.x), -dpdy(at.x));
  const far = min((leafWide(b - 0.14 * lobe * y, lobe) - y) * size.x, b * size.y * 0.5) + (cloud(at * vec2(24.0, 9.0) + own) - 0.5) * 0.003;
  const soft = clamp(fwidth(far) * 0.75, pixel, pixel * 3.0);
  const pool = cloud(at * vec2(4.0, 2.0) + own * 1.7);
  if (kind.x < 0.5) {
    // Everything is laid out by the place in the picture, so that no joint of its pieces shows.
    const along = dot(world, vec2(0.86, 0.51));
    const v = at.y;
    const old = smoothstep(0.012, 0.03, size.x);
    const bark = cloud(world * 9.0);
    // Round, lit from the upper left, with a little light from below on its dark side.
    const round = sqrt(max(1.0 - v * v, 0.0));
    let light = 0.5 + 0.42 * v + 0.26 * round + 0.16 * smoothstep(-0.7, -1.0, v);
    // Furrows that open and close, each with a lit lip.
    const w = v * (1.4 + size.x * 42.0) + (bark - 0.5) * 1.1;
    const groove = 1.0 - abs(noise(vec2(w, along * 5.0)) * 2.0 - 1.0);
    const lip = 1.0 - abs(noise(vec2(w + 0.16, along * 5.0)) * 2.0 - 1.0);
    const crack = smoothstep(0.8, 0.97, groove);
    light = light * (1.0 - 0.5 * crack * old) + 0.13 * smoothstep(0.8, 0.97, lip) * (1.0 - crack) * old;
    light = light * (0.84 + 0.32 * noise(vec2(w * 2.7, along * 26.0)));
    // Pores: short pale dashes across the wood.
    const grid = vec2(along * 34.0, v * (1.0 + size.x * 46.0));
    const home = floor(grid);
    const pore = (fract(grid) - 0.5 - (vec2(speck(home), speck(home + 5.0)) - 0.5) * 0.5) * vec2(5.0, 2.3);
    const dash = smoothstep(1.0, 0.4, dot(pore, pore)) * step(0.8, speck(home + 9.0)) * round;
    // Now and then a knot, where a branch once was.
    const spot = floor(along * 2.6);
    const middle = vec2((spot + 0.35 + 0.3 * speck(vec2(spot, 2.0))) / 2.6, (speck(vec2(spot, 4.0)) - 0.5) * 0.9);
    const knot = length(vec2((along - middle.x) / 0.036, (v - middle.y) * size.x / 0.02));
    const has = step(0.45, speck(vec2(spot, 8.0))) * smoothstep(0.03, 0.045, size.x);
    const rings = (0.5 + 0.5 * cos(knot * 9.0)) * smoothstep(1.25, 0.7, knot);
    light = light * (1.0 - has * (0.45 * smoothstep(0.55, 0.2, knot) + 0.3 * rings)) + has * 0.16 * smoothstep(0.35, 0.0, abs(knot - 1.15)) * (0.5 + 0.5 * v);
    // Old bark is grey brown with a breath of green on top, young wood is green and red where the sun is.
    const grey = mix(mix(vec3(0.44, 0.36, 0.32), vec3(0.72, 0.65, 0.58), bark), vec3(0.6, 0.64, 0.46), 0.35 * smoothstep(0.55, 0.8, cloud(world * 5.0 + 9.0)) * smoothstep(-0.2, 0.6, v));
    const shoot = mix(vec3(0.44, 0.6, 0.3), vec3(0.62, 0.44, 0.34), smoothstep(0.0, 0.9, v) * 0.6);
    // Shade lies in the fork.
    const fork = joint * smoothstep(0.1, 0.35, at.x) * smoothstep(0.85, 0.35, at.x) * smoothstep(0.012, 0.02, size.x);
    const c = (mix(shoot, grey, smoothstep(0.006, 0.014, size.x)) + vec3(0.2, 0.17, 0.12) * dash * old) * light * 1.12 * (1.0 - 0.35 * fork) * mix(0.62, 1.0, scene.light);
    const a = smoothstep(0.0, max(0.16 + 0.1 * bark, across * 1.5), 1.0 - abs(v)) * 0.96 * mix(1.0, smoothstep(0.1, 0.55, at.x), joint);
    return vec4(c * a, a);
  }
  // A sheet of paint like that of a petal: it hides what lies behind it and lets the ground through.
  const body = smoothstep(-0.5 * soft, soft, far);
  // Paint gathers where the wash dries last.
  const edge = body * smoothstep(0.045, 0.012, far);
  // The side veins. Between two of them the leaf swells a little, and a
  // net of fine veins joins them.
  const run = clamp(y / max(leafForm(b - 0.08 * lobe * y, lobe), 0.02), 0.0, 1.0);
  const bent = run ** 1.4;
  const from = (b - 0.36 * bent) / (1.0 - 0.2 * bent);
  const cell = (from + 0.06) / 0.135 - 0.5 - (at.y > 0.0 ? 0.25 : 0.0);
  const f = fract(cell);
  const inner = smoothstep(-0.7, -0.3, cell) * smoothstep(5.1, 4.2, cell) * smoothstep(1.0, 0.8, run);
  const vein = smoothstep(0.075, 0.015, min(f, 1.0 - f)) * inner * (1.0 - 0.55 * run);
  // The lowest pair is as strong as the middle vein: three veins part at the foot of the leaf.
  const main = smoothstep(0.11, 0.03, abs(cell)) * smoothstep(1.0, 0.75, run);
  const swell = (0.5 - abs(f - 0.45)) * 0.5 + (f - 0.5) * (at.y > 0.0 ? -0.45 : 0.45);
  const wobble = noise(vec2(cell * 3.0, run * 9.0) + own) * 1.6;
  const net = smoothstep(0.13, 0.02, abs(fract(run * 9.0 + wobble + floor(cell) * 0.37) - 0.5)) * smoothstep(0.0, 0.2, min(f, 1.0 - f)) * inner;
  const bands = cloud(vec2((b - y * 0.3) * 13.0, at.y * 1.4) + own);
  // What lies behind is darker, and the leaf is dark where the others spring from.
  const back = (1.0 - kind.w) * 0.34 + 0.22 * smoothstep(0.4, 0.0, b);
  const turned_away = at.y * (kind.y - 0.5) > 0.0 ? 0.86 : 1.0;
  // The leaf is folded along its middle, bends down to its rim and its tip, and swells between its veins.
  const lean = at.y * 1.3 - clamp(at.y * 9.0, -1.0, 1.0) * 0.42;
  const curl = (b - 0.35) * 0.8 + (f - 0.5) * 0.5 * inner;
  const tilt = sideways / max(length(sideways), 0.000001) * lean + forward / max(length(forward), 0.000001) * curl;
  const facing = normalize(vec3(tilt, 1.0));
  // The same light as on the flowers.
  const sun = normalize(vec3(-0.45, 0.6, 0.66));
  const lambert = max(dot(facing, sun), 0.0);
  const light = turned_away * (1.0 - back) * (0.56 + 0.6 * lambert) * (0.82 + 0.3 * pool) * (0.92 + 0.16 * bands);
  const deep = mix(vec3(0.2, 0.43, 0.24), vec3(0.3, 0.47, 0.19), kind.z);
  const pale = mix(vec3(0.58, 0.77, 0.47), vec3(0.72, 0.83, 0.43), kind.z);
  // Deep at the foot and along the middle, paler to the rim.
  const flesh = mix(deep, pale, clamp(b * 0.35 + y * 0.45 + (pool - 0.5) * 0.7, 0.0, 1.0));
  // Where the leaf turns from the light, the light comes through it, and its veins are dark in it.
  const through = smoothstep(0.92, 0.45, lambert) * (1.0 - 1.9 * back) * (0.55 + 0.45 * run) * (1.0 - 0.45 * max(vein, main)) * (1.0 - 0.2 * net);
  const ink = mix(flesh * (0.94 + 0.3 * swell * inner - 0.07 * net), mix(flesh, vec3(0.76, 0.86, 0.55), 0.45), max(vein, main) * 0.5);
  // The middle vein is a line left pale.
  const rib = smoothstep(0.007, 0.001, y * size.x) * smoothstep(0.95, 0.3, b) * 0.35;
  // A leaf has a skin of wax, so the sky glides over it.
  const gloss = max(dot(facing, normalize(sun + vec3(0.0, 0.0, 1.0))), 0.0) ** 22.0 * (0.4 + 0.6 * pool) * (1.0 - back);
  const face = mix(ink, vec3(0.86, 0.94, 0.86), gloss * 0.2);
  const shone = face * light * 1.12 + vec3(0.42, 0.56, 0.08) * max(through, 0.0) * 0.62;
  const lit = mix(shone * 0.8, mix(face * face, shone * 1.06, clamp(0.35 + light, 0.0, 1.0)), scene.light);
  const strength = mix(0.6 + 0.34 * pool, 0.76 + 0.24 * pool, scene.light) + 0.1 * edge - rib * 0.3;
  const ground = mix(vec3(0.078), vec3(1.0), scene.light);
  const stalk = smoothstep(0.006, 0.001, y * size.x) * step(b, 0.05) * smoothstep(0.0, 0.06, at.x) * 0.85;
  const cover = max(body * 0.97, stalk);
  // The stalk is red where the sun is on it.
  const paint = mix(mix(ground, lit, clamp(strength, 0.0, 1.0)), vec3(0.62, 0.42, 0.3) * mix(0.6, 1.0, scene.light), smoothstep(0.06, -0.08, b) * 0.55);
  return vec4(paint * cover, cover);
}
