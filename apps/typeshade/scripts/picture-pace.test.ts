import { expect, test } from 'bun:test';
import { clocks } from '../src/pictures/mugunghwa/pace.ts';

const FRAME = 1 / 60;
const run = (late: number, seconds: number) => {
  const c = clocks(1.4);
  return Array.from({ length: Math.round(seconds / FRAME) }, (_, i) =>
    c.step(FRAME, i * FRAME >= late),
  );
};
const steps = (values: readonly number[]) => values.slice(1).map((v, i) => v - values[i]!);

test('the branch grows at one speed, however late the flowers are ready', () => {
  for (const late of [0, 0.4, 3])
    for (const by of steps(run(late, 5).map((t) => t.wood))) expect(by).toBeCloseTo(1.4 * FRAME, 6);
});

test('leaves and flowers keep the time of the branch where they are ready in time', () => {
  for (const { wood, rest } of run(0.1, 5)) expect(rest).toBeCloseTo(wood, 6);
});

test('late leaves and flowers start at the first leaf and catch up without a jump', () => {
  const frames = run(0.4, 5);
  const waiting = frames.filter((_, i) => i * FRAME < 0.4);
  expect(waiting.at(-1)!.rest).toBeCloseTo(0.36, 6);
  for (const by of steps(frames.map((t) => t.rest))) {
    expect(by).toBeGreaterThanOrEqual(-1e-9);
    expect(by).toBeLessThanOrEqual(2 * 1.4 * FRAME + 1e-9);
  }
  expect(frames.at(-1)!.wood - frames.at(-1)!.rest).toBeLessThan(0.01);
});
