"use typeshade";

// Mugunghwa, the national flower of Korea, in full bloom. Each flower is five thin sheets of paint, and
// over them a cloud of particles that run out from the heart along the veins. The furled buds open one
// after the other. The numbers of the flower are a person's choice among the children of a genetic
// algorithm.

class World {
  // xy is where the pointer is on the screen, in units of its height, z how hard it pulls.
  pointer: vec4;
  view: vec2;
  // The place in the middle of the screen and how much is it enlarged.
  look: vec3;
  dt: f32;
  time: f32;
  real: f32;
}

class Seat {
  // Where the flower is, how large one of its units is, and its turn in the plane of the picture.
  place: vec4;
  // How far it is turned about the upright axis and tilted, how far it has opened, and its hue.
  pose: vec4;
  // x is how much light a particle gives here, y how much of the flower has appeared, z is 1 on a
  // light ground.
  give: vec4;
}

declare const world: uniform<World>;
declare const seats: storage<array<Seat>>;
// The flower of each particle * 65536, and the particle's number in it.
declare const owners: storage<array<u32>>;
// Two entries for each particle: its position and age, then its velocity.
declare const particles: storage<array<vec4>, "read_write">;
declare const points: storage<array<vec4>>;

const SOFT: f32 = 0.1191;
const EYE: f32 = 7.0;
const FLOWER_LIFE: f32 = 1.155;
// How long a path stays in the picture, in simulated seconds.
const TAIL: f32 = 0.14;

function hash(n: u32): f32 {
  return fract(sin(f32(n) * 12.9898) * 43758.545);
}

function weight(id: u32): f32 {
  return 0.25 + hash(id * 7) * 0.75;
}

const PETAL: f32 = 2.12;

function stamen(id: u32): boolean {
  return id % 14 === 0;
}

// How far along its vein a particle is: 0 in the heart of the flower, 1 at the rim.
function reach(id: u32, age: f32): f32 {
  return hash(id * 7 + 1) * 1.25 - 0.4 + age * (0.4 + hash(id * 7 + 6) * 0.31);
}

// Across the petal, -1 to 1. More particles gather on one side, where a petal lies on the next.
function across(id: u32): f32 {
  return 1.0 - 2.0 * hash(id * 7 + 2) ** 1.2;
}

function lean(p: vec3): vec3 {
  const y = p.y * 0.858 + p.z * 0.514;
  const z = p.z * 0.858 - p.y * 0.514;
  return vec3(p.x * 0.774 - z * 0.633, y, z * 0.774 + p.x * 0.633);
}

// How far a petal has opened at the distance r from the heart, 0 to 1. The petals follow each
// other. The tips turn out first, so the furled column becomes a trumpet and then a flat flower.
function opened(s: Seat, k: f32, r: f32): f32 {
  return smoothstep(0.0, 1.0, s.pose.z * 1.6 - 0.02 - k * 0.07 - (1.0 - min(r, 1.0)) * 0.3);
}

// A point of a sepal. In a bud it hugs the petals, and it folds back as they open.
function cupped(s: Seat, k: f32, u: f32, r: f32): vec3 {
  const loose = smoothstep(0.1, 0.8, s.pose.z);
  const angle = 1.5708 + k * 1.256637 + u * 0.62 * (1.0 - r * 0.55);
  const round = PETAL * mix(0.235, 0.2, loose) * sin(3.1416 * min(0.06 + r * 0.45, 1.0)) * (1.0 + loose * 0.25 * r);
  return lean(vec3(cos(angle) * round, sin(angle) * round, r * mix(1.08, 0.35, loose) - mix(0.62, 0.5, loose)));
}

// One particle in nine runs up a sepal. An open flower hides them.
function calyx(id: u32): boolean {
  return id % 9 === 4 && !stamen(id);
}

