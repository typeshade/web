// The compiler for a reader's browser: TypeScript's wasm build with gzip, as one static asset.
// The raw file is 53.7 MB, over the 25 MiB that Cloudflare takes for one static asset; with gzip
// it is about 13.5 MB. src/scripts/compiler-start.ts downloads it in a Worker, unpacks it and
// gives the bytes to `initCompiler`.
//
// It is a Vite plugin with one virtual module, `virtual:compiler-wasm`, which exports the asset's
// `url` and its size in `bytes`. The asset is in no page's bundle: a reader who edits nothing
// never downloads it.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const ID = 'virtual:compiler-wasm';
const RESOLVED = `\0${ID}`;
const DEV_PATH = '/@compiler-wasm.gz';
/** The packages of vendor/package.json, whose versions the pinned compiler names. */
const PACKAGES = ['typescript', '@typescript/typescript-wasip1-wasm'];
const WASM = 'vendor/node_modules/@typescript/typescript-wasip1-wasm/lib/tsc.wasm';

/** Stops a build whose vendor/package.json is behind the compiler after a pin move. */
function verifyVersions(root) {
  const read = (file) => JSON.parse(readFileSync(path.join(root, 'vendor', file), 'utf8'));
  const ours = read('package.json').dependencies;
  const compiler = read('shader-dsl/package.json');
  const theirs = { ...compiler.peerDependencies, ...compiler.dependencies };
  for (const name of PACKAGES)
    if (ours[name] !== theirs[name])
      throw new Error(
        `[compiler-wasm] the pinned compiler needs ${name} ${theirs[name]}, and vendor/package.json ` +
          `gives it ${ours[name]}. Set the version there and run pnpm install.`,
      );
}

export function compilerWasm(root) {
  verifyVersions(root);
  let packed;
  const build = () => (packed ??= gzipSync(readFileSync(path.join(root, WASM)), { level: 9 }));
  let serving = false;
  return {
    name: 'typeshade:compiler-wasm',
    configResolved(config) {
      serving = config.command === 'serve';
    },
    resolveId(id) {
      return id === ID ? RESOLVED : undefined;
    },
    load(id) {
      if (id !== RESOLVED) return undefined;
      const bytes = `export const bytes = ${build().length};`;
      if (serving) return `export const url = ${JSON.stringify(DEV_PATH)};\n${bytes}`;
      const ref = this.emitFile({ type: 'asset', name: 'tsc.wasm.gz', source: build() });
      return `export const url = import.meta.ROLLUP_FILE_URL_${ref};\n${bytes}`;
    },
    configureServer(server) {
      server.middlewares.use(DEV_PATH, (_request, response) => {
        response.setHeader('Content-Type', 'application/gzip');
        response.end(build());
      });
    },
  };
}
