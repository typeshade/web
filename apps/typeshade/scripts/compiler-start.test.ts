// The start of the compiler in a worker, over the build the site ships: TypeScript's wasm with
// gzip. This file is a process of its own, since a compiler that already runs ignores the start.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { compile } from '../vendor/shader-dsl/src/compiler/ts/compile.ts';
import { runningReactorFromDisk } from '../vendor/shader-dsl/src/compiler/ts/program/wasm-reactor.ts';
import { startCompiler, type CompilerNews } from '../src/scripts/compiler-start.ts';

const wasm = readFileSync(
  new URL(
    '../vendor/node_modules/@typescript/typescript-wasip1-wasm/lib/tsc.wasm',
    import.meta.url,
  ),
);
const packed = gzipSync(wasm, { level: 1 });
const news: CompilerNews[] = [];
const previous = globalThis.self;
let server: ReturnType<typeof Bun.serve>;
const at = (name: string): string => new URL(name, server.url).href;

beforeAll(() => {
  Object.assign(globalThis, {
    self: { postMessage: (message: CompilerNews) => news.push(message) },
  });
  server = Bun.serve({
    port: 0,
    fetch(request) {
      const name = new URL(request.url).pathname;
      if (name === '/tsc.wasm.gz') return new Response(packed);
      if (name === '/cut.wasm.gz') return new Response(packed.subarray(0, packed.length / 2));
      if (name === '/empty.wasm.gz') return new Response(new Uint8Array());
      return new Response('not found', { status: 404 });
    },
  });
});
afterAll(() => {
  Object.assign(globalThis, { self: previous });
  void server.stop(true);
});

test('a missing, an empty and a cut build are reported, and leave nothing behind', async () => {
  for (const [name, reason] of [
    ['gone.wasm.gz', 'answered 404'],
    ['empty.wasm.gz', 'is empty'],
    ['cut.wasm.gz', 'could not load'],
  ] as const) {
    news.length = 0;
    await startCompiler({ url: at(name), bytes: packed.length });
    const last = news.at(-1);
    expect(last?.state).toBe('failed');
    if (last?.state === 'failed') expect(last.reason).toContain(reason);
  }
});

test('the packed build starts the compiler and counts what arrives', async () => {
  news.length = 0;
  await startCompiler({ url: at('tsc.wasm.gz'), bytes: packed.length });
  expect(news.at(-1)).toEqual({ kind: 'compiler', state: 'ready' });
  const counted = news.flatMap((each) => (each.state === 'starting' ? [each.loaded] : []));
  expect(counted[0]).toBe(0);
  expect(counted.at(-1)).toBe(packed.length);
  expect([...counted].sort((a, b) => a - b)).toEqual(counted);

  const { diagnostics, wgsl } = compile('"use typeshade";\nfunction one(): f32 { return 1.0; }');
  expect(diagnostics.filter((each) => each.category === 'error')).toEqual([]);
  expect(wgsl).toContain('fn one');
  // The compiler ran on the build above, and not on one it found by itself.
  expect(runningReactorFromDisk()).toBe(false);
});
