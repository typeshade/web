"use typeshade";

// Four attractors pull the particles in, and each also spins them about its own axis. Two warm
// ones and two cool ones wind their streams into each other, as the red and the blue of a taegeuk
// do. Nothing draws that shape: the eye completes it. A genetic algorithm that scored the likeness
// to a taegeuk, and then a person's choices, set the numbers below. A particle lives for a moment
// and then starts again where it was born, so the storm keeps its shape and never settles. The
// reader's pointer pulls too.
//
// On a dark page the same particles draw a mugunghwa, the national flower of Korea, instead. Each
// one runs out from the heart along a vein of one of five petals, and the furled bud opens.

class World {
  // xyz is where the pointer is, w how hard it pulls.
  pointer: vec4;
  view: vec2;
  center: vec2;
  scale: f32;
  dt: f32;
  yaw: f32;
  tilt: f32;
  time: f32;
  // 1 draws the flower, 0 the storm.
  flower: f32;
  // 0 is the bud, 1 the open flower.
  bloom: f32;
  // Seconds since one picture began to turn into the other, and seconds in this step.
  since: f32;
  real: f32;
}

declare const world: uniform<World>;
// Two entries for each particle: its position and age, then its velocity.
declare const particles: storage<array<vec4>, "read_write">;
declare const points: storage<array<vec4>>;

const PULL: f32 = 6.1;
const SPIN: f32 = 3.522;
const TOP_SPEED: f32 = 8.0;
const SOFT: f32 = 0.08;
const EYE: f32 = 7.0;
const LIFE: f32 = 0.8;
const FLOWER_LIFE: f32 = 1.155;

function hash(n: u32): f32 {
  return fract(sin(f32(n) * 12.9898) * 43758.545);
}

function lifetime(): f32 {
  return world.flower > 0.5 ? FLOWER_LIFE : LIFE;
}

function weight(id: u32): f32 {
  return 0.25 + hash(id * 7) * 0.75;
}

function birthplace(id: u32): vec3 {
  const at = vec3(hash(id * 7 + 1), hash(id * 7 + 2), hash(id * 7 + 3)) - 0.5;
  return at * vec3(4.394, 4.375, 2.295);
}

function push(id: u32): vec3 {
  return (vec3(hash(id * 7 + 4), hash(id * 7 + 5), hash(id * 7 + 6)) - 0.5) * 0.5;
}

// Where the four attractors are. They wander a little, so the storm keeps changing.
function drift(): vec3 {
  const t = world.time;
  return vec3(sin(t * 0.31), sin(t * 0.43), cos(t * 0.37)) * 0.18;
}

function left(): vec3 {
  return vec3(-0.284, 0.475, -0.442) + drift();
}

function right(): vec3 {
  return vec3(1.119, 0.169, -0.641) - drift().yzx;
}

function top(): vec3 {
  return vec3(0.538, 0.72, 0.153) + drift().zxy;
}

function bottom(): vec3 {
  return vec3(0.322, -0.764, 1.816) - drift().zxy;
}

function closeness(p: vec3, at: vec3): f32 {
  const to = at - p;
  return 1.0 / (dot(to, to) + 0.4);
}

// How much of the pull on a particle comes from the left and the top attractor, 0 to 1.
function warmth(p: vec3): f32 {
  const warm = closeness(p, left()) * 1.025 + closeness(p, top()) * 1.189;
  const cool = closeness(p, right()) * 1.595 + closeness(p, bottom()) * 1.311;
  return warm / (warm + cool);
}

// What one attractor does to a particle: a pull, and a turn about the attractor's axis.
function force(p: vec3, at: vec3, axis: vec3): vec3 {
  const to = at - p;
  const r2 = dot(to, to) + SOFT;
  const strength = PULL / r2;
  return to * (strength / sqrt(r2)) + cross(axis * (strength * SPIN), to);
}

