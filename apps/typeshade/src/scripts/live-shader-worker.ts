// The compiler worker of the live examples. One worker serves every example on a page. The page
// opens it on the first edit (./live-shader-compiler.ts) and holds its compiles until the
// compiler runs.
import type { ControlProps } from '../lib/live-shader-contract.ts';
import type { LiveProject } from '../lib/live-shader-project.ts';
import { isCompilerStart, startCompiler, type CompilerStart } from './compiler-start.ts';
import { compileLive, type LiveCompileResult } from './live-shader-compile.ts';

export interface LiveCompileRequest {
  readonly kind: 'compile';
  readonly request: number;
  readonly id: string;
  readonly title: string;
  readonly source: string;
  readonly props: ControlProps;
  readonly project: LiveProject;
}

export type LiveCompileReply = { readonly request: number } & (
  | { readonly ok: true; readonly result: LiveCompileResult }
  | { readonly ok: false; readonly message: string }
);

const reply = (message: LiveCompileReply): void => (self as unknown as Worker).postMessage(message);

self.addEventListener('message', (event: MessageEvent<LiveCompileRequest | CompilerStart>) => {
  const message = event.data;
  if (isCompilerStart(message)) {
    void startCompiler(message.build);
    return;
  }
  const { request, id, title, source, props, project } = message;
  try {
    reply({ request, ok: true, result: compileLive(id, title, source, props, project) });
  } catch (error) {
    reply({ request, ok: false, message: error instanceof Error ? error.message : String(error) });
  }
});
