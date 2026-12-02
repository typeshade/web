// The Playground's example list, read at build time from the vendored checkout.
//
// `examples/_shade.ts` in the compiler is node-only: it reads the filesystem, so importing it
// from the browser half would pull `node:fs` into the page bundle. The sources are read here
// instead, in Astro's front matter, and travel to the page as JSON.
//
// The list is the compiler's own: every directory of `examples/gallery/` and `examples/path/`,
// in the order src/lib/example-index.ts gives, so a new example reaches the Playground when the
// pin moves and none can be left out or listed twice.
//
// An example can import another shader file (Rule 3.9): `imported-noise` imports
// `noise.shade.ts`, which sits in its directory and is not an example of its own. Each example
// carries the files it imports, named relative to its own directory, and the page carries their
// text, so the language worker reads them the way `compile()` reads them through `readDocument`.
// A step of the learning path also carries its `host.ts`, which the Playground runs as written.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {
  isRelativeSpecifier,
  resolveRelativeSpecifier,
} from '../../vendor/shader-dsl/src/compiler/ts/specifier.ts';
import { hostStateOf, type HostState } from './example-host-state.ts';
import { EXAMPLES_DIR, orderedExampleDirs } from './example-index.ts';

const examplesDir = EXAMPLES_DIR;

/** Every TypeShade example the Playground offers, in the order the gallery shows them: the
 *  learning path step by step, then each group of the gallery in the compiler's order
 *  (src/lib/example-index.ts, the same scan src/lib/shade-examples.ts reads). */
const directories = orderedExampleDirs();
export const playgroundExampleIds: readonly string[] = directories.map((e) => e.id);

export type PlaygroundExampleId = string;

/** One example as the page carries it: the id its words are keyed by, its source text, and the
 *  files it imports. */
export interface PlaygroundExample {
  readonly id: PlaygroundExampleId;
  readonly source: string;
  /** The example's directory under the compiler's examples (`gallery/imported-noise`). */
  readonly dir: string;
  /** The shader files the example imports, directly or through another, by their path relative
   *  to the example's own directory (`noise.shade.ts`), in the order the imports are written.
   *  Its passes and what they import are listed here too, since the page carries them the same
   *  way. */
  readonly imports: readonly string[];
  /** The passes drawn before the example's own file each frame, in draw order (compiler change
   *  0026): each pass's name and its file, relative to the example's directory. */
  readonly passes?: readonly { readonly name: string; readonly file: string }[];
  /** The `host.ts` that runs the module, where the example has one: a step of the learning
   *  path does (change 0145). */
  readonly host?: string;
  /** The plain TypeScript files host.ts imports from its own directory (`painting.ts`), by their
   *  path relative to the example's directory. They are no shader files and no workspace tabs:
   *  the page carries their text for the host build, as it carries the shader imports. */
  readonly hostFiles?: readonly string[];
  /** What the compiler records about the example's host.ts: its own, one it waits for, or none
   *  (`example.json`, read by `hostStateOf`). */
  readonly hostState: HostState;
}

/** The files of the example's directory `name` imports, directly or through another, each once,
 *  resolved by the compiler's own rule (`resolveRelativeSpecifier`), so the page carries the
 *  file `compile()` would read. TypeScript's pre-processor finds the specifiers, so an import
 *  quoted in a comment or a string is not one. A specifier that names no file throws: the
 *  compiler's registry does not compile such an example either. */
function importsOf(dir: string, name: string, text: string, seen = new Set<string>()): string[] {
  for (const { fileName: specifier } of ts.preProcessFile(text, true, true).importedFiles) {
    if (!isRelativeSpecifier(specifier)) continue;
    const imported = resolveRelativeSpecifier(name, specifier);
    if (imported === undefined || seen.has(imported)) continue;
    const onDisk = path.join(examplesDir, dir, imported);
    if (!existsSync(onDisk))
      throw new Error(`[playground] ${name} imports "${specifier}", and ${onDisk} is no file`);
    seen.add(imported);
    importsOf(dir, imported, readFileSync(onDisk, 'utf8'), seen);
  }
  return [...seen];
}

/** The files of the example's directory that its host.ts imports and that are no shader files
 *  (`painting.ts`), each once, with what they import in turn. A specifier that names no file
 *  throws, as it does for a shader import. */
function hostFilesOf(dir: string, hostText: string): string[] {
  const seen = new Set<string>();
  const visit = (name: string, text: string): void => {
    for (const { fileName: specifier } of ts.preProcessFile(text, true, true).importedFiles) {
      if (!isRelativeSpecifier(specifier) || /\.shade(\.ts)?$/.test(specifier)) continue;
      const imported = path.posix.normalize(path.posix.join(path.posix.dirname(name), specifier));
      if (seen.has(imported) || imported.startsWith('..')) continue;
      const onDisk = path.join(examplesDir, dir, imported);
      if (!existsSync(onDisk))
        throw new Error(`[playground] ${name} imports "${specifier}", and ${onDisk} is no file`);
      seen.add(imported);
      visit(imported, readFileSync(onDisk, 'utf8'));
    }
  };
  visit('host.ts', hostText);
  return [...seen];
}

/** The examples, in curated order, with their sources. */
export function playgroundExamples(): readonly PlaygroundExample[] {
  return directories.map((e) => {
    const source = readFileSync(path.join(examplesDir, e.file), 'utf8');
    // A manifest names each pass by its path under the examples directory; the page keeps the
    // name the module's own imports use, relative to the example's directory.
    const passes = (e.manifest.passes as { name: string; file: string }[] | undefined)?.map(
      ({ name, file }) => ({ name, file: path.posix.relative(e.dir, file) }),
    );
    const seen = new Set<string>(importsOf(e.dir, `${e.id}.shade.ts`, source));
    for (const pass of passes ?? []) {
      seen.add(pass.file);
      importsOf(
        e.dir,
        pass.file,
        readFileSync(path.join(examplesDir, e.dir, pass.file), 'utf8'),
        seen,
      );
    }
    const host = e.hostFile ? readFileSync(path.join(examplesDir, e.hostFile), 'utf8') : undefined;
    const hostFiles = host === undefined ? [] : hostFilesOf(e.dir, host);
    return {
      id: e.id,
      source,
      dir: e.dir,
      imports: [...seen],
      ...(passes ? { passes } : {}),
      hostState: hostStateOf(e.id, e.manifest),
      ...(host === undefined ? {} : { host }),
      ...(hostFiles.length > 0 ? { hostFiles } : {}),
    };
  });
}

/** The text of every file `examples` import. A file is named relative to the directory of the
 *  example that imports it, so two examples that each carry a `noise.shade.ts` would collide
 *  here; the page keeps the first and the Playground opens one example at a time. */
export function playgroundLibrary(
  examples: readonly Pick<PlaygroundExample, 'id' | 'imports' | 'hostFiles'>[],
): Readonly<Record<string, string>> {
  const files: Record<string, string> = {};
  const dirs = new Map(directories.map((e) => [e.id, e.dir]));
  for (const example of examples)
    for (const name of [...example.imports, ...(example.hostFiles ?? [])])
      files[name] ??= readFileSync(path.join(examplesDir, dirs.get(example.id)!, name), 'utf8');
  return files;
}

/** The example the Playground opens with when the URL carries nothing. */
export const defaultPlaygroundExample: PlaygroundExampleId = 'hello';
