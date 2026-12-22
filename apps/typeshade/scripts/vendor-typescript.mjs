// The TypeScript of the pinned compiler, as vendor/package.json gives it. The compiler names the
// versions in its own package.json, so a pin move can leave vendor/package.json behind: the build
// stops then (scripts/compiler-wasm.mjs), and the pin workflow writes the new versions.
//
// Run: node scripts/vendor-typescript.mjs --write (then pnpm install)
import { readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const TYPESCRIPT_PACKAGES = ['@typescript/typescript-wasip1-wasm', 'typescript'];

const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** The versions a compiler checkout asks for, by package name. */
export function compilerTypeScript(checkout) {
  const { dependencies, peerDependencies } = read(path.join(checkout, 'package.json'));
  return Object.fromEntries(
    TYPESCRIPT_PACKAGES.map((name) => [name, { ...peerDependencies, ...dependencies }[name]]),
  );
}

/** vendor/package.json's packages whose version is not the pinned compiler's. */
export function staleTypeScript(root) {
  const wanted = compilerTypeScript(path.join(root, 'vendor/shader-dsl'));
  const { dependencies } = read(path.join(root, 'vendor/package.json'));
  return TYPESCRIPT_PACKAGES.filter((name) => dependencies[name] !== wanted[name]).map((name) => ({
    name,
    has: dependencies[name],
    wants: wanted[name],
  }));
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes('--write')) {
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const stale = staleTypeScript(root);
  const file = path.join(root, 'vendor/package.json');
  const manifest = read(file);
  for (const { name, wants } of stale) manifest.dependencies[name] = wants;
  if (stale.length > 0) writeFileSync(file, `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`[vendor-typescript] ${stale.length} version(s) moved`);
}
