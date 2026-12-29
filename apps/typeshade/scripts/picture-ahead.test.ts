import { expect, test } from 'bun:test';
import { oneAhead } from '../src/pictures/ahead.ts';

const settled = async (p: Promise<void>) => {
  let done = false;
  void p.then(() => (done = true));
  for (let i = 0; i < 5; i++) await Promise.resolve();
  return done;
};

test('one frame may be on its way while the next is recorded, and no more', async () => {
  const ahead = oneAhead();
  const first = Promise.withResolvers<void>();
  const second = Promise.withResolvers<void>();
  expect(await settled(ahead(first.promise))).toBe(true);
  const next = ahead(second.promise);
  expect(await settled(next)).toBe(false);
  first.resolve();
  expect(await settled(next)).toBe(true);
});

test('a frame that fails stops the loop', async () => {
  const ahead = oneAhead();
  const failed = Promise.reject(new Error('lost'));
  await ahead(failed);
  expect(ahead(Promise.resolve())).rejects.toThrow('lost');
});