function vein(s: Seat, id: u32, age: f32): vec3 {
  const r = max(reach(id, age), 0.0);
  const stray = vec3(hash(id * 7 + 3), hash(id * 7 + 4), hash(id * 7 + 5)) - 0.5;
  if (stamen(id)) {
    const tall = r * 1.031 * smoothstep(0.35, 1.0, s.pose.z);
    return lean(vec3(stray.xy * (0.108 + 0.216 * r), tall));
  }
  const u = across(id);
  const k = f32(id % 5);
  if (calyx(id)) {
    const up = clamp(r, 0.0, 1.0);
    return cupped(s, k + 0.5, u * (1.0 - up * 0.75), up) + stray * 0.03;
  }
  const sway = sin(world.time * 0.5 + k * 1.9) * 0.05;
  const open = 0.284 + 0.427 * smoothstep(0.0, 0.6, r);
  const bud = 1.0 - opened(s, k, r);
  const furl = bud * (r * 2.6 + 0.3);
  const angle = 1.5708 + k * 1.256637 + u * open + r * r * 0.124 + sway * r - furl;
  const ruffle = sin(u * 6.533 + k * 2.3 + world.time * 0.7) * 0.02 + sin(u * 15.0 + k * 4.1 - world.time * 0.4) * 0.009 * r;
  const far = PETAL * r * (1.0 - abs(u) ** 3.0 * 0.282 + ruffle * r);
  const dish = (0.95 + ruffle * 3.0) * r * r + u * r * 0.28;
  const cup = mix(dish, r * 2.1, bud) - 0.45;
  // The bud is a narrow column that closes at its tip.
  const column = PETAL * 0.17 * sin(3.1416 * min(0.14 + r * 0.85, 1.0)) * smoothstep(-0.02, 0.1, r);
  const wide = mix(far, column, bud);
  // Only a few leave the petal, and not far.
  const loose = hash(id * 11 + 8) > 0.96 ? 0.34 : 0.12;
  const off = stray * (loose * (0.3 + r) * (1.0 - bud * 0.8));
  return lean(vec3(cos(angle) * wide, sin(angle) * wide, cup)) + off;
}

// The heart is crimson and runs out along the veins into rose, lilac and a pale rim.
function petalInk(s: Seat, id: u32, r: f32): vec3 {
  if (stamen(id)) {
    return mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.95, 0.72), r);
  }
  if (calyx(id)) {
    return mix(vec3(0.16, 0.42, 0.2), vec3(0.4, 0.62, 0.36), clamp(r * 0.6 + hash(id * 7 + 5) * 0.5, 0.0, 1.0));
  }
  const bleed = r + (hash(id * 7 + 5) - 0.5) * 0.2 + abs(across(id)) * 0.12;
  const heart = mix(vec3(0.95, 0.02, 0.16), vec3(1.0, 0.16, 0.5), smoothstep(0.16, 0.4, bleed));
  const rose = mix(vec3(0.883, 0.268, 0.602), vec3(0.8, 0.5, 0.86), s.pose.w);
  const petal = mix(rose, mix(vec3(0.911, 0.62, 0.909), vec3(0.8, 0.78, 0.96), s.pose.w), smoothstep(0.5, 1.05, bleed));
  return mix(heart, petal, smoothstep(0.28, 0.56, bleed));
}

@compute([64])
export function seed(gid: builtin<"global_invocation_id">): void {
  if (gid.x >= u32(particles.length) / 2) {
    return;
  }
  const id = owners[gid.x] % 65536;
  const age = fract(f32(id) * 0.618034);
  particles[gid.x * 2] = vec4(vein(seats[owners[gid.x] / 65536], id, age), age);
  particles[gid.x * 2 + 1] = vec4(0.0);
}

// From a place on the screen's plane through the middle of a flower back into the flower.
function within(s: Seat, q: vec2): vec3 {
  const at = (q - s.place.xy) / s.place.z;
  const p = vec2(at.x * cos(s.place.w) + at.y * sin(s.place.w), at.y * cos(s.place.w) - at.x * sin(s.place.w));
  const back = -sin(s.pose.y) * p.y;
  const c = cos(s.pose.x);
  const sn = sin(s.pose.x);
  return vec3(c * p.x - sn * back, cos(s.pose.y) * p.y, sn * p.x + c * back);
}

