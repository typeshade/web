import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { compilerTypeScript } from './vendor-typescript.mjs';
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
 *  (compiler change 0198) gets the workspace `vendor` package's copy, or one installed for it when
 *  the pin has moved to another version. An older one gets the site's own, which is 5.9.3. */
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
  const from = typescriptModules(compilerTypeScript(root));
  mkdirSync(modules);
  const swapped = new Set(['typescript', '@typescript']);
  for (const name of readdirSync('node_modules'))
    if (!swapped.has(name))
      symlinkSync(path.resolve('node_modules', name), path.join(modules, name));
  // The compiler and its WASI build, which Bun runs.
  for (const name of swapped) symlinkSync(path.join(from, name), path.join(modules, name), 'dir');
}

/** A node_modules directory that holds these exact TypeScript packages. */
function typescriptModules(wanted: Record<string, string>): string {
  const holds = (modules: string): boolean =>
    Object.entries(wanted).every(([name, version]) => {
      const manifest = path.join(modules, name, 'package.json');
      return existsSync(manifest) && JSON.parse(readFileSync(manifest, 'utf8')).version === version;
    });
  const vendor = path.resolve('vendor/node_modules');
  if (holds(vendor)) return vendor;
  const cache = path.resolve('.cache/benchmark-typescript', wanted.typescript!);
  const modules = path.join(cache, 'node_modules');
  if (!holds(modules)) {
    mkdirSync(cache, { recursive: true });
    const packages = Object.entries(wanted).map(([name, version]) => `${name}@${version}`);
    execFileSync('npm', [
      'install',
      '--no-save',
      '--ignore-scripts',
      '--prefix',
      cache,
      ...packages,
    ]);
  }
  return modules;
}
