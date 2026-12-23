"use typeshade";

// Writes the particles over a transparent ground, so the page shows through. On a dark page they
// are light. On a light page they are ink of the same hue.

class Look {
  light: f32;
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

@vertex
export function vs(vi: builtin<"vertex_index">): vec4 {
  return vec4(f32(vi / 2) * 4.0 - 1.0, f32(vi % 2) * 4.0 - 1.0, 0.0, 1.0);
}

@fragment
export function fs(at: builtin<"position">): vec4 {
  // On a light page a wide glow reads as a smudge, so there is less of it.
  const halo = glow(at.xy) * mix(0.74, 0.28, look.light);
  const sum = textureLoad(trail, vec2i(at.xy), 0).rgb + halo;
  const bright = max(sum.x, max(sum.y, sum.z));
  const cover = 1.0 - exp(-bright * 1.6);
  const hue = sum / max(bright, 0.0001);
  const ink = mix(hue, hue * hue * 0.7, look.light);
  return vec4(ink * cover, cover);
}
