import { expect, test } from 'bun:test';
import path from 'node:path';
import { pacerOptions } from '../src/ocean-demo/public-pacer.ts';
import { oceanPublicPacer } from './ocean-pacer-plugin.mjs';

const root = path.resolve(import.meta.dir, '..');
const query = (params: Record<string, number>) => (k: string, d: number) => params[k] ?? d;

test('the public page has no hard stop and no pacer sleep by default', () => {
  const o = pacerOptions(query({}));
  expect(o.hardMs).toBe(Infinity);
  expect(o.duty).toBe(1);
  expect(o.budgetMs).toBe(8); // adaptive tile sizing keeps its budget
});

test('hardms, duty and budgetms still set the options explicitly', () => {
  const o = pacerOptions(query({ hardms: 10, duty: 0.7, budgetms: 4 }));
  expect(o).toMatchObject({ hardMs: 10, duty: 0.7, budgetMs: 4 });
});

test('the renderer imports reach the public pacer, the wrapper reaches the original', () => {
  const plugin = oceanPublicPacer(root);
  const at = (f: string) => path.join(root, 'src/ocean-demo', f);
  expect(plugin.resolveId('./pacer.ts', at('renderer/scene.ts'))).toBe(at('public-pacer.ts'));
  expect(plugin.resolveId('./pacer.ts', at('renderer/sim.ts'))).toBe(at('public-pacer.ts'));
  expect(plugin.resolveId('./renderer/pacer.ts', at('public-pacer.ts'))).toBeNull();
  expect(plugin.resolveId('./pacer.ts', at('main.ts'))).toBeNull();
});