@compute([64])
export function step(gid: builtin<"global_invocation_id">): void {
  if (gid.x >= u32(particles.length) / 2) {
    return;
  }
  const id = owners[gid.x] % 65536;
  const s = seats[owners[gid.x] / 65536];
  const at = particles[gid.x * 2].xyz;
  const age = particles[gid.x * 2].w + world.dt / FLOWER_LIFE;
  if (age >= 1.0) {
    particles[gid.x * 2] = vec4(vein(s, id, 0.0), 0.0);
    particles[gid.x * 2 + 1] = vec4(0.0);
    return;
  }
  const to = within(s, world.pointer.xy) - at;
  const r2 = dot(to, to) + SOFT;
  const now = vein(s, id, age);
  const next = vein(s, id, age + world.dt / FLOWER_LIFE);
  const pulled = to * (min(world.pointer.z / (r2 * sqrt(r2)), 12.0) * 0.12);
  const go = (next - now) / world.dt + (now - at) * 11.0 + pulled;
  particles[gid.x * 2] = vec4(at + go * world.dt, age);
  particles[gid.x * 2 + 1] = vec4(go, 0.0);
}

// Turns the flower, tilts it and applies perspective. z is the magnification.
function project(s: Seat, p: vec3): vec3 {
  const c = cos(s.pose.x);
  const sn = sin(s.pose.x);
  const back = c * p.z - sn * p.x;
  const up = cos(s.pose.y) * p.y - sin(s.pose.y) * back;
  const depth = sin(s.pose.y) * p.y + cos(s.pose.y) * back;
  const near = EYE / (EYE - depth);
  const q = vec2((c * p.x + sn * p.z) * near, up * near);
  return vec3(q.x * cos(s.place.w) - q.y * sin(s.place.w), q.x * sin(s.place.w) + q.y * cos(s.place.w), near);
}

function onScreen(q: vec2): vec4 {
  const at = (q - world.look.xy) * world.look.z;
  return vec4(at.x / world.view.x, at.y, 0.0, 1.0);
}

// How far back a point of a flower lies, 0 to 1. near is its magnification. A later flower lies in
// front of an earlier one.
function depthOf(flower: u32, near: f32): f32 {
  const toward = clamp((EYE - EYE / near) / 8.0 + 0.5, 0.0, 1.0);
  return 1.0 - (f32(flower) + toward) / f32(seats.length);
}

interface Dot {
  pos: builtin<"position">;
  corner: location<0, vec2>;
  tint: location<1, vec3>;
}

@vertex
export function particleVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Dot {
  const id = owners[ii] % 65536;
  const s = seats[owners[ii] / 65536];
  const scale = s.place.z * world.look.z;
  const body = points[ii * 2];
  const vel = points[ii * 2 + 1].xyz;
  const corner = vec2(f32(vi % 2) * 2.0 - 1.0, f32(vi / 2) * 2.0 - 1.0);
  const r = reach(id, body.w);
  // It comes and goes without a jump.
  const life = smoothstep(0.0, 0.2, body.w) * (1.0 - smoothstep(0.7, 1.0, body.w));
  const rim = 0.34 + 0.09 * smoothstep(0.4, 1.0, abs(across(id)));
  // The furled petals hide the stamens until the flower has opened half way.
  const show = mix(0.4, 0.16, s.give.z) * smoothstep(0.5, 0.8, s.pose.z);
  // The bud holds as many particles in less room, so each gives less light.
  const spread = 0.12 + 0.88 * opened(s, f32(id % 5), r) ** 1.5;
  const ends = smoothstep(0.0, 0.08, r) * (1.0 - smoothstep(0.95, 1.05, r));
  const petal = spread * ends * s.give.x * s.give.y * (stamen(id) ? show : calyx(id) ? 2.6 * smoothstep(0.75, 0.3, s.pose.z) / max(spread, 0.1) * 0.4 : rim);
  const thread = stamen(id) || calyx(id) ? 1.0 : mix(0.4, 0.3, s.give.z) + 2.6 * hash(id * 7 + 9) ** 6.0;
  const here = project(s, body.xyz);
  const before = project(s, body.xyz - vel * world.dt);
  // A nearer particle is larger and brighter, which shows the depth.
  const wide = 0.55 + weight(id) ** 2.0 * 0.237;
  const size = world.view.y * wide * here.z * mix(1.0, world.look.z, 0.12);
  // The quad covers the way the particle came in this step, so the tails join into its path.
  const move = (here.xy - before.xy) * scale;
  const travel = length(move);
  const along = travel > 0.00001 ? move / travel : vec2(1.0, 0.0);
  const across = vec2(-along.y, along.x);
  const local = along * (corner.x * (travel * 0.5 + size)) - move * 0.5 + across * (corner.y * size);
  // The light that the frames of the path would have added up to.
  const frames = min(1.0 + 2.0 * size / max(travel, 0.00001), TAIL / world.dt);
  const fades = 1.0 - exp(-world.dt / TAIL);
  const load = max(1.0, frames * fades * 0.55);
  const head = onScreen(s.place.xy + here.xy * s.place.z);
  // The strokes of a petal stray about its sheet, so only another flower hides them.
  const back = stamen(id) ? depthOf(owners[ii] / 65536, here.z) : depthOf(owners[ii] / 65536, 100.0);
  return {
    pos: vec4(head.x + local.x / world.view.x, head.y + local.y, back, 1.0),
    corner: corner,
    tint: petalInk(s, id, r) * (world.dt * 50.0 * life * petal * thread * here.z * here.z * load),
  };
}