const PETAL: f32 = 2.12;

// These numbers, and the ones of the petals below, are a person's choice among the children of a
// genetic algorithm.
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
function opened(k: f32, r: f32): f32 {
  return smoothstep(0.0, 1.0, world.bloom * 1.6 - 0.02 - k * 0.07 - (1.0 - min(r, 1.0)) * 0.3);
}

function vein(id: u32, age: f32): vec3 {
  const r = max(reach(id, age), 0.0);
  const stray = vec3(hash(id * 7 + 3), hash(id * 7 + 4), hash(id * 7 + 5)) - 0.5;
  if (stamen(id)) {
    const tall = r * 1.031 * smoothstep(0.35, 1.0, world.bloom);
    return lean(vec3(stray.xy * (0.108 + 0.216 * r), tall));
  }
  const u = across(id);
  const k = f32(id % 5);
  const sway = sin(world.time * 0.5 + k * 1.9) * 0.05;
  const open = 0.284 + 0.427 * smoothstep(0.0, 0.6, r);
  const bud = 1.0 - opened(k, r);
  const furl = bud * (r * 2.6 + 0.3);
  const angle = 1.5708 + k * 1.256637 + u * open + r * r * 0.124 + sway * r - furl;
  const ruffle = sin(u * 6.533 + k * 2.3 + world.time * 0.7) * 0.013;
  const far = PETAL * r * (1.0 - abs(u) ** 3.0 * 0.282 + ruffle * r);
  const dish = (0.95 + ruffle * 3.0) * r * r + u * r * 0.28;
  const cup = mix(dish, r * 2.1, bud) - 0.45;
  // The bud is a narrow column that closes at its tip.
  const column = PETAL * 0.17 * sin(3.1416 * min(0.14 + r * 0.8, 1.0));
  const wide = mix(far, column, bud);
  const loose = hash(id * 7 + 4) > 0.817 ? 0.653 : 0.12;
  const off = stray * (loose * (0.3 + r) * (1.0 - bud * 0.8));
  return lean(vec3(cos(angle) * wide, sin(angle) * wide, cup)) + off;
}

// The heart is crimson and runs out along the veins into rose, lilac and a pale rim.
function petalInk(id: u32, r: f32): vec3 {
  if (stamen(id)) {
    return mix(vec3(1.0, 0.72, 0.34), vec3(1.0, 0.95, 0.72), r);
  }
  const bleed = r + (hash(id * 7 + 5) - 0.5) * 0.2 + abs(across(id)) * 0.12;
  const heart = mix(vec3(0.95, 0.02, 0.16), vec3(1.0, 0.16, 0.5), smoothstep(0.16, 0.4, bleed));
  const rose = vec3(0.883, 0.268, 0.602);
  const petal = mix(rose, vec3(0.911, 0.62, 0.909), smoothstep(0.5, 1.05, bleed));
  return mix(heart, petal, smoothstep(0.28, 0.56, bleed));
}

function home(id: u32, age: f32): vec3 {
  return world.flower > 0.5 ? vein(id, age) : birthplace(id);
}

@compute([64])
export function seed(gid: builtin<"global_invocation_id">): void {
  if (gid.x >= u32(particles.length) / 2) {
    return;
  }
  const age = fract(f32(gid.x) * 0.618034);
  particles[gid.x * 2] = vec4(home(gid.x, age), age);
  particles[gid.x * 2 + 1] = vec4(push(gid.x), 0.0);
}

// The share of the way to its new place that a particle covers in this step, after a change of
// picture. Each one leaves at its own moment within a tenth of a second, starts at full speed and
// slows as it arrives. The bud gathers in about four tenths. The burst lets go after two, before
// the particles arrive, and the attractors take them over in mid flight.
function flight(id: u32): f32 {
  const late = hash(id * 7 + 5) * 0.1;
  const end = world.flower > 0.5 ? 0.45 : 0.1;
  const going =
    smoothstep(late, late + 0.05, world.since) * (1.0 - smoothstep(end, end + 0.2, world.since));
  return 1.0 - exp(-14.0 * going * world.real);
}

