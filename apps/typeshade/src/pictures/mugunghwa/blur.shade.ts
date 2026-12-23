"use typeshade";

// The second half of the bloom: a wide Gaussian blur of the small picture.

declare const source: texture_2d<f32>;

@vertex
export function vs(i: builtin<"vertex_index">): builtin<"position"> {
  const x = f32(i32(i) - 1) * 4.0;
  const y = f32(i32(i & 1) * 2 - 1) * 2.0;
  return vec4(x, y + 1.0, 0.0, 1.0);
}

@fragment
export function fs(at: builtin<"position">): vec4 {
  const size = vec2i(textureDimensions(source));
  const here = vec2i(at.xy);
  let sum = vec3(0.0);
  let total = 0.0;
  for (let y = -3; y <= 3; y++) {
    for (let x = -3; x <= 3; x++) {
      const weight = exp(-f32(x * x + y * y) * 0.18);
      const tap = clamp(here + vec2i(x, y), vec2i(0), size - 1);
      sum += textureLoad(source, tap, 0).rgb * weight;
      total += weight;
    }
  }
  return vec4(sum / total, 1.0);
}
