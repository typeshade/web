"use typeshade";

// Writes the particles over a transparent ground, so the page shows through. On a dark page they
// are light. On a light page they are ink of the same hue.

class Look {
  light: f32;
  // 1 for the trails of the stems and leaves.
  green: f32;
}

declare const look: uniform<Look>;
declare const trail: texture_2d<f32>;
declare const bloom: texture_2d<f32>;

// The bloom is a quarter of the size, so it is read between its texels.
function glow(at: vec2): vec3 {
  const small = at * 0.25 - 0.5;
  const base = vec2i(floor(small));
  const f = fract(small);
  const last = vec2i(textureDimensions(bloom)) - 1;
  const a = textureLoad(bloom, clamp(base, vec2i(0), last), 0).rgb;
  const b = textureLoad(bloom, clamp(base + vec2i(1, 0), vec2i(0), last), 0).rgb;
  const c = textureLoad(bloom, clamp(base + vec2i(0, 1), vec2i(0), last), 0).rgb;
  const d = textureLoad(bloom, clamp(base + vec2i(1, 1), vec2i(0), last), 0).rgb;
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}

// Smooth noise, 0 to 1.
function grain(p: vec2): f32 {
  const i = floor(p);
  const f = fract(p);
  const u = f * f * (3.0 - 2.0 * f);
  const top = mix(speck(i), speck(i + vec2(1.0, 0.0)), u.x);
  const low = mix(speck(i + vec2(0.0, 1.0)), speck(i + vec2(1.0, 1.0)), u.x);
  return mix(top, low, u.y);
}

function speck(p: vec2): f32 {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.545);
}

@vertex
export function vs(vi: builtin<"vertex_index">): vec4 {
  return vec4(f32(vi / 2) * 4.0 - 1.0, f32(vi % 2) * 4.0 - 1.0, 0.0, 1.0);
}

@fragment
export function fs(at: builtin<"position">): vec4 {
  // On a light page a wide glow reads as a smudge, so there is less of it.
  const halo = glow(at.xy) * mix(0.74, 0.28, look.light) * mix(1.0, mix(0.5, 0.35, look.light), look.green);
  const sum = textureLoad(trail, vec2i(at.xy), 0).rgb + halo;
  const bright = max(sum.x, max(sum.y, sum.z));
  // Paint settles in the hollows of the paper, most where it is thin.
  const tooth = (grain(at.xy * 0.45) + grain(at.xy * 0.19)) * 0.5 - 0.5;
  const thin = exp(-bright * 1.6);
  const cover = (1.0 - thin) * (1.0 + tooth * thin * look.light * 0.5);
  const hue = sum / max(bright, 0.0001);
  // As ink every hue is deeper, but yellow would turn to olive, so it stays gold.
  const gold = smoothstep(0.12, 0.4, min(hue.x, hue.y) - hue.z);
  const petal = mix(hue * hue * 0.7, hue * vec3(0.97, 0.86, 0.5), gold);
  // Where many of them meet, the paint is darker.
  const leaf = hue * mix(0.76, 0.34, 1.0 - exp(-bright * 0.8));
  const ink = mix(hue * mix(1.0, 0.72, look.green), mix(petal, leaf, look.green), look.light);
  return vec4(ink * cover, cover);
}