@fragment
export function particleFs(corner: location<0, vec2>, tint: location<1, vec3>): vec4 {
  const glow = (1.0 - corner.y * corner.y) * (1.0 - abs(corner.x) ** 8.0);
  return vec4(tint * glow * 0.3, 1.0);
}

// The petals under the strokes: five thin sheets of paint that open and turn with the flower.
const ALONG: u32 = 28;
const ACROSS: u32 = 20;

interface Sheet {
  pos: builtin<"position">;
  // x runs across the petal, -1 to 1, and y from the heart to the rim, 0 to 1.
  at: location<0, vec2>;
  petal: location<1, f32>;
  shade: location<2, f32>;
  // The hue of the flower, how much of it has appeared, and 1 on a light ground.
  mine: location<3, vec3>;
}

// A point of a petal. It is the path that vein() gives the strokes, without what makes them stray.
function sheet(s: Seat, k: f32, u: f32, r: f32): vec3 {
  const sway = sin(world.time * 0.5 + k * 1.9) * 0.05;
  // The petals overlap at their foot, so that nothing shows through the heart.
  const foot = mix(0.62, 0.8, s.give.z);
  const open = foot + (0.76 - foot) * smoothstep(0.0, 0.6, r);
  const bud = 1.0 - opened(s, k, r);
  const furl = bud * (r * 2.6 + 0.3);
  const angle = 1.5708 + k * 1.256637 + u * open + r * r * 0.124 + sway * r - furl;
  const ruffle = sin(u * 6.533 + k * 2.3 + world.time * 0.7) * 0.02 + sin(u * 15.0 + k * 4.1 - world.time * 0.4) * 0.009 * r;
  const far = PETAL * r * (1.0 - abs(u) ** 3.0 * 0.282 + ruffle * r);
  const dish = (0.95 + ruffle * 3.0) * r * r + u * r * 0.28;
  const cup = mix(dish, r * 2.1, bud) - 0.45;
  const column = PETAL * 0.17 * sin(3.1416 * min(0.14 + r * 0.85, 1.0)) * smoothstep(-0.02, 0.1, r);
  const wide = mix(far, column, bud);
  return lean(vec3(cos(angle) * wide, sin(angle) * wide, cup));
}

@vertex
export function petalVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Sheet {
  const cell = vi / 6;
  const turn = vi % 6;
  const right = turn == 1 || turn == 2 || turn == 4 ? 1.0 : 0.0;
  const up = turn == 2 || turn == 4 || turn == 5 ? 1.0 : 0.0;
  const u = (f32(cell % ACROSS) + right) / f32(ACROSS) * 2.0 - 1.0;
  const r = (f32(cell / ACROSS) + up) / f32(ALONG);
  const s = seats[ii / 5];
  const k = f32(ii % 5);
  const here = sheet(s, k, u, r);
  // How the sheet faces the reader gives it light and shade.
  const a = sheet(s, k, u + 0.02, r + 0.01) - sheet(s, k, u - 0.02, r + 0.01);
  const b = sheet(s, k, u, r + 0.03) - here;
  const n = cross(a, b);
  // The rim of a rolled petal is seen edge on, and would end in steps.
  const flat = n / max(length(n), 0.00001);
  const toward = abs(sin(s.pose.y) * flat.y + cos(s.pose.y) * (cos(s.pose.x) * flat.z - sin(s.pose.x) * flat.x));
  const soft = mix(1.0, smoothstep(0.02, 0.4, toward), smoothstep(0.35, 0.1, s.pose.z));
  const facing = dot(n, normalize(vec3(-0.45, 0.6, 0.66))) / max(length(n), 0.00001);
  const seen = project(s, here);
  const flower = onScreen(s.place.xy + seen.xy * s.place.z);
  return { pos: vec4(flower.xy, depthOf(ii / 5, seen.z), 1.0), at: vec2(u, r), petal: k + f32(ii / 5) * 3.0, shade: abs(facing), mine: vec3(s.pose.w, s.give.y * soft, s.give.z) };
}

