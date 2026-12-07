// Generated binary files the site ships, each committed with a .sha256 sidecar. The build
// asserts the hashes; the capture scripts set the matching *_REBASELINE variable while they
// regenerate a file.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { FUNCTION_DEMOS } from '../src/lib/function-demo-catalog.mjs';

/** One still per mount, with the page it is captured from. A mount forced onto WebGL2 gets
 * its own file, so the image under it is a frame that backend drew. An entry with `live`
 * names a <LiveShader> instance by its id instead of an example. */
/** The `.shade.ts` examples src/lib/hero-shader.ts can emit for the canvas. A list, because this file is read by
 *  plain Node before the build, where the registry (TypeScript) cannot be imported. */
export const SHADE_STILL_EXAMPLES = [
  'capsule-corp-namek-class',
  'array-literal-ramp',
  'bare-position',
  'bitfield-bands',
  'block-scope',
  'bool-select',
  'convert-grid',
  'cutout',
  'default-args',
  'optional-values',
  'null-values',
  'optional-fields',
  'domain-warp-twin',
  'generic-class',
  'generic-helpers',
  'gradient-twin',
  'hello',
  'hello-vsout',
  'hillshade-twin',
  'julia-twin',
  'kaleidoscope-twin',
  'mandelbrot-twin',
  'mixin-surface',
  'module-const',
  'ocean-twin',
  'orbit-inout',
  'palette-const',
  'pick-composite',
  'plasma-twin',
  'private-state',
  'ray-class',
  'reference-parameters',
  'shape-inheritance',
  'starfield-twin',
  'tunnel-twin',
  'tuple-and-brand',
  'twin-structs',
  'fp64-cancellation-twin',
  'fp64-clock-twin',
  'fp64-deep-zoom-twin',
  'fp64-sine-sweep-twin',
  'id-pick',
  'packing-bitcast',
  'voronoi-twin',
  'class-syntax',
  'rng-method',
  'class-builder',
  'class-parts',
  'closures',
  'higher-order',
  'inferred-returns',
  'array-methods',
  'imported-noise',
  'separable-blur',
  'feedback-trail',
  'fp64-checker-plane-twin',
  'fp64-loran-twin',
  'fp64-rtc-twin',
  'fp64-julia-twin',
  'fp64-burning-ship-twin',
  'fp64-newton-twin',
  'fp64-mandelbrot-de-twin',
  'hello-uniform-struct',
  'bit-bump',
  'normal-matrix',
  'fp64-lane-stripes',
  'integer-math',
  'uniform-array',
  'loops-over-data',
  'path-tracer',
  'rt-renderer-class',
];

/** The examples whose still is photographed in the Playground's Result tab
 *  (scripts/capture-stills.ts), by what draws the tab:
 *   - `host`    the example's own host.ts draws into a canvas, in the Result frame, on WebGL2
 *   - `host-values` host.ts draws nothing and returns numbers: the frame plots them with the
 *               Playground's own buffer plot (src/lib/buffer-plot.ts), compute on WebGPU
 *   - `compute` a module whose only entry is `@compute`: the site's runner dispatches it on
 *               WebGPU and the canvas plots the first buffer it wrote, or its first storage texture
 *   - `webgl2`  a render module drawn on WebGL2 with the Bindings panel's own data
 *   - `webgpu`  a render module with no GLSL ES 3.00 form, drawn on WebGPU with the Bindings
 *               panel's own data. A WebGPU canvas cannot present in a headless browser, so the
 *               capture gives the page's canvas an offscreen texture to draw into and reads that
 *               texture back (scripts/capture-stills.ts, `offscreenWebGpuSetup`)
 *  An example with no entry point and no host.ts keeps a reason in NO_STILL_REASONS. */
export const PLAYGROUND_STILL_KINDS = {
  'first-color': 'host',
  'uv-gradient': 'host',
  'moving-wave': 'host',
  'sdf-shapes': 'host',
  'tile-pattern': 'host',
  fractal: 'host',
  palette: 'host',
  'bouncing-balls': 'host',
  'ray-tracer': 'host',
  'host-draw': 'host',
  'host-helper': 'host',
  'host-program': 'host',
  'double-array': 'host-values',
  'image-blur': 'host-values',
  'sum-array': 'host-values',
  'parallel-sum': 'host-values',
  histogram: 'host-values',
  'host-compute': 'host-values',
  'host-kernel': 'host-values',
  'host-resident': 'host-values',
  'host-set-unique': 'host-values',
  'string-keys-record': 'host-values',
  'loop-fuse': 'host-values',
  'kernel-push': 'host-values',
  'kernel-set-unique': 'host-values',
  'kernel-array-methods': 'host-values',
  'loop-kernel': 'host-values',
  'loop-reduction': 'host-values',
  'loop-struct-array': 'host-values',
  'loop-on-cpu': 'host-values',
  'array-length': 'compute',
  'compute-reduction-twin': 'compute',
  'atomic-histogram': 'compute',
  'subgroup-reduce': 'compute',
  'gpu-console': 'compute',
  'workgroup-scratch': 'compute',
  'workgroup-reduce': 'compute',
  'workgroup-override': 'compute',
  'storage-texture': 'compute',
  'particle-step': 'compute',
  'compute-sync': 'compute',
  'workgroup-tile-2d': 'compute',
  'sample-branch': 'webgl2',
  'textured-quad': 'webgl2',
  'shadow-compare': 'webgl2',
  'cube-env': 'webgl2',
  'hello-vsin': 'webgl2',
  'hello-uniform': 'webgpu',
  'clip-planes': 'webgpu',
  'cube-array-gather': 'webgpu',
  'msaa-resolve': 'webgpu',
  'packed-bytes': 'webgpu',
};
export const PLAYGROUND_STILL_EXAMPLES = Object.keys(PLAYGROUND_STILL_KINDS);

