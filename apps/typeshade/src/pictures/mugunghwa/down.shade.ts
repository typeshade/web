"use typeshade";

// The first half of the bloom: the picture at a quarter of its size.

declare const source: texture_2d<f32>;

@vertex
export function vs(i: builtin<"vertex_index">): builtin<"position"> {
  const x = f32(i32(i) - 1) * 4.0;
  const y = f32(i32(i & 1) * 2 - 1) * 2.0;
  return vec4(x, y + 1.0, 0.0, 1.0);
}

function load(at: vec2i): vec3 {
  return textureLoad(source, clamp(at, vec2i(0), vec2i(textureDimensions(source)) - 1), 0).rgb;
}

@fragment
export function fs(at: builtin<"position">): vec4 {
  const from = vec2i(at.xy - 0.5) * 4;
  let sum = vec3(0.0);
  for (let y = 0; y < 4; y++) {
    for (let x = 0; x < 4; x++) {
      sum += load(from + vec2i(x, y));
    }
  }
  return vec4(sum * 0.0625, 1.0);
}
