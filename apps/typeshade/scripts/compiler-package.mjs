// The compiler package the site hosts for downloaded projects (DESIGN.md, Playground, "The
// project a reader downloads"). TypeShade has no release yet (the compiler's
// docs/owner-decisions.md, OD-6: npm's `typeshade` holds only 0.0.0), so a project the
// Playground downloads depends on the package packed from the pinned compiler, by URL. The
// owner chose this on 2026-12-02 (typeshade/web#72). Once the compiler is released on npm, a
// project depends on that version and this file goes.
//
// `compilerPackage()` names the file: the version and the pin's commit, so a project depends on
// the exact compiler the site documents, and a new pin is a new file. Playground.astro reads the
// path. `node scripts/compiler-package.mjs <dist>` packs the pin into <dist>/packages/, which the
// build runs after Astro; a tarball packed for the same commit before is reused from
// node_modules/.cache.
import { execFileSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Astro bundles this file into dist/.prerender when Playground.astro imports it, so the site is
// found from where the build runs (apps/typeshade) when the file's own folder is not scripts/.
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SITE = existsSync(path.join(HERE, '../vendor/shader-dsl/package.json'))
  ? path.resolve(HERE, '..')
  : process.cwd();
const VENDOR = path.join(SITE, 'vendor/shader-dsl');
const CACHE = path.join(SITE, 'node_modules/.cache/compiler-package');

/** The packed compiler's file name and its path on the site. */
export function compilerPackage() {
  const { version } = JSON.parse(readFileSync(path.join(VENDOR, 'package.json'), 'utf8'));
  const commit = execFileSync('git', ['-C', VENDOR, 'rev-parse', 'HEAD'], {
    encoding: 'utf8',
  }).trim();
  const file = `typeshade-${version}-${commit.slice(0, 12)}.tgz`;
  return { version, commit, file, path: `/packages/${file}` };
}

const run = (command, args) =>
  execFileSync(command, args, { cwd: VENDOR, stdio: ['ignore', 'inherit', 'inherit'] });

/** Packs the pin as the compiler's publish workflow does, and leaves its tracked files as they
 *  were: `publish-manifest.ts --write` rewrites package.json for the tarball. */
function pack(into) {
  const before = execFileSync(
    'git',
    ['-C', VENDOR, 'status', '--porcelain', '--untracked-files=no'],
    {
      encoding: 'utf8',
    },
  );
  if (before.trim() !== '')
    throw new Error(
      `compiler-package: vendor/shader-dsl has changes; pack a clean pin:\n${before}`,
    );
  try {
    run('bun', ['install', '--frozen-lockfile']);
    run('bun', ['run', 'build']);
    run('bun', ['scripts/publish-manifest.ts', '--write']);
    mkdirSync(into, { recursive: true });
    run('npm', ['pack', '--pack-destination', into]);
  } finally {
    run('git', ['checkout', '--', '.']);
  }
  const packed = readdirSync(into).find((f) => /^typeshade-.*\.tgz$/.test(f));
  if (!packed) throw new Error('compiler-package: npm pack wrote no tarball');
  return path.join(into, packed);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dist = path.resolve(process.argv[2] ?? path.join(SITE, 'dist'));
  const { file } = compilerPackage();
  const cached = path.join(CACHE, file);
  if (!existsSync(cached)) {
    const work = path.join(CACHE, 'work');
    rmSync(work, { recursive: true, force: true });
    copyFileSync(pack(work), cached);
    rmSync(work, { recursive: true, force: true });
  }
  mkdirSync(path.join(dist, 'packages'), { recursive: true });
  copyFileSync(cached, path.join(dist, 'packages', file));
  console.log(`compiler-package: dist/packages/${file}`);
}
