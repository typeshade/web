// Where the compiler's examples are, read with `fs` alone: the directories of `gallery/` and
// `path/` under vendor/shader-dsl/examples, the `example.json` each one holds and the groups of
// `groups.json` (compiler change 0145, amendment A2). src/lib/shade-examples.ts builds the
// registry on this and src/lib/playground-examples.ts the Playground's list, so the two cannot
// disagree about which examples exist or in which order a reader finds them. It imports nothing
// of the compiler, because the Playground's list is read where the compiler is not bundled.
//
// Like every other build-time read here, it resolves from the site root and not from
// import.meta.url: Vite bundles a module the site imports into a chunk under dist/, where that
// URL is the chunk's (src/lib/api.ts, src/lib/guide.ts say the same).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const EXAMPLES_DIR = path.resolve(process.cwd(), 'vendor/shader-dsl/examples');
export const SHADE_EXT = '.shade.ts';
const GALLERY_DIR = 'gallery';
const PATH_DIR = 'path';
const MANIFEST = 'example.json';
const HOST_FILE = 'host.ts';

export interface ExampleGroup {
  readonly id: string;
  readonly title: string;
  readonly order: number;
}

/** One example directory: its id, where its module and manifest are (relative to the examples
 *  directory) and the manifest's fields as the compiler wrote them. */
export interface ExampleDir {
  readonly id: string;
  /** `gallery` or `path`. */
  readonly where: string;
  /** The module, `gallery/<id>/<id>.shade.ts`. */
  readonly file: string;
  /** The directory of the module, `gallery/<id>`. */
  readonly dir: string;
  /** The `host.ts` beside the module, where the example has one. */
  readonly hostFile?: string;
  readonly manifest: Readonly<Record<string, unknown>>;
}

export function readJson(file: string, source: string): Record<string, unknown> {
  try {
    return JSON.parse(source) as Record<string, unknown>;
  } catch (error) {
    throw new Error(
      `[shade] ${file} is not JSON: ${error instanceof Error ? error.message : String(error)}`,
    );
  }
}

/** The groups of `examples/groups.json`, in the compiler's order. */
export function readGroups(): readonly ExampleGroup[] {
  const list = JSON.parse(
    readFileSync(path.join(EXAMPLES_DIR, 'groups.json'), 'utf8'),
  ) as ExampleGroup[];
  return list
    .map(({ id, title, order }) => ({ id, title, order }))
    .sort((a, b) => a.order - b.order);
}

/** Every example directory of the gallery and the learning path, sorted by id. A directory with
 *  no manifest or no module stops the build, since the compiler's own scan would refuse it. */
export function readExampleDirs(): readonly ExampleDir[] {
  const out: ExampleDir[] = [];
  for (const where of [GALLERY_DIR, PATH_DIR]) {
    const ids = readdirSync(path.join(EXAMPLES_DIR, where), { withFileTypes: true })
      .filter((d) => d.isDirectory())
      .map((d) => d.name)
      .sort();
    for (const id of ids) {
      const dir = `${where}/${id}`;
      const file = `${dir}/${id}${SHADE_EXT}`;
      const manifestFile = `${dir}/${MANIFEST}`;
      if (!existsSync(path.join(EXAMPLES_DIR, file)))
        throw new Error(`[shade] ${dir} holds no ${id}${SHADE_EXT}`);
      const manifest = readJson(
        manifestFile,
        readFileSync(path.join(EXAMPLES_DIR, manifestFile), 'utf8'),
      );
      const hostFile = `${dir}/${HOST_FILE}`;
      out.push({
        id,
        where,
        file,
        dir,
        manifest,
        ...(existsSync(path.join(EXAMPLES_DIR, hostFile)) ? { hostFile } : {}),
      });
    }
  }
  return out;
}

/** The examples in the order a reader meets them: the learning path first, step by step, then
 *  each group of the gallery in the compiler's order, each by id. */
export function orderedExampleDirs(): readonly ExampleDir[] {
  const groups = readGroups();
  const rank = (e: ExampleDir): number => {
    const group = String(e.manifest.group ?? '');
    return group === 'path' ? -1 : groups.findIndex((g) => g.id === group);
  };
  const step = (e: ExampleDir): number =>
    typeof e.manifest.step === 'number' ? e.manifest.step : 0;
  return [...readExampleDirs()].sort(
    (a, b) => rank(a) - rank(b) || step(a) - step(b) || a.id.localeCompare(b.id),
  );
}