// The way to a place, bent about the line of sight, so the particles arrive in a spiral.
function arc(way: vec3): vec3 {
  return way + vec3(-way.y, way.x, 0.0) * 0.55;
}

@compute([64])
export function step(gid: builtin<"global_invocation_id">): void {
  if (gid.x >= u32(particles.length) / 2) {
    return;
  }
  const at = particles[gid.x * 2].xyz;
  const age = particles[gid.x * 2].w + world.dt / lifetime();
  if (age >= 1.0) {
    particles[gid.x * 2] = vec4(home(gid.x, 0.0), 0.0);
    particles[gid.x * 2 + 1] = vec4(push(gid.x), 0.0);
    return;
  }
  let a = force(at, left(), normalize(vec3(0.951, 0.535, -1.0))) * 1.025;
  a += force(at, right(), normalize(vec3(-0.474, 0.903, -0.955))) * 1.595;
  a += force(at, top(), normalize(vec3(0.379, -0.155, -0.283))) * 1.189;
  a += force(at, bottom(), normalize(vec3(-1.0, -1.0, -1.0))) * 1.311;
  const to = world.pointer.xyz - at;
  const r2 = dot(to, to) + SOFT;
  a += to * (world.pointer.w / (r2 * sqrt(r2)));
  if (world.flower > 0.5) {
    const now = vein(gid.x, age);
    const next = vein(gid.x, age + world.dt / lifetime());
    const pulled = to * (min(world.pointer.w / (r2 * sqrt(r2)), 12.0) * 0.12);
    const settle = 7.0 * smoothstep(0.35, 0.7, world.since);
    const go =
      (next - now) / world.dt
      + (now - at) * settle
      + arc(now - at) * (flight(gid.x) / world.dt)
      + pulled;
    particles[gid.x * 2] = vec4(at + go * world.dt, age);
    particles[gid.x * 2 + 1] = vec4(go, 0.0);
    return;
  }
  // A particle that gets far away is drawn back.
  a -= at * (max(length(at) - 2.6, 0.0) * 2.0);
  let vel = particles[gid.x * 2 + 1].xyz + a * (world.dt * weight(gid.x));
  vel *= 0.9 ** (world.dt * 100.0);
  const speed = length(vel);
  if (speed > TOP_SPEED) {
    vel *= TOP_SPEED / speed;
  }
  // The petals burst apart: each particle flies to the place where the storm gives birth to it.
  const burst = arc(birthplace(gid.x) - at) * flight(gid.x);
  particles[gid.x * 2] = vec4(at + vel * world.dt + burst, age);
  particles[gid.x * 2 + 1] = vec4(vel + burst / world.dt * 0.25, 0.0);
}

// Turns the scene about the upright axis, tilts it and applies perspective. z is the magnification.
function project(p: vec3): vec3 {
  const c = cos(world.yaw);
  const s = sin(world.yaw);
  const back = c * p.z - s * p.x;
  const up = cos(world.tilt) * p.y - sin(world.tilt) * back;
  const depth = sin(world.tilt) * p.y + cos(world.tilt) * back;
  const near = EYE / (EYE - depth);
  return vec3((c * p.x + s * p.z) * near, up * near, near);
}

interface Dot {
  pos: builtin<"position">;
  corner: location<0, vec2>;
  tint: location<1, vec3>;
}

