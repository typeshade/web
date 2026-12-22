// The page's end of a compiler worker. A page that shows examples makes a link and opens nothing:
// the worker, its script and the wasm build load on `start()`, which the page calls when a reader
// needs the compiler. Until the compiler runs, the link holds the messages, in order, so a start
// that failed is tried again without the page repeating itself.
//
// Nothing here imports the compiler.
import type {
  CompilerBuild,
  CompilerNews,
  CompilerStart,
  CompilerState,
} from './compiler-start.ts';

export interface CompilerLink<Message> {
  /** Opens the worker and starts its compiler. Does nothing while one starts or runs, and tries
   *  again after a start that failed. */
  start(): void;
  /** Sends a message, now or when the compiler runs. A held message is left out when `outdated`
   *  says at that moment that nobody waits for it. */
  post(message: Message, outdated?: () => boolean): void;
  dispose(): void;
}

export interface CompilerLinkEvents<Reply> {
  /** The compiler's start: how much has arrived, that it runs, or why it does not. */
  onState(state: CompilerState): void;
  onReply(reply: Reply): void;
  /** The worker stopped after the compiler ran. The link sends nothing from then on. */
  onStopped(message: string): void;
}

export function createCompilerLink<Message extends { readonly kind: string }, Reply>(
  open: () => Worker,
  build: CompilerBuild,
  events: CompilerLinkEvents<Reply>,
): CompilerLink<Message> {
  let worker: Worker | undefined;
  let phase: 'idle' | 'starting' | 'ready' | 'stopped' = 'idle';
  let held: { readonly message: Message; readonly outdated?: () => boolean }[] = [];

  const drop = (): void => {
    worker?.terminate();
    worker = undefined;
  };
  const notStarted = (reason: string): void => {
    drop();
    phase = 'idle';
    events.onState({ state: 'failed', reason });
  };
  const stopped = (message: string): void => {
    drop();
    phase = 'stopped';
    held = [];
    events.onStopped(message);
  };
  const send = (message: Message): void => {
    try {
      worker?.postMessage(message);
    } catch (error) {
      stopped(error instanceof Error ? error.message : String(error));
    }
  };

  return {
    start() {
      if (phase !== 'idle') return;
      phase = 'starting';
      let opened: Worker;
      try {
        opened = open();
      } catch (error) {
        notStarted(error instanceof Error ? error.message : String(error));
        return;
      }
      worker = opened;
      const failed = (message: string): void => {
        // A worker that was dropped can still report.
        if (worker !== opened) return;
        if (phase === 'starting') notStarted(message);
        else stopped(message);
      };
      opened.addEventListener('error', (event) => failed(event.message || 'the worker stopped'));
      opened.addEventListener('messageerror', () => failed('DataCloneError'));
      opened.addEventListener('message', (event: MessageEvent<CompilerNews | Reply>) => {
        if (worker !== opened) return;
        const message = event.data;
        const news = message as Partial<CompilerNews>;
        if (news.kind !== 'compiler') {
          events.onReply(message as Reply);
          return;
        }
        const state = message as CompilerNews;
        if (state.state === 'failed') {
          notStarted(state.reason);
          return;
        }
        if (state.state === 'ready') {
          phase = 'ready';
          const waiting = held;
          held = [];
          for (const each of waiting) if (!each.outdated?.()) send(each.message);
        }
        events.onState(state);
      });
      opened.postMessage({ kind: 'compiler-start', build } satisfies CompilerStart);
    },
    post(message, outdated) {
      if (phase === 'ready') send(message);
      else if (phase !== 'stopped') held.push({ message, outdated });
    },
    dispose() {
      drop();
      phase = 'stopped';
      held = [];
    },
  };
}

/** A size as a reader sees it, in megabytes. */
export const megabytes = (bytes: number): string => (bytes / 1_000_000).toFixed(1);
