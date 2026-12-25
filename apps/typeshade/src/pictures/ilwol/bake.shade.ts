"use typeshade";

// The strokes of the picture, painted once into a layer. The host lays them out in picture.ts and
// they are drawn in order, so a nearer rock covers the one behind it, as on the screen.

class Layer {
  // The middle of the layer in the picture, and half its size.
  middle: vec2;
  half: vec2;
  // One pixel of the layer, in the units of the picture.
  px: f32;
  // What is painted: 0 the finished colours, 1 the first flat colours, 2 the drawing in ink,
  // when it is drawn and when the flat colour comes, 3 when the finished colour comes.
  sheet: f32;
  // The steps of a stroke, from one end to the other.
  steps: f32;
}

class Stroke {
  // A line: its first two points. A rock: apex x and y, half width, height. A clump: middle, radii.
  a: vec4;
  // A line: its last two points. A rock: how blunt its top is, how upright its sides are, how far
  // it leans, and for a wave the part of its height that is a bell. When that is below zero the
  // rock has corners: two on each side, x and y are how far out they lie, and the outer one is this
  // part of the height down. A clump: how lumpy it is, and how far it is turned.
  b: vec4;
  ink: vec4;
  // A rock or a clump: the colour toward the edge, and how far in it reaches. A line: x is how far
  // it runs out toward its end, y is 1 when it belongs to the flat colours too, w how much both ends
  // are thinned. z is 1 for a bough, which is round and lit from above, 2 for one that
  // spreads at its foot, and 3 for water, whose width is even too.
  rim: vec4;
  // x is the kind: 0 a line, 1 the outline of a rock, 2 a rock, 3 a clump. y is the width of a
  // line, z how dry the brush is, for a rock how far its foot sinks into the dark and for a clump how
  // pointed its ends are, w a number of the stroke's own.
  style: vec4;
  // Seconds: x when it is drawn in ink, -1 if it is not and -2 if it only covers what is behind it,
  // y when its flat colour is laid, z when its own colour is laid, w how long the brush takes.
  when: vec4;
}

/** The times are kept as parts of this many seconds. */
const LONGEST: f32 = 7.0;

declare const layer: uniform<Layer>;
declare const strokes: storage<array<Stroke>>;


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

// The hand is not steady: everything that is near bends the same way.
function hand(p: vec2): vec2 {
  return p + (vec2(noise(p * 3.1 + 5.0), noise(p * 3.4 + 23.0)) - 0.5) * 0.045
    + (vec2(noise(p * 11.0 + 51.0), noise(p * 12.0 + 83.0)) - 0.5) * 0.013;
}

// The outline of a rock with corners: how far down it is at v of the half width, and the reverse.
function cornerDown(v: f32, b: vec4): f32 {
  let down = mix(-b.w, 1.0, (v - b.y) / (1.0 - b.y));
  if (v < b.x) {
    down = -b.w * 0.25 * v / b.x;
  } else if (v < b.y) {
    down = -b.w * mix(0.25, 1.0, (v - b.x) / (b.y - b.x));
  }
  return down;
}

function cornerWide(down: f32, b: vec4): f32 {
  let v = mix(b.y, 1.0, (down + b.w) / (1.0 + b.w));
  if (down < -b.w * 0.25) {
    v = b.x * down / (-b.w * 0.25);
  } else if (down < -b.w) {
    v = mix(b.x, b.y, (down / -b.w - 0.25) / 0.75);
  }
  return v;
}

function along(k: Stroke, s: f32): vec2 {
  if (k.style.x < 0.5) {
    const r = 1.0 - s;
    return k.a.xy * (r * r * r) + k.a.zw * (3.0 * r * r * s) + k.b.xy * (3.0 * r * s * s) + k.b.zw * (s * s * s);
  }
  if (k.style.x < 1.5) {
    const u = 2.0 * s - 1.0;
    if (k.b.w > 0.0) {
      const fall = 0.5 - 0.5 * cos(3.14159 * u);
      return vec2(k.a.x + k.a.z * u + k.b.z * fall * k.a.w, k.a.y - k.a.w * fall);
    }
    if (k.b.w < 0.0) {
      const fall = cornerDown(abs(u), k.b);
      return vec2(k.a.x + k.a.z * u + k.b.z * fall * k.a.w, k.a.y - k.a.w * fall);
    }
    const down = ((sqrt(u * u + k.b.x * k.b.x) - k.b.x) / (sqrt(1.0 + k.b.x * k.b.x) - k.b.x)) ** k.b.y;
    return vec2(k.a.x + k.a.z * u + k.b.z * down * k.a.w, k.a.y - k.a.w * down);
  }
  if (k.style.x < 2.5) {
    return vec2(k.a.x + k.b.z * s * s * k.a.w, k.a.y - k.a.w * s * s);
  }
  return k.a.xy + vec2(cos(k.b.y), sin(k.b.y)) * (k.a.z * 1.25 * (2.0 * s - 1.0));
}

