// The `.shade.ts` corpus, as the site reads it. These are the compiler's `"use typeshade"`
// examples: one TypeScript file each, compiled by `compile()` from the file's own bytes. They
// are the only examples a reader sees. The compiler's other corpus, the `fn()` registry in
// `examples/index.ts`, is read only where a file here borrows from the example it is the
// source twin of (src/lib/examples.ts, src/lib/hero-shader.ts); its own pages redirect to the
// twin (src/lib/retired-examples.mjs). The gallery groups these files by what each one is
// there to show, and the Playground opens any of them in the editor.
//
// Why the registry is read and not imported. `examples/_shade.ts` finds its own directory
// through `import.meta.url` and reads the files from there. Vite bundles a module the site
// imports into a chunk under dist/, where that URL is the chunk's, so the read misses. Every
// other build-time read here resolves from the site root instead (src/lib/api.ts,
// src/lib/guide.ts, src/lib/playground-examples.ts all say so), and this one does the same.
// Each file registers itself: the hand-written half of its registration (title, blurb,
// renderable, twinOf) is a JSON block in a comment after the directive, `/* @example {…} */`,
// and the registry is every file in the directory, sorted by id. This reads the same block
// with the same rules, and each file is compiled from its bytes.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { compile } from '../../vendor/shader-dsl/src/index.ts';
import type { ModuleDecl } from '../../vendor/shader-dsl/src/core/ir/nodes.ts';
import { shortBlurb } from './blurb.ts';
import { shadeTileCopy } from './example-copy.ts';

const EXT = '.shade.ts';
const examplesDir = path.resolve(process.cwd(), 'vendor/shader-dsl/examples');
const REGISTRY = 'vendor/shader-dsl/examples/_shade.ts';
/** Where a module lives (compiler change 0145, amendment A2): a directory of `gallery/` or
 *  `path/`, each holding an `example.json`. The nine host examples in `hosts/` keep their
 *  own pages (src/lib/host-example-pages.ts) and are not read here. */
const GALLERY_DIR = 'gallery';
const PATH_DIR = 'path';

/** One `.shade.ts` example as a page shows it. */
export interface ShadeExample {
  readonly id: string;
  /** The registry's own title, in English. Every other language writes its own. */
  readonly title: string;
  /** The registry's own sentence about it, in English. */
  readonly blurb: string;
  /** The module, as a path relative to the compiler's `examples/` directory. */
  readonly file: string;
  /** The group of `examples/groups.json` the example is in. */
  readonly group: string;
  /** Whether a `host.ts` runs it: `run` runs as written in the Playground, `pending` waits on
   *  a compiler milestone, `none` has no host. */
  readonly host: 'run' | 'pending' | 'none';
  /** Has a GLSL ES 3.00 form, so a browser with no WebGPU can still draw it. */
  readonly renderable: boolean;
  /** The `fn()` registry example this file is the source-language twin of, where it has one.
   *  The site shows the twin in the original's place and under its name. */
  readonly twinOf?: string;
  /** The passes drawn before this file each frame, in draw order (compiler change 0026). */
  readonly passes?: readonly { readonly name: string; readonly file: string }[];
  /** A step of the learning path: its part's name and its number, 1 to 17. */
  readonly part?: string;
  readonly step?: number;
}

/** One group of `examples/groups.json`, in the compiler's order. */
export interface ShadeGroupInfo {
  readonly id: string;
  readonly title: string;
  readonly order: number;
}

function fail(file: string, what: string): never {
  throw new Error(`[shade] ${file} ${what}`);
}

function readSpec(file: string, spec: Record<string, unknown>): Omit<ShadeExample, 'id' | 'file'> {
  const text = (key: string): string => {
    const value = spec[key];
    if (typeof value !== 'string' || value === '') return fail(file, `has no string '${key}'`);
    return value;
  };
  if (typeof spec.renderable !== 'boolean') fail(file, `has no boolean 'renderable'`);
  if (spec.twinOf !== undefined && typeof spec.twinOf !== 'string')
    fail(file, `'twinOf' is not a string`);
  const passes = spec.passes;
  if (
    passes !== undefined &&
    (!Array.isArray(passes) ||
      !passes.every(
        (p: unknown) =>
          typeof p === 'object' &&
          p !== null &&
          typeof (p as Record<string, unknown>).name === 'string' &&
          typeof (p as Record<string, unknown>).file === 'string',
      ))
  )
    fail(file, `'passes' is not a list of { name, file }`);
  const host = spec.host ?? 'none';
  if (host !== 'run' && host !== 'pending' && host !== 'none')
    fail(file, `'host' is not run, pending or none`);
  return {
    title: text('title'),
    blurb: text('blurb'),
    group: text('group'),
    host,
    renderable: spec.renderable as boolean,
    ...(spec.twinOf ? { twinOf: spec.twinOf as string } : {}),
    ...(passes ? { passes: passes as { name: string; file: string }[] } : {}),
    ...(typeof spec.part === 'string' ? { part: spec.part } : {}),
    ...(typeof spec.step === 'number' ? { step: spec.step } : {}),
  };
}

function readJson(file: string, source: string): Record<string, unknown> {
  try {
    return JSON.parse(source) as Record<string, unknown>;
  } catch (error) {
    return fail(file, `is not JSON: ${error instanceof Error ? error.message : String(error)}`);
  }
}

/** The groups of `examples/groups.json`, in the compiler's order. */
export const shadeGroupInfo: readonly ShadeGroupInfo[] = (
  readJson('groups.json', readFileSync(path.join(examplesDir, 'groups.json'), 'utf8')) as unknown as
    ShadeGroupInfo[]
)
  .map(({ id, title, order }) => ({ id, title, order }))
  .sort((a, b) => a.order - b.order);