function speck(p: vec2): f32 {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.545);
}

function stain(p: vec2): f32 {
  const i = floor(p);
  const f = fract(p);
  const e = f * f * (3.0 - 2.0 * f);
  const low = mix(speck(i), speck(i + vec2(1.0, 0.0)), e.x);
  const high = mix(speck(i + vec2(0.0, 1.0)), speck(i + vec2(1.0, 1.0)), e.x);
  return mix(low, high, e.y);
}

// The uneven rim of a petal: 0 in its heart, and there is no paint from 0.98 on.
function rimOf(at: vec2, petal: f32): f32 {
  const own = vec2(petal * 17.0, petal * 5.0);
  const fray = stain(vec2(at.x * 3.2, at.y * 1.5) + own) * 0.1 + stain(vec2(at.x * 11.0, at.y * 2.0) + own) * 0.03;
  return max(at.y + fray, abs(at.x) * 0.99 + fray * 0.4);
}

// Marks how far back the nearest petal lies, so that what is behind it does not show through.
@fragment
export function depthFs(at: location<0, vec2>, petal: location<1, f32>, mine: location<3, vec3>): vec4 {
  if (rimOf(at, petal) > 0.95 || mine.y < 0.5) {
    discard;
  }
  return vec4(0.0);
}

@fragment
export function petalFs(
  at: location<0, vec2>,
  petal: location<1, f32>,
  shade: location<2, f32>,
  mine: location<3, vec3>,
): vec4 {
  const own = vec2(petal * 17.0, petal * 5.0);
  // Water carried the paint about, so its strength and its edge are uneven.
  const pool = stain(at * vec2(2.2, 3.4) + own) * 0.65 + stain(at * vec2(6.0, 8.0) + own) * 0.35;
  const rim = rimOf(at, petal);
  const body = 1.0 - smoothstep(0.95, 0.98, rim);
  // Paint gathers where a wash dries last.
  const edge = smoothstep(0.84, 0.955, rim) * body;
  const ground = mix(vec3(0.078), vec3(1.0), mine.z);
  // Fine veins fan out from the heart.
  const veins = (stain(vec2(at.x * 24.0, at.y * 1.6) + own) * 0.55 + stain(vec2(at.x * 75.0, at.y * 2.2) + own) * 0.65) * smoothstep(0.12, 0.45, at.y);
  // The next petal lies on this one and throws its shade on it. The last lies on the first too.
  const k = petal - floor(petal / 3.0) * 3.0;
  const under = smoothstep(0.1, 0.95, at.x) * smoothstep(1.05, 0.5, at.y) * 0.42;
  // A soft fold runs up the middle.
  const fold = 0.12 * smoothstep(0.16, 0.0, abs(at.x + 0.06 * sin(k * 2.0 + at.y * 3.0))) * smoothstep(0.2, 0.5, at.y) * smoothstep(1.0, 0.75, at.y);
  // The red of the heart runs out in soft tongues.
  const tongue = stain(vec2(at.x * 7.0, petal * 3.0)) * 0.16 + stain(vec2(at.x * 19.0, petal * 5.0)) * 0.06 - 0.11;
  const bleed = at.y - tongue + (pool - 0.5) * 0.26 + abs(at.x) * 0.1;
  const heart = mix(vec3(0.8, 0.01, 0.12), vec3(0.95, 0.1, 0.42), smoothstep(0.14, 0.4, bleed));
  const pale = mix(mix(vec3(0.86, 0.26, 0.6), vec3(0.82, 0.56, 0.85), mine.x), mix(vec3(0.94, 0.63, 0.88), vec3(0.88, 0.86, 0.98), mine.x), smoothstep(0.5, 1.0, bleed));
  // Red lines run out of the heart along the veins, each to a length of its own.
  const line = stain(vec2(at.x * 34.0 + petal * 3.0, 1.7));
  const streak = smoothstep(0.52, 0.8, line) * smoothstep(0.45 + 0.4 * line, 0.2, at.y);
  // The thin rim lets the light through.
  const thin = smoothstep(0.72, 0.95, rim) * (1.0 - edge);
  const plain = mix(heart, pale, smoothstep(0.26, 0.58, bleed));
  const ink = mix(mix(plain, vec3(0.84, 0.04, 0.3), streak * 0.5), vec3(1.0, 0.8, 0.95), thin * 0.22);
  const light = (0.45 + 0.6 * shade) * (0.72 + 0.5 * pool) * (0.8 + 0.4 * veins) * (1.0 - under) * (1.0 - fold) + edge * 0.16;
  // On a light ground the shade of a petal is more of its own colour, not grey.
  const lit = mix(ink * light, ink * mix(ink * ink, vec3(1.04), clamp(light * 1.05, 0.0, 1.0)), mine.z);
  // The petal lets the ground shine through, but hides what lies behind it.
  const strength = mix(0.38 + 0.5 * pool + 0.14 * edge, 0.62 + 0.36 * pool + 0.1 * edge, mine.z);
  const cover = body * mine.y * smoothstep(0.0, 0.012, at.y) * 0.97;
  return vec4(mix(ground, lit, min(strength, 1.0)) * cover, cover);
}