@vertex
export function particleVs(
  vi: builtin<"vertex_index">,
  ii: builtin<"instance_index">,
): Dot {
  const body = points[ii * 2];
  const vel = points[ii * 2 + 1].xyz;
  const corner = vec2(f32(vi % 2) * 2.0 - 1.0, f32(vi / 2) * 2.0 - 1.0);
  // The colour runs from blue through violet and rose to gold. Speed warms it, and so does being
  // nearer to the left and the top attractor, so the two streams differ without a border.
  const fast = clamp(length(vel) / 3.6, 0.0, 1.0);
  const heat = clamp(fast * 0.532 + warmth(body.xyz) * 0.841 - 0.5, -0.25, 1.0);
  const low = mix(vec3(0.3, 0.12, 1.0), vec3(1.0, 0.24, 0.5), clamp(heat * 2.0, 0.0, 1.0));
  const high = mix(low, vec3(1.0, 0.76, 0.36), clamp(heat * 2.0 - 1.0, 0.0, 1.0));
  // The colours cross in 0.3 seconds, the time that the ground takes.
  const turned = 1.0 - (1.0 - clamp(world.since / 0.3, 0.0, 1.0)) ** 3.0;
  const flower = world.flower > 0.5 ? turned : 1.0 - turned;
  const r = reach(ii, body.w);
  const storm = mix(high, vec3(0.06, 0.3, 1.0), clamp(heat * -4.0, 0.0, 1.0));
  const tint = mix(storm, petalInk(ii, r), flower);
  // It comes and goes without a jump.
  const life = smoothstep(0.0, 0.2, body.w) * (1.0 - smoothstep(0.7, 1.0, body.w));
  // Particles born near the edge are faint, so the storm has no outline, and so are slow ones.
  const from = birthplace(ii) / vec3(2.197, 2.188, 1.147);
  const inside = 1.0 - smoothstep(0.7, 1.3, length(from.xy)) * 0.8;
  const moving = 0.4 + 0.6 * smoothstep(0.1, 0.8, length(vel));
  const rim = 0.34 + 0.09 * smoothstep(0.4, 1.0, abs(across(ii)));
  // The furled petals hide the stamens until the flower has opened half way.
  const show = 0.68 * smoothstep(0.5, 0.8, world.bloom);
  // The bud holds as many particles in less room, so each gives less light.
  const spread = 0.12 + 0.88 * opened(f32(ii % 5), r) ** 1.5;
  const ends = smoothstep(0.0, 0.08, r) * (1.0 - smoothstep(0.95, 1.05, r));
  // A large screen spreads the strokes out, so each gives more light. 270 pixels a unit is the
  // size at which the flower was chosen.
  const gain = clamp(world.scale / world.view.y * 0.0089, 1.0, 1.8) ** 2.0;
  const petal = spread * ends * gain * (stamen(ii) ? show : rim);
  const here = project(body.xyz);
  const before = project(body.xyz - vel * world.dt);
  // A nearer particle is larger and brighter, which shows the depth.
  const wide = mix(0.564, 0.55, flower) + weight(ii) ** 2.0 * mix(0.978, 0.237, flower);
  const size = world.view.y * wide * here.z;
  // The quad covers the way the particle came in this step, so the tails join into its path.
  const move = (here.xy - before.xy) * world.scale;
  const travel = length(move);
  const along = travel > 0.00001 ? move / travel : vec2(1.0, 0.0);
  const across = vec2(-along.y, along.x);
  const reach = along * (corner.x * (travel * 0.5 + size)) - move * 0.5;
  const local = reach + across * (corner.y * size);
  const head = vec2(here.x / world.view.x, here.y) * world.scale + world.center;
  return {
    pos: vec4(head + vec2(local.x / world.view.x, local.y), 0.0, 1.0),
    corner: corner,
    tint: tint * (world.dt * 50.0 * life * mix(inside * moving, petal, flower) * here.z * here.z),
  };
}

@fragment
export function particleFs(
  corner: location<0, vec2>,
  tint: location<1, vec3>,
): vec4 {
  const glow = (1.0 - corner.y * corner.y) * (1.0 - abs(corner.x) ** 8.0);
  return vec4(tint * glow * 0.3, 1.0);
}
