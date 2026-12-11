// Copies the ocean renderer into src/ocean-demo/renderer from one commit of typeshade/typeshade.
//   node scripts/import-ocean-renderer.mjs <checkout of typeshade/typeshade> <commit id>
// Only the files the demo imports are copied, unchanged. The commit id is written into
// src/ocean-demo/README.md and src/ocean-demo/renderer/COMMIT. Update the page entry
// (src/ocean-demo/main.ts) by hand if the renderer's API changed.
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const [checkout, commit] = process.argv.slice(2);
if (!checkout || !/^[0-9a-f]{40}$/.test(commit ?? '')) {
  console.error('usage: node scripts/import-ocean-renderer.mjs <checkout> <40-character commit id>');
  process.exit(1);
}
const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, '../src/ocean-demo');
const git = (...args) => execFileSync('git', ['-C', checkout, ...args], { encoding: 'utf8', maxBuffer: 1 << 28 });
const show = (file) => git('show', `${commit}:scratch/ocean/${file}`);

// The files the entry reaches: the closure of sim.ts and scene.ts through relative imports.
const seen = new Set();
const queue = ['sim.ts', 'scene.ts'];
while (queue.length) {
  const file = queue.pop();
  if (seen.has(file)) continue;
  seen.add(file);
  for (const m of show(file).matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g))
    queue.push(path.posix.normalize(path.posix.join(path.posix.dirname(file), m[1])));
}
rmSync(path.join(out, 'renderer'), { recursive: true, force: true });
for (const file of [...seen].sort()) {
  const target = path.join(out, 'renderer', file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, show(file));
}
writeFileSync(path.join(out, 'renderer/COMMIT'), `${commit}\n`);
const readme = path.join(out, 'README.md');
writeFileSync(
  readme,
  readFileSync(readme, 'utf8').replace(/(claude\/scratch-ocean-measurement`, commit `)[0-9a-f]{40}/, `$1${commit}`),
);
console.log(`copied ${seen.size} files from ${commit}`);
