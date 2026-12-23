// The files of a build against what Cloudflare takes: one static asset is 25 MiB at most, and a
// larger one fails the deploy after everything else has passed. The compiler's wasm build is the
// file this is about (scripts/compiler-wasm.mjs): raw it is over the limit, and with gzip under it.
//
// Run: node scripts/check-asset-sizes.mjs [dist]
import { readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const LIMIT = 25 * 1024 * 1024;
const dist = process.argv[2] ?? 'dist';
const mib = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MiB`;

const files = readdirSync(dist, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => {
    const file = path.join(entry.parentPath, entry.name);
    return { file: path.relative(dist, file), bytes: statSync(file).size };
  })
  .sort((a, b) => b.bytes - a.bytes);

const over = files.filter((entry) => entry.bytes > LIMIT);
for (const { file, bytes } of over)
  console.error(`[asset-sizes] ${file} is ${mib(bytes)}, over the ${mib(LIMIT)} limit`);

const raw = files.filter(
  (entry) => entry.file.endsWith('.wasm') && /(^|\/)tsc[.-]/.test(entry.file),
);
for (const { file } of raw)
  console.error(`[asset-sizes] ${file} is the raw wasm build; the site ships it with gzip only`);

const packed = files.filter((entry) => /(^|\/)tsc\.wasm\b.*\.gz$/.test(entry.file));
if (packed.length !== 1)
  console.error(`[asset-sizes] the build holds ${packed.length} packed wasm builds, and needs one`);

if (files.length === 0) console.error(`[asset-sizes] ${dist} holds no file`);
if (over.length + raw.length > 0 || packed.length !== 1 || files.length === 0) process.exit(1);
console.log(
  `[asset-sizes] ${files.length} files, the largest ${files[0].file} at ${mib(files[0].bytes)}`,
);
