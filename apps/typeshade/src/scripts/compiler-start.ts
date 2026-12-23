// The start of the compiler, inside a Worker. The compiler reads TypeScript through the wasm build
// of TypeScript 7.1, so nothing compiles before that build has arrived and runs. The page asks for
// the start (./compiler-link.ts); both compiler workers, the Playground's and the live examples',
// answer through this module.
import { initCompiler } from '../../vendor/shader-dsl/src/wasm.ts';

/** The wasm build with gzip, as `virtual:compiler-wasm` names it. */
export interface CompilerBuild {
  readonly url: string;
  /** The size of the download, for the progress line. */
  readonly bytes: number;
}

export interface CompilerStart {
  readonly kind: 'compiler-start';
  readonly build: CompilerBuild;
}

export type CompilerState =
  | { readonly state: 'starting'; readonly loaded: number; readonly total: number }
  | { readonly state: 'ready' }
  | { readonly state: 'failed'; readonly reason: string };

export type CompilerNews = { readonly kind: 'compiler' } & CompilerState;

export const isCompilerStart = (message: { readonly kind: string }): message is CompilerStart =>
  message.kind === 'compiler-start';

/** How many bytes arrive between two progress messages. */
const PROGRESS_STEP = 256 * 1024;

const joined = (a: Uint8Array, b: Uint8Array): Uint8Array<ArrayBuffer> => {
  const both = new Uint8Array(a.length + b.length);
  both.set(a);
  both.set(b, a.length);
  return both;
};

/** The wasm build as a response that compiles while it downloads. A server that named the gzip
 *  encoding has already made the browser unpack the file, so the first bytes decide. */
async function wasmBuild(url: string, onBytes: (loaded: number) => void): Promise<Response> {
  const response = await fetch(url);
  if (!response.ok || !response.body)
    throw new Error(`the server answered ${response.status} for ${url}`);
  const reader = response.body.getReader();
  let loaded = 0;
  const read = async (): Promise<Uint8Array<ArrayBuffer> | undefined> => {
    const { done, value } = await reader.read();
    if (done) return undefined;
    loaded += value.length;
    onBytes(loaded);
    return value;
  };
  let head = new Uint8Array(0);
  while (head.length < 2) {
    const chunk = await read();
    if (!chunk) throw new Error(`${url} is empty`);
    head = joined(head, chunk);
  }
  const bytes = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start: (controller) => controller.enqueue(head),
    async pull(controller) {
      const chunk = await read();
      if (chunk) controller.enqueue(chunk);
      else controller.close();
    },
    cancel: (reason) => reader.cancel(reason),
  });
  const packed = head[0] === 0x1f && head[1] === 0x8b;
  return new Response(packed ? bytes.pipeThrough(new DecompressionStream('gzip')) : bytes, {
    headers: { 'content-type': 'application/wasm' },
  });
}

/** Starts the compiler of this worker and tells the page how far it is. Never rejects: a start
 *  that fails is news too, and the page then opens a new worker. */
export async function startCompiler(build: CompilerBuild): Promise<void> {
  const tell = (news: CompilerState): void =>
    (self as unknown as Worker).postMessage({ kind: 'compiler', ...news } satisfies CompilerNews);
  let told = 0;
  try {
    tell({ state: 'starting', loaded: 0, total: build.bytes });
    const response = await wasmBuild(build.url, (loaded) => {
      if (loaded - told < PROGRESS_STEP && loaded < build.bytes) return;
      told = loaded;
      // An encoding the browser unpacked counts unpacked bytes, which pass the size on the wire.
      tell({ state: 'starting', loaded: Math.min(loaded, build.bytes), total: build.bytes });
    });
    await initCompiler(response);
    tell({ state: 'ready' });
  } catch (error) {
    tell({ state: 'failed', reason: error instanceof Error ? error.message : String(error) });
  }
}
