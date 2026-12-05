// The vertex stage the compiler's runtime supplies for a module that has a fragment entry and no
// vertex entry (compiler change 0145 A1, src/runtime/host/draw-manifest.ts): one triangle that
// covers the target and writes `@builtin(position)` only. The site's own renderers build their
// pipelines from the module, so each of them adds this stage the way the runtime does: the WGSL
// text after the module's, an entry record in the manifest, the GLSL text as the vertex stage.
// The text is the compiler's (src/core/fullscreen-vertex.ts), so what the site draws is what the
// compile gate checks.

import {
  FULLSCREEN_VERTEX_GLSL,
  FULLSCREEN_VERTEX_NAME,
  FULLSCREEN_VERTEX_WGSL,
} from '../../vendor/shader-dsl/src/core/fullscreen-vertex.ts';
import type { Pack } from '../../vendor/shader-dsl/src/runtime.ts';

export { FULLSCREEN_VERTEX_NAME };

/** True when the stages hold a fragment entry and no vertex entry: the runtime draws it with
 *  the fullscreen vertex. */
export const needsFullscreenVertex = (stages: readonly { readonly stage: string }[]): boolean =>
  stages.some((e) => e.stage === 'fragment') && !stages.some((e) => e.stage === 'vertex');

/** The module's WGSL and manifest with the fullscreen vertex entry added, and the GLSL ES 3.00
 *  vertex stage that goes with them. */
export function withFullscreenVertex(parts: { readonly wgsl: string; readonly manifest: Pack }): {
  readonly wgsl: string;
  readonly manifest: Pack;
  readonly vertex: string;
} {
  const wgsl = `${parts.wgsl}\n${FULLSCREEN_VERTEX_WGSL}\n`;
  return {
    wgsl,
    vertex: FULLSCREEN_VERTEX_GLSL,
    manifest: {
      ...parts.manifest,
      wgsl,
      entries: [
        {
          name: FULLSCREEN_VERTEX_NAME,
          emitted: FULLSCREEN_VERTEX_NAME,
          stage: 'vertex',
          bindings: [],
        },
        ...parts.manifest.entries,
      ],
    },
  };
}
