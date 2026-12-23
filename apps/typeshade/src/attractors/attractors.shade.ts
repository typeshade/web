"use typeshade";

// Four attractors pull the particles in, and each also spins them about its own axis. Two warm
// ones and two cool ones wind their streams into each other, as the red and the blue of a taegeuk
// do. Nothing draws that shape: the eye completes it. A genetic algorithm that scored the likeness
// to a taegeuk, and then a person's choices, set the numbers below. A particle lives for a moment and then starts again where it was
// born, so the storm keeps its shape and never settles. The reader's pointer pulls too.

class World {
  // xyz is where the pointer is, w how hard it pulls.
  pointer: vec4;
  view: vec2;
  center: vec2;
  scale: f32;
  dt: f32;
  yaw: f32;
  time: f32;
}

declare const world: uniform<World>;
// Two entries for each particle: its position and age, then its velocity.
declare const particles: storage<array<vec4>, "read_write">;
declare const points: storage<array<vec4>>;

const PULL: f32 = 5.668;
const SPIN: f32 = 3.4;
const TOP_SPEED: f32 = 8.0;
const SOFT: f32 = 0.08;
const EYE: f32 = 7.0;
// The tilt of the camera, in radians.
const TILT: f32 = -0.036;
const LIFE: f32 = 1.113;

function hash(n: u32): f32 {
  return fract(sin(f32(n) * 12.9898) * 43758.545);
}

function weight(id: u32): f32 {
  return 0.25 + hash(id * 7) * 0.75;
}

function birthplace(id: u32): vec3 {
  const at = vec3(hash(id * 7 + 1), hash(id * 7 + 2), hash(id * 7 + 3)) - 0.5;
  return at * vec3(3.849, 4.161, 2.926);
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
  return vec3(-0.726, 0.538, 0.372) + drift();
}

function right(): vec3 {
  return vec3(1.092, 0.038, -0.867) - drift().yzx;
}

function top(): vec3 {
  return vec3(0.587, 0.803, 0.613) + drift().zxy;
}

function bottom(): vec3 {
  return vec3(-0.499, -0.863, 1.842) - drift().zxy;
}

function closeness(p: vec3, at: vec3): f32 {
  const to = at - p;
  return 1.0 / (dot(to, to) + 0.4);
}

// How much of the pull on a particle comes from the left and the top attractor, 0 to 1.
function warmth(p: vec3): f32 {
  const warm = closeness(p, left()) * 0.839 + closeness(p, top()) * 0.912;
  const cool = closeness(p, right()) * 1.162 + closeness(p, bottom()) * 1.002;
  return warm / (warm + cool);
}

// What one attractor does to a particle: a pull, and a turn about the attractor's axis.
function force(p: vec3, at: vec3, axis: vec3): vec3 {
  const to = at - p;
  const r2 = dot(to, to) + SOFT;
  const strength = PULL / r2;
  return to * (strength / sqrt(r2)) + cross(axis * (strength * SPIN), to);
}

@compute([64])
export function seed(gid: builtin<"global_invocation_id">): void {
  if (gid.x >= u32(particles.length) / 2) {
    return;
  }
  particles[gid.x * 2] = vec4(birthplace(gid.x), fract(f32(gid.x) * 0.618034));
  particles[gid.x * 2 + 1] = vec4(push(gid.x), 0.0);
}

@compute([64])
export function step(gid: builtin<"global_invocation_id">): void {
  if (gid.x >= u32(particles.length) / 2) {
    return;
  }
  const at = particles[gid.x * 2].xyz;
  const age = particles[gid.x * 2].w + world.dt / LIFE;
  if (age >= 1.0) {
    particles[gid.x * 2] = vec4(birthplace(gid.x), 0.0);
    particles[gid.x * 2 + 1] = vec4(push(gid.x), 0.0);
    return;
  }
  let a = force(at, left(), normalize(vec3(-0.022, 0.285, -1.0))) * 0.839;
  a += force(at, right(), normalize(vec3(-0.717, 0.691, -0.969))) * 1.162;
  a += force(at, top(), normalize(vec3(0.026, 0.663, -0.614))) * 0.912;
  a += force(at, bottom(), normalize(vec3(-1.0, -0.423, -1.0))) * 1.002;
  const to = world.pointer.xyz - at;
  const r2 = dot(to, to) + SOFT;
  a += to * (world.pointer.w / (r2 * sqrt(r2)));
  // A particle that gets far away is drawn back.
  a -= at * (max(length(at) - 2.6, 0.0) * 2.0);
  let vel = particles[gid.x * 2 + 1].xyz + a * (world.dt * weight(gid.x));
  vel *= 0.9 ** (world.dt * 100.0);
  const speed = length(vel);
  if (speed > TOP_SPEED) {
    vel *= TOP_SPEED / speed;
  }
  particles[gid.x * 2] = vec4(at + vel * world.dt, age);
  particles[gid.x * 2 + 1] = vec4(vel, 0.0);
}

// Turns the scene about the upright axis, tilts it and applies perspective. z is the magnification.
function project(p: vec3): vec3 {
  const c = cos(world.yaw);
  const s = sin(world.yaw);
  const back = c * p.z - s * p.x;
  const up = cos(TILT) * p.y - sin(TILT) * back;
  const depth = sin(TILT) * p.y + cos(TILT) * back;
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
  const heat = clamp(fast * 0.404 + warmth(body.xyz) * 0.911 - 0.373, -0.25, 1.0);
  const low = mix(vec3(0.3, 0.12, 1.0), vec3(1.0, 0.24, 0.5), clamp(heat * 2.0, 0.0, 1.0));
  const high = mix(low, vec3(1.0, 0.76, 0.36), clamp(heat * 2.0 - 1.0, 0.0, 1.0));
  const tint = mix(high, vec3(0.06, 0.3, 1.0), clamp(heat * -4.0, 0.0, 1.0));
  // It comes and goes without a jump.
  const life = smoothstep(0.0, 0.2, body.w) * (1.0 - smoothstep(0.7, 1.0, body.w));
  // Particles born near the edge are faint, so the storm has no outline, and so are slow ones.
  const from = birthplace(ii) / vec3(1.925, 2.08, 1.463);
  const inside = 1.0 - smoothstep(0.7, 1.3, length(from.xy)) * 0.8;
  const moving = 0.4 + 0.6 * smoothstep(0.1, 0.8, length(vel));
  const here = project(body.xyz);
  const before = project(body.xyz - vel * world.dt);
  // A nearer particle is larger and brighter, which shows the depth.
  const size = world.view.y * (0.495 + weight(ii) ** 2.0 * 0.521) * here.z;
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
    tint: tint * (world.dt * 50.0 * life * inside * moving * here.z * here.z),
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
