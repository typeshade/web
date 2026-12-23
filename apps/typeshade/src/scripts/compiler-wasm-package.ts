// What `@typescript/typescript-wasip1-wasm` resolves to in the browser (astro.config.mjs).
//
// `initCompiler()` with no argument loads the wasm build from that package. The import alone would
// make Vite write the raw 53.7 MB file into the build, over the size Cloudflare takes. The site
// always passes the build it ships (./compiler-start.ts), so nothing reads this value. The worker
// is one script, which runs this module as it loads: it must do nothing.
export const wasmURL = undefined;