// The shade of a flower on the leaves and the wood behind it.
interface Shade {
  pos: builtin<"position">;
  corner: location<0, vec2>;
  strength: location<1, f32>;
}

@vertex
export function shadeVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Shade {
  const s = seats[ii];
  const corner = vec2(f32(vi % 2) * 2.0 - 1.0, f32(vi / 2) * 2.0 - 1.0);
  const wide = s.place.z * (0.7 + 2.3 * s.pose.z);
  const at = s.place.xy + corner * wide + vec2(0.3, -0.42) * s.place.z * (0.3 + 0.7 * s.pose.z);
  return { pos: onScreen(at), corner: corner, strength: s.give.y * mix(0.6, 0.5, s.give.z) };
}

@fragment
export function shadeFs(corner: location<0, vec2>, strength: location<1, f32>): vec4 {
  const a = smoothstep(1.0, 0.45, length(corner)) * strength;
  return vec4(vec3(0.03, 0.09, 0.1) * a, a);
}

// The five sepals hold the bud. They are paint like the leaves, and an open flower hides them.
interface Sepal {
  pos: builtin<"position">;
  at: location<0, vec2>;
  tone: location<1, vec3>;
}

@vertex
export function sepalVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Sepal {
  const cell = vi / 6;
  const turn = vi % 6;
  const right = turn == 1 || turn == 2 || turn == 4 ? 1.0 : 0.0;
  const up = turn == 2 || turn == 4 || turn == 5 ? 1.0 : 0.0;
  const u = (f32(cell % 8) + right) / 8.0 * 2.0 - 1.0;
  const r = (f32(cell / 8) + up) / 14.0;
  const s = seats[ii / 5];
  const k = f32(ii % 5);
  const p = cupped(s, k + 0.5, u * 1.05, r);
  const angle = 1.5708 + (k + 0.5) * 1.256637 + u * 0.6;
  const out = lean(vec3(cos(angle), sin(angle), 0.1));
  const toward = sin(s.pose.y) * out.y + cos(s.pose.y) * (cos(s.pose.x) * out.z - sin(s.pose.x) * out.x);
  const seen = project(s, p);
  const near = smoothstep(0.12, 0.5, toward) * smoothstep(0.5, 0.36, s.pose.z) * s.give.y;
  return { pos: onScreen(s.place.xy + seen.xy * s.place.z), at: vec2(u, r), tone: vec3(near, 0.7 + 0.35 * max(toward, 0.0), s.give.z) };
}

