// The sections of the compiler's AUTHORING.md, read once at build time. The content loader
// (src/content.config.ts) takes the bodies from here, and the English copy takes each
// section's title and description from the same read, so the two cannot drift.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { authoringSections, type AuthoringSection } from './authoring.ts';
import { RETIRED_GUIDE_SECTIONS } from './retired-guide-sections.mjs';
import { editorialSourceText } from './editorial-source.ts';

export const GUIDE_FILE = 'vendor/shader-dsl/AUTHORING.md';

/** Passages of AUTHORING.md that the pinned compiler makes false: what it says, what holds. */
const CORRECTIONS: readonly (readonly [string, string, string])[] = [
  [
    '`worst` names the parameter, the point and the components where the two part.',
    '`worst` names the parameter, the point and the components where the results differ.',
    'gradCheck description',
  ],
  // A plain TypeScript file without the directive gives a shader its constants (change 0208).
  [
    'a file that does not begin\nwith the directive, a package',
    'a file that does not begin\nwith the directive (unless the import names a constant whose value a shader can hold), a package',
    'TS8072 description',
  ],
  // A bare uniform is a std140 block of one member in GLSL ES 3.00 (change 0127).
  [
    '`declare const mode: uniform<u32>`, on WGSL.\nThat form is not supported yet by the GLSL backend (Rule 10.3). A module that targets WebGL2 puts\nthe value in a struct, the std140 block GLSL ES 3.00 spells a uniform binding as; for a scalar\nuniform `compile()` keeps the WGSL and reports the GLSL half as a `TS8015` warning.',
    '`declare const mode: uniform<u32>`.\nGLSL ES 3.00 spells it as a std140 block of one member.',
    'bare uniform',
  ],
  [
    '`declare const u_x: uniform<f32>` is not supported yet by the GLSL backend (Rule 10.3); use a struct',
    '`declare const u_x: uniform<f32>` also compiles, as a std140 block of one member',
    'loose uniform row',
  ],
  [
    'does not support yet, a scalar uniform, a `"read_write"`',
    'does not support yet, a `"read_write"`',
    'TS8015 examples',
  ],
];
const guideSource = CORRECTIONS.reduce(
  (source, [original, replacement, label]) =>
    editorialSourceText(source, original, replacement, `AUTHORING.md ${label}`),
  readFileSync(path.resolve(process.cwd(), GUIDE_FILE), 'utf8'),
);
export const guideSections: readonly AuthoringSection[] = authoringSections(guideSource);

/** The id of every section with a page of its own, in the file's order. The overview is the
 *  text in front of the first heading, and it is the guide's own page. */
export const guideSectionIds: readonly string[] = guideSections
  .filter((s) => s.id !== 'overview')
  .map((s) => s.id);

// A retired section's redirect against the pinned file: a section that comes back has its own
// page again, and its old redirect would write a second file at the same route.
{
  const back = Object.keys(RETIRED_GUIDE_SECTIONS).filter((id) => guideSectionIds.includes(id));
  if (back.length > 0)
    throw new Error(
      `[guide] ${GUIDE_FILE} has the section ${back.join(', ')} again; remove its line from src/lib/retired-guide-sections.mjs`,
    );
}