interface Mark {
  pos: builtin<"position">;
  at: location<0, vec2>;
  world: location<1, vec2>;
  // Half the width here, and the height of a rock.
  size: location<2, vec2>;
  ink: location<3, vec4>;
  rim: location<4, vec4>;
  style: location<5, vec4>;
  lumps: location<6, f32>;
  when: location<7, vec4>;
  // How far the side of a bough is turned to the light, from -1 to 1.
  lit: location<8, f32>;
}

@vertex
export function markVs(vi: builtin<"vertex_index">, ii: builtin<"instance_index">): Mark {
  const k = strokes[ii];
  const s = f32(vi / 2) / layer.steps;
  const side = f32(vi % 2) * 2.0 - 1.0;
  const here = along(k, s);
  let across = vec2(1.0, 0.0);
  let wide = 0.0;
  if (k.style.x < 1.5) {
    const ahead = along(k, s + 0.01) - along(k, s - 0.01);
    const way = ahead / max(length(ahead), 0.00001);
    across = vec2(-way.y, way.x);
    // The brush lands, presses and lifts.
    const press = mix(1.0, max(sin(3.14159 * clamp(s, 0.0, 1.0)), 0.0) ** 0.6, k.rim.w);
    wide = k.style.y * press * mix(1.0, 1.0 - s, k.rim.x) * (0.6 + 0.8 * noise(vec2(s * 6.0, k.style.w * 91.0)));
    if (k.rim.z > 0.5) {
      // Boughs follow on each other, so their ends have the width that they are given.
      wide = k.style.y * mix(1.0, 1.0 - s, k.rim.x) * (1.0 + 0.12 * sin(s * 3.14159) * (noise(vec2(s * 5.0, k.style.w * 91.0)) - 0.4));
      if (k.rim.z > 1.5 && k.rim.z < 2.5) {
        wide *= 1.0 + 0.75 * (1.0 - s) ** 5.0;
      }
    }
    wide = max(wide, 0.6 * layer.px * step(0.02, press));
  } else if (k.style.x < 2.5) {
    const r = (s * s) ** (1.0 / k.b.y) * (sqrt(1.0 + k.b.x * k.b.x) - k.b.x) + k.b.x;
    wide = k.a.z * sqrt(max(r * r - k.b.x * k.b.x, 0.0));
    if (k.b.w > 0.0) {
      wide = k.a.z * acos(1.0 - 2.0 * min(s * s / k.b.w, 1.0)) / 3.14159;
    } else if (k.b.w < 0.0) {
      wide = k.a.z * cornerWide(s * s, k.b);
    }
  } else {
    across = vec2(-sin(k.b.y), cos(k.b.y));
    wide = k.a.w * 1.25;
  }
  if (layer.sheet > 1.5 && layer.sheet < 2.5 && k.style.x > 0.5 && k.style.x < 1.5) {
    // The drawing is thinner than the line that goes over it at the end.
    wide = max(wide * 0.6, 0.6 * layer.px);
  }
  const p = hand(here + across * (side * wide));
  let q = (p - layer.middle) / layer.half;
  const lineOnly = k.style.x < 1.5 && k.rim.y < 0.5;
  if ((layer.sheet > 0.5 && layer.sheet < 1.5 && lineOnly) || (layer.sheet > 1.5 && layer.sheet < 2.5 && k.when.x > -1.5 && k.when.x < 0.0)) {
    q = vec2(3.0, 3.0);
  }
  return {
    pos: vec4(q, 0.0, 1.0),
    at: vec2(s, side),
    world: p,
    size: vec2(wide, k.a.w),
    ink: k.ink,
    rim: k.rim,
    style: k.style,
    lumps: k.b.x,
    when: k.when,
    lit: side * dot(across, vec2(-0.6, 0.8)),
  };
}

// What a stroke leaves on the sheet that is being painted: c its colour, a how much of it covers,
// s how far along the brush was, edge how much of it is outline, run the seconds that the paint takes
// to come here, soft 1 for paint that soaks in and 0 for a line of the brush.
function leave(c: vec3, flat: vec3, a: f32, s: f32, edge: f32, when: vec4, run: f32, soft: f32): vec4 {
  if (layer.sheet < 0.5) {
    return vec4(c * a, a);
  }
  if (layer.sheet < 1.5) {
    return vec4(flat * a, a);
  }
  if (layer.sheet > 2.5) {
    return vec4((when.z + run) / LONGEST, soft, 0.0, 1.0) * a;
  }
  const ink = when.x < 0.0 ? 0.0 : edge;
  return vec4(ink, ink * (when.x + when.w * s) / LONGEST, (when.y + run) / LONGEST, 1.0) * a;
}

