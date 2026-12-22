// The page's end of the live examples' compiler: one worker for a page, however many examples it
// holds. Importing this module loads no compiler. `startLiveCompiler()` does, on the first edit.
import { bytes, url } from 'virtual:compiler-wasm';
import { createCompilerLink, megabytes, type CompilerLink } from './compiler-link.ts';
import type { LiveCompileResult } from './live-shader-compile.ts';
import type { LiveCompileReply, LiveCompileRequest } from './live-shader-worker.ts';

interface Waiting {
  resolve(result: LiveCompileResult | undefined): void;
  reject(error: Error): void;
}

const waiting = new Map<number, Waiting>();
let link: CompilerLink<LiveCompileRequest> | undefined;
/** The last request of each example, by its id. */
const latest = new Map<string, number>();
let requests = 0;

/** Lets go of a worker that did not start or that stopped. The next edit opens a new one. */
function lose(reason: string): void {
  link?.dispose();
  link = undefined;
  const lost = [...waiting.values()];
  waiting.clear();
  for (const each of lost) each.reject(new Error(reason));
}

/** Opens the worker, unless it is open. */
export function startLiveCompiler(): void {
  if (link) return;
  link = createCompilerLink<LiveCompileRequest, LiveCompileReply>(
    () => new Worker(new URL('./live-shader-worker.ts', import.meta.url), { type: 'module' }),
    { url, bytes },
    {
      onState(state) {
        if (state.state === 'failed') lose(state.reason);
      },
      onReply(message) {
        const asked = waiting.get(message.request);
        waiting.delete(message.request);
        if (message.ok) asked?.resolve(message.result);
        else asked?.reject(new Error(message.message));
      },
      onStopped: lose,
    },
  );
  link.start();
}

/** The size of the compiler's download, in megabytes, for the line a reader waits under. */
export const COMPILER_MEGABYTES = megabytes(bytes);

/** Compiles in the worker. Rejects when the compiler did not start or stopped. While the compiler
 *  loads, only an example's last request waits, and an earlier one resolves to nothing. */
export function compileInWorker(
  request: Omit<LiveCompileRequest, 'kind' | 'request'>,
): Promise<LiveCompileResult | undefined> {
  startLiveCompiler();
  requests += 1;
  const id = requests;
  latest.set(request.id, id);
  return new Promise((resolve, reject) => {
    waiting.set(id, { resolve, reject });
    // A start that failed at once has already let the link go.
    if (link)
      link.post({ ...request, kind: 'compile', request: id }, () => {
        if (latest.get(request.id) === id) return false;
        waiting.delete(id);
        resolve(undefined);
        return true;
      });
    else lose('the browser opened no worker');
  });
}
