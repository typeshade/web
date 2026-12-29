import { expect, test } from 'bun:test';
import { atRest } from './check-projects.mjs';

/** A page that records what `atRest` asks of it, in order. */
function fakePage(log: string[]) {
  return {
    evaluate: async (_read: unknown, on?: boolean) => {
      log.push(on === undefined ? 'drain' : `idle ${on}`);
    },
    waitForTimeout: async () => {},
  };
}

test('the photograph is taken with the drawing stopped and the queue drained', async () => {
  const log: string[] = [];
  const taken = await atRest(fakePage(log), async () => {
    log.push('photograph');
    return 'shot';
  });
  expect(taken).toBe('shot');
  expect(log).toEqual(['idle true', 'drain', 'photograph', 'idle false']);
});

test('drawing resumes when the photograph fails', async () => {
  const log: string[] = [];
  const failing = atRest(fakePage(log), () => Promise.reject(new Error('timed out')));
  await expect(failing).rejects.toThrow('timed out');
  expect(log.at(-1)).toBe('idle false');
});
