// Vite plugin: the ocean demo's renderer imports `./pacer.ts`; the public page gets
// src/ocean-demo/public-pacer.ts instead, which wraps the same file with public defaults.
// renderer/ is an unchanged copy (scripts/import-ocean-renderer.mjs), so the swap lives here.
import path from 'node:path';

export function oceanPublicPacer(root) {
  const demo = path.join(root, 'src/ocean-demo');
  const vendored = path.join(demo, 'renderer/pacer.ts');
  const wrapper = path.join(demo, 'public-pacer.ts');
  return {
    name: 'typeshade:ocean-public-pacer',
    enforce: 'pre',
    resolveId(source, importer) {
      if (!importer || path.resolve(importer) === wrapper) return null;
      if (!path.resolve(importer).startsWith(path.join(demo, 'renderer') + path.sep)) return null;
      if (!source.startsWith('.')) return null;
      return path.resolve(path.dirname(importer), source) === vendored ? wrapper : null;
    },
  };
}