/** Why one example has no still, keyed by id, for every example that is in neither
 *  SHADE_STILL_EXAMPLES nor PLAYGROUND_STILL_EXAMPLES. The per-example page (src/components/pages/ExamplePage.astro)
 *  prints the sentence its language writes for the reason instead of an empty frame, and
 *  src/lib/example-pages.ts holds this table against the registry in both directions,
 *  so an example added upstream stops the build here instead of shipping a blank picture.
 *
 *  One reason remains:
 *   - `no-entry`  the module has no `@vertex`, `@fragment` or `@compute` entry, and the compiler
 *                 ships no host.ts that calls its functions (`host` is `none` or `pending` in
 *                 its example.json), so nothing in the Playground runs it
 *  scripts/gallery-tile-pictures.test.ts holds each tile of this table to that fact. A render
 *  module is pictured by `webgl2`, or by `webgpu` where it has no GLSL ES 3.00 form
 *  (PLAYGROUND_STILL_KINDS), and a host.ts that returns numbers by `host-values`. */
/** The Playground stills whose example lists only the CPU tier: the host calls run there, so
 *  the frame that plots their values is the CPU tier's. */
export const CPU_TIER_STILLS = ['loop-on-cpu'];

export const NO_STILL_REASONS = {
  'hello-camera': 'no-entry',
  'kernel-image-invert': 'no-entry',
};

/** The reason keys above, so a dictionary can be held to one sentence for each. */
export const NO_STILL_REASON_KEYS = ['no-entry'];

export const STILLS = [
  // The gradient pass and the deep zoom, drawn at the aspect their own pages use. The ids are
  // the stills' file names, which predate the source twins that draw them now.
  { id: 'gradient', example: 'gradient-twin', page: '/guide/checks/', backend: 'webgpu' },
  {
    id: 'gradient-webgl2',
    example: 'gradient-twin',
    page: '/guide/checks/',
    forceWebGl2: true,
    backend: 'webgl2',
  },
  { id: 'fp64-deep-zoom', example: 'fp64-deep-zoom-twin', page: '/guide/examples/' },
  { id: 'quick-start-stripes', live: true, page: '/guide/quick-start/' },
  { id: 'gpu-types-disc', live: true, page: '/guide/language/gpu-types/' },
  ...FUNCTION_DEMOS.map(({ name }) => ({
    id: `reference-function-${name}`,
    live: true,
    page: `/reference/functions/${name}/`,
  })),
  // One tile per example the runtime can draw, photographed on the build-only /capture-stills/
  // page. The examples gallery and the front page show them as pictures.
  ...SHADE_STILL_EXAMPLES.map((id) => ({ id, example: id, page: '/capture-stills/' })),
  // The Playground stills: host.ts frames on WebGL2, compute plots on WebGPU, and render
  // modules on WebGL2 (PLAYGROUND_STILL_KINDS).
  ...PLAYGROUND_STILL_EXAMPLES.map((id) => ({
    id,
    example: id,
    playground: PLAYGROUND_STILL_KINDS[id],
    page: '/playground/',
    backend: CPU_TIER_STILLS.includes(id)
      ? 'cpu'
      : ['compute', 'host-values', 'webgpu'].includes(PLAYGROUND_STILL_KINDS[id])
        ? 'webgpu'
        : 'webgl2',
  })),
];

export const ARTIFACTS = [
  { file: 'og.png', env: 'OG_REBASELINE', regenerate: 'bun run capture:og' },
  { file: 'favicon.svg', env: 'ICONS_REBASELINE', regenerate: 'bun run build:icons' },
  ...STILLS.map(({ id }) => ({
    file: `stills/${id}.webp`,
    env: 'STILLS_REBASELINE',
    regenerate: 'bun run capture:stills',
  })),
];

export const sha256 = (buf) => createHash('sha256').update(buf).digest('hex');

/** Write public/<file>, then its .sha256. */
export function writeHashed(root, file, bytes) {
  const target = path.join(root, 'public', file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, bytes);
  const digest = sha256(bytes);
  writeFileSync(`${target}.sha256`, `${digest}\n`);
  return digest;
}

/** Throws on the first artifact whose bytes do not match its sidecar. */
export function verifyArtifacts(root) {
  for (const { file, env, regenerate } of ARTIFACTS) {
    const rebaseline = process.env[env] === '1';
    const target = path.join(root, 'public', file);
    const sidecar = `${target}.sha256`;
    if (!existsSync(target) || !existsSync(sidecar)) {
      if (rebaseline) continue;
      throw new Error(
        `[artifacts] public/${file} or its .sha256 is missing. Run \`${regenerate}\`.`,
      );
    }
    const actual = sha256(readFileSync(target));
    const expected = readFileSync(sidecar, 'utf8').trim();
    if (actual === expected || rebaseline) continue;
    throw new Error(
      `[artifacts] public/${file} does not match its committed hash.\n` +
        `  committed ${expected}\n  on disk   ${actual}\n` +
        `Regenerate it with \`${regenerate}\`, or set ${env}=1 for this build while rebaselining.`,
    );
  }
}