function readRegistry(): readonly ShadeExample[] {
  const dirsOf = (where: string): string[] =>
    readdirSync(path.join(examplesDir, where), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
  const out: ShadeExample[] = [];
  for (const where of [GALLERY_DIR, PATH_DIR]) {
    for (const id of dirsOf(where)) {
      const file = `${where}/${id}/${id}${EXT}`;
      const manifest = `${where}/${id}/example.json`;
      const spec = readJson(manifest, readFileSync(path.join(examplesDir, manifest), 'utf8'));
      out.push({ id, file, ...readSpec(manifest, spec) });
    }
  }
  const known = new Set(shadeGroupInfo.map((g) => g.id));
  for (const e of out) {
    if (!known.has(e.group)) fail(e.file, `names the group '${e.group}', which groups.json lacks`);
  }
  const ids = out.map((e) => e.id);
  const twice = ids.filter((id, i) => ids.indexOf(id) !== i);
  if (twice.length > 0) throw new Error(`[shade] ids in two places: ${twice.join(', ')}`);
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

export const shadeExampleList: readonly ShadeExample[] = readRegistry();

/** Every id, in the registry's own order. */
export const shadeExampleIds: readonly string[] = shadeExampleList.map((e) => e.id);

/** What the copy counts: the corpus, and how much of it has a second target. */
export const shadeCounts = {
  total: shadeExampleList.length,
  renderable: shadeExampleList.filter((e) => e.renderable).length,
};

/** A file of the examples directory, by its path relative to it, or `undefined` when there is
 *  none: what `compile()` reads an example's imports through, as the registry's `readHere`. */
function readExampleFile(name: string): string | undefined {
  try {
    return readFileSync(path.join(examplesDir, name), 'utf8');
  } catch {
    return undefined;
  }
}

/** One example's compiled module, from the file's own bytes, the way the registry compiles
 *  it. A file that imports another is one program with it, read from the same directory:
 *  `imported-noise` reads `lib/noise.shade.ts`, which is not an example of its own. An error
 *  diagnostic throws, so a file that stopped being a program cannot reach a page as an empty
 *  module. */
export function shadeModule(id: string): ModuleDecl {
  const example = shadeExampleList.find((e) => e.id === id);
  if (!example) throw new Error(`[shade] no example '${id}' in ${REGISTRY}`);
  return shadeFileModule(example.file);
}

/** The module one file of the examples directory compiles to: an example, or a pass of one. */
export function shadeFileModule(file: string): ModuleDecl {
  const example = { file };
  const { diagnostics, module } = compile(
    readFileSync(path.join(examplesDir, example.file), 'utf8'),
    { fileName: example.file, readDocument: readExampleFile },
  );
  const errors = diagnostics.filter((d) => d.category === 'error');
  if (errors.length > 0) {
    throw new Error(
      `[shade] ${example.file} does not compile: ${errors.map((d) => `${d.line}:${d.character} ${d.message}`).join('; ')}`,
    );
  }
  if (!module) throw new Error(`[shade] ${example.file} compiled to no module`);
  return module;
}

/** The groups the gallery and the Playground's picker show: the compiler's own, from
 *  `examples/groups.json`, in its order. The learning path is read step by step and holds
 *  every step, so it is the first group a page shows; the others hold their examples by id.
 *  Each group's heading is copy and lives in the dictionaries under `examples.shade.groups`. */
export const SHADE_GROUPS = shadeGroupInfo
  .map((g) => ({
    key: g.id,
    ids: shadeExampleList
      .filter((e) => e.group === g.id)
      .sort((a, b) => (a.step ?? 0) - (b.step ?? 0) || a.id.localeCompare(b.id))
      .map((e) => e.id),
  }))
  .sort((a, b) => (a.key === 'path' ? -1 : b.key === 'path' ? 1 : 0));

export type ShadeGroupKey = string;

/** What the compiler appends to a source twin's title. The site shows a twin in the place of
 *  its original and under the original's name, so the suffix comes off. */
const TWIN_SUFFIX = ' (source twin)';

/** The English title of every `.shade.ts` example, keyed by id. English is the compiler's own
 *  wording; every other language writes its own line against the same keys, in src/i18n. A
 *  twin's title loses the suffix above, and a twin registered without it stops the build, since
 *  the title would then no longer be the original's. */
export function shadeTitles(): Record<string, string> {
  return Object.fromEntries(
    shadeExampleList.map((e) => {
      if (!e.twinOf) return [e.id, e.title];
      if (!e.title.endsWith(TWIN_SUFFIX))
        throw new Error(
          `[shade] the twin ${e.file} is titled '${e.title}', without '${TWIN_SUFFIX}'`,
        );
      return [e.id, e.title.slice(0, -TWIN_SUFFIX.length)];
    }),
  );
}

/** The English description of every one, shortened to its first clause the way the registry
 *  table's are. */
export function shadeDescriptions(): Record<string, string> {
  return Object.fromEntries(
    shadeExampleList.map((e) => [e.id, shadeTileCopy(e.id, shortBlurb(e.blurb))]),
  );
}

/** One locale's words for the corpus, checked against the registry, so an example added
 *  upstream cannot reach a page without a line in each language. */
export function checkedShade(what: string, words: Record<string, string>): Record<string, string> {
  const missing = shadeExampleIds.filter((id) => !words[id]);
  const extra = Object.keys(words).filter((id) => !shadeExampleIds.includes(id));
  if (missing.length > 0) throw new Error(`[shade] no ${what} for ${missing.join(', ')}`);
  if (extra.length > 0)
    throw new Error(`[shade] ${what} for ${extra.join(', ')}, which the corpus has no file for`);
  return words;
}
