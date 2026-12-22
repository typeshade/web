import { execFileSync } from 'node:child_process';
import { mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
/** Always extract the committed tree, including when a prior local check populated the cache. */
export function benchmarkCompiler(revision: string) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw new Error('An exact compiler commit is required');
  try {
    execFileSync('git', ['-C', 'vendor/shader-dsl', 'cat-file', '-e', `${revision}^{tree}`], {
      stdio: 'ignore',
    });
  } catch {
    // A CI submodule checkout can omit the earlier baseline's history.
    execFileSync('git', ['-C', 'vendor/shader-dsl', 'fetch', '--no-tags', 'origin', revision], {
      stdio: 'pipe',
    });
  }
  const root = path.resolve('.cache/benchmark-builds', revision);
  rmSync(root, { recursive: true, force: true });
  mkdirSync(root, { recursive: true });
  const archive = execFileSync('git', ['-C', 'vendor/shader-dsl', 'archive', revision], {
    maxBuffer: 64e6,
  });
  execFileSync('tar', ['-x', '-C', root], { input: archive });
  linkModules(root);
  return { root, load: (s: string) => import(pathToFileURL(path.join(root, s)).href) };
}

/** Give a build the TypeScript its own package.json asks for. A revision on TypeScript 7
 *  (compiler change 0198) gets the workspace `vendor` package's copy. An older one gets the
 *  site's own, which is 5.9.3. */
function linkModules(root: string) {
  const own = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'));
  const wanted: string | undefined =
    own.dependencies?.typescript ?? own.devDependencies?.typescript;
  if (!wanted) throw new Error(`no typescript version in ${root}/package.json`);
  const modules = path.join(root, 'node_modules');
  if (Number.parseInt(wanted, 10) < 7) {
    symlinkSync(path.resolve('node_modules'), modules, 'dir');
    return;
  }
  const vendor = path.resolve('vendor/node_modules');
  const installed = JSON.parse(
    readFileSync(path.join(vendor, 'typescript/package.json'), 'utf8'),
  ).version;
  if (installed !== wanted)
    throw new Error(`${root} needs typescript ${wanted}; vendor/node_modules has ${installed}`);
  mkdirSync(modules);
  const swapped = new Set(['typescript', '@typescript']);
  for (const name of readdirSync('node_modules'))
    if (!swapped.has(name))
      symlinkSync(path.resolve('node_modules', name), path.join(modules, name));
  // The compiler and its WASI build, which Bun runs.
  for (const name of swapped) symlinkSync(path.join(vendor, name), path.join(modules, name), 'dir');
}