@fragment
export function sepalFs(at: location<0, vec2>, tone: location<1, vec3>): vec4 {
  // Wide at its foot and drawn out to a point.
  const wide = (1.0 - at.y) ** 0.6 * (0.96 + 0.25 * at.y);
  const body = smoothstep(0.0, 0.14, wide - abs(at.x));
  const lines = stain(vec2(at.x * 9.0, at.y * 1.5));
  const c = mix(vec3(0.2, 0.42, 0.24), vec3(0.6, 0.76, 0.42), clamp(0.25 + at.y * 0.45 + (lines - 0.5) * 0.9, 0.0, 1.0)) * tone.y * mix(0.75, 1.1, tone.z);
  // A pale line up the middle of each, and darker where they meet.
  const rib = smoothstep(0.1, 0.02, abs(at.x)) * (1.0 - at.y) * 0.25;
  const seam = smoothstep(0.3, 0.05, wide - abs(at.x)) * 0.3;
  const a = body * tone.x * 0.94;
  return vec4(c * (1.0 + rib - seam) * a, a);
}

// The stamens are a cloud of fine points: some lie on the column, more hang about it as pollen, thicker
// toward its end, and a few make the five tips of the pistil.
interface Grain {
  pos: builtin<"position">;
  corner: location<0, vec2>;
  tint: location<1, vec4>;
}

@vertex
export function grainVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Grain {
  const each: u32 = 2000;
  const s = seats[ii / each];
  const id = ii % each;
  const seed = id + ii / each * 5003;
  const a = hash(seed * 3 + 1);
  const b = hash(seed * 5 + 2);
  const c = hash(seed * 7 + 4);
  const d = hash(seed * 11 + 6);
  const grown = smoothstep(0.4, 1.0, s.pose.z);
  // Every point drifts a little about its place.
  const t = world.time * (0.5 + 0.7 * d) + a * 40.0;
  let h = a;
  let out = 0.055 * sqrt(b) * (1.2 - 0.5 * a);
  let turn = c * 6.2832;
  let tint = mix(vec3(0.99, 0.86, 0.6), vec3(1.0, 0.95, 0.78), d);
  let size = 0.011 + 0.006 * d;
  let strength = 0.7;
  if (id % 100 > 96) {
    h = 1.05 + 0.05 * b;
    turn = floor(c * 5.0) * 1.2566 + 0.4 + (d - 0.5) * 0.25;
    out = 0.075 + 0.03 * a;
    tint = vec3(1.0, 0.9, 0.74);
    size = 0.012;
    strength = 0.9;
  } else if (id % 100 > 24) {
    // Pollen: a soft cloud, densest at a short way from the column.
    h = 0.3 + 0.72 * a ** 0.8;
    out = 0.07 + 0.15 * b * (0.45 + 0.55 * d) * (1.15 - 0.3 * h);
    tint = mix(vec3(0.93, 0.55, 0.1), vec3(1.0, 0.86, 0.36), clamp(c * 0.55 + d * 0.5, 0.0, 1.0));
    size = 0.009 + 0.009 * d * d;
    strength = 0.92;
  }
  // They come loose one after the other as the flower opens.
  const free = smoothstep(h * 0.4, h * 0.4 + 0.55, grown);
  const place = vec3(cos(turn) * out * free + 0.008 * sin(t), sin(turn) * out * free + 0.008 * cos(t * 1.3), -0.4 + 1.3 * h * grown);
  const here = project(s, lean(place));
  const corner = vec2(f32(vi % 2) * 2.0 - 1.0, f32(vi / 2) * 2.0 - 1.0);
  // It is never smaller than about a pixel, but then it is fainter.
  const least = 0.36 * world.view.y / world.look.z;
  const wide = size * s.place.z * here.z;
  const seen = strength * s.give.y * free * min(wide / least, 1.0) * smoothstep(0.02, 0.16, h);
  const at = onScreen(s.place.xy + here.xy * s.place.z + corner * max(wide, least));
  const back = depthOf(ii / each, here.z);
  return { pos: vec4(at.xy, back, 1.0), corner: corner, tint: vec4(mix(vec3(0.9, 0.24, 0.3), tint, smoothstep(0.02, 0.36, h)) * mix(1.0, 0.97, s.give.z), seen) };
}

@fragment
export function grainFs(corner: location<0, vec2>, tint: location<1, vec4>): vec4 {
  const a = smoothstep(1.0, 0.35, dot(corner, corner)) * tint.w;
  return vec4(tint.xyz * a, a);
}
