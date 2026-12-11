// A bare uniform (`declare const size: uniform<vec2>`) is a block of one field. Build-time
// emission (hero-shader.ts) and the Playground (playground-bindings.ts) lay it out the same way.

/** The GLSL ES 3.00 block of a uniform binding is the `glslBlock` that `reflect()` reports
 *  (change 0178). A bare uniform's block is `<name>_block_`, where `emittedGlsl` is the name
 *  the GLSL emit gave the binding. */
export const bareUniformBlockName = (binding: {
  readonly name: string;
  readonly emittedGlsl?: string;
  readonly glslBlock?: string;
}): string => binding.glslBlock ?? `${binding.emittedGlsl ?? binding.name}_block_`;

/** std140 pads a scalar or a vector in a block of one field to 16 bytes. */
export const BARE_UNIFORM_SIZE = 16;

/** The `size` of a fragment-only example: the drawing buffer's size, the way `resolution` is. */
export const isSizeUniform = (name: string, type: string): boolean =>
  name === 'size' && type === 'vec2<f32>';
