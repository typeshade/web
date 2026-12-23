"use typeshade";

// Darkens the last frame a little, so each particle leaves the path it came by.

class Loss {
  amount: f32;
}

declare const loss: uniform<Loss>;

@vertex
export function vs(vi: builtin<"vertex_index">): vec4 {
  return vec4(f32(vi / 2) * 4.0 - 1.0, f32(vi % 2) * 4.0 - 1.0, 0.0, 1.0);
}

@fragment
export function fs(): vec4 {
  return vec4(0.0, 0.0, 0.0, loss.amount);
}