@fragment
export function markFs(
  at: location<0, vec2>,
  world: location<1, vec2>,
  size: location<2, vec2>,
  ink: location<3, vec4>,
  rim: location<4, vec4>,
  style: location<5, vec4>,
  lumps: location<6, f32>,
  when: location<7, vec4>,
  lit: location<8, f32>,
): vec4 {
  const own = style.w * 57.0;
  const grain = cloud(world * 9.0 + own);
  const thin = clamp(1.5 * layer.px / max(size.x, 0.0001), 0.02, 0.9);
  if (style.x < 1.5) {
    const hairs = noise(vec2(at.x * 9.0 + own, at.y * 2.6 + own * 2.0));
    const dry = 1.0 - style.z * smoothstep(0.15, 0.9, at.x) * smoothstep(0.35, 0.6, hairs);
    const soft = 1.0 - smoothstep(1.0 - thin, 1.0, abs(at.y));
    const a = min(ink.w * dry * soft * (0.85 + 0.3 * grain), 1.0);
    if (rim.z > 0.5 && rim.z < 2.5) {
      // Paint is laid light on the side of the light, and twice over on the other.
      const turned = lit + (grain - 0.5) * 0.7;
      const body = ink.xyz * mix(vec3(0.5, 0.34, 0.42), vec3(1.0), smoothstep(-0.85, -0.05, turned));
      const c = mix(body, vec3(0.93, 0.44, 0.27), 0.6 * smoothstep(0.25, 0.8, turned)) * (0.88 + 0.24 * grain);
      return leave(c, ink.xyz, min(ink.w * soft, 1.0), at.x, 1.0, when, when.w * at.x, 0.0);
    }
    return leave(ink.xyz, ink.xyz, a, at.x, 1.0, when, when.w * at.x, 0.0);
  }
  if (style.x < 2.5) {
    // Paint gathers at the rim and thins toward the middle.
    const d = min((1.0 - abs(at.y)) * size.x, at.x * at.x * size.y);
    const inner = smoothstep(0.0, rim.w, d + (grain - 0.5) * rim.w * 0.7);
    // The foot sinks into the colour of the rocks before it.
    const foot = 1.0 - style.z * smoothstep(0.12, 0.7, at.x * at.x + (grain - 0.5) * 0.25);
    const c = mix(rim.xyz, ink.xyz, inner * foot) * (0.84 + 0.32 * grain);
    const a = ink.w * (1.0 - smoothstep(1.0 - thin, 1.0, abs(at.y)));
    return leave(c, mix(rim.xyz, ink.xyz, 0.8) * (0.92 + 0.16 * grain), a, at.x + (grain - 0.5) * 0.3, 0.0, when,
      // The brush is set down near the top, to one side, and the paint runs on from there.
      min(at.x * at.x * size.y * 0.75 + abs(at.y - fract(own) + 0.5) * size.x * 0.5, 1.1) * 1.3, 1.0);
  }
  const e = vec2(2.0 * at.x - 1.0, at.y) * 1.25;
  const way = e / max(length(e), 0.0001);
  const far = length(vec2(e.x, e.y / max(1.0 - style.z * e.x * e.x, 0.12))) + (noise(way * 2.6 + own) - 0.5) * 0.3 * lumps + (noise(way * 9.0 + own) - 0.5) * 0.1 * lumps;
  const a = ink.w * (1.0 - smoothstep(1.0 - clamp(2.0 * layer.px / size.y, 0.02, 0.9), 1.0, far));
  const c = mix(ink.xyz, rim.xyz, smoothstep(1.0 - rim.w, 1.0, far + (grain - 0.5) * 0.4)) * (0.8 + 0.4 * grain);
  const ring = smoothstep(1.0 - clamp(5.0 * layer.px / size.y, 0.05, 0.9), 1.0 - clamp(3.0 * layer.px / size.y, 0.03, 0.8), far);
  const round = layer.sheet > 1.5 ? fract(atan2(e.y, e.x) / 6.2832 + 0.75) : at.x + (grain - 0.5) * 0.3;
  return leave(c, mix(ink.xyz, rim.xyz, 0.2) * (0.92 + 0.16 * grain), a, round, ring, when, min(length(e - vec2(fract(own) - 0.5, 0.4)) * size.y * 0.9, 1.0), 1.0);
}
