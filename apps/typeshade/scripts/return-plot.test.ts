import { describe, expect, test } from 'bun:test';
import { MAX_SERIES, isImageLike, plotSeriesOf } from '../src/lib/return-plot.ts';

const labels = (value: unknown, args: readonly unknown[] = []) =>
  plotSeriesOf(value, args).map((series) => series.label);

describe('which values a host run returns are plotted when the run draws nothing', () => {
  test('a typed array is one series', () => {
    const [series] = plotSeriesOf(Float32Array.from([0, 2, 4]));
    expect(series?.values).toEqual([0, 2, 4]);
    expect(series?.width).toBeUndefined();
  });

  test('an array of numbers is one series, and a mixed array is none', () => {
    expect(plotSeriesOf([1, 2, 3])).toHaveLength(1);
    expect(plotSeriesOf([1, 'a'])).toEqual([]);
  });

  test('an array of equal rows of numbers is one series, flattened row by row', () => {
    expect(
      plotSeriesOf([
        [1, 2],
        [3, 4],
      ])[0]?.values,
    ).toEqual([1, 2, 3, 4]);
    expect(labels({ pos: [[0, 1, 2, 3]], vel: [[4, 5, 6, 7]] })).toEqual(['pos', 'vel']);
    expect(plotSeriesOf([[1, 2], [3]])).toEqual([]);
    expect(plotSeriesOf([[1, 'a']])).toEqual([]);
    expect(plotSeriesOf([[]])).toEqual([]);
  });

  test('a number is one bar, and a non-finite number is none', () => {
    expect(plotSeriesOf(55)[0]?.values).toEqual([55]);
    expect(plotSeriesOf(Number.NaN)).toEqual([]);
  });

  test('two numeric arguments whose product is the length make an image', () => {
    const [series] = plotSeriesOf(new Float32Array(256), [16, 16]);
    expect([series?.width, series?.height]).toEqual([16, 16]);
    expect(plotSeriesOf(new Float32Array(256), [1024, 8])[0]?.width).toBeUndefined();
    expect(plotSeriesOf(new Float32Array(100), [100])[0]?.width).toBeUndefined();
  });

  test('one numeric argument whose square is the length makes a square image', () => {
    const [series] = plotSeriesOf(new Float32Array(1024), [32]);
    expect([series?.width, series?.height]).toEqual([32, 32]);
    expect(plotSeriesOf(new Float32Array(1000), [32])[0]?.width).toBeUndefined();
    expect(plotSeriesOf(new Float32Array(1), [1])[0]?.width).toBeUndefined();
  });

  test('an object gives each typed array in it, to two levels, and not its scalars', () => {
    const result = {
      values: new Float32Array(3),
      total: 9,
      deep: { more: [1, 2], cut: { x: [1] } },
    };
    expect(labels(result)).toEqual(['values', 'deep.more']);
  });

  test('an object with no array gives its numbers as one series', () => {
    expect(plotSeriesOf({ sum: 3, name: 'x', n: 4 })[0]?.values).toEqual([3, 4]);
  });

  test('no more than the most series are stacked', () => {
    const many = Object.fromEntries(Array.from({ length: 9 }, (_, i) => [`a${i}`, [i + 1]]));
    expect(plotSeriesOf(many)).toHaveLength(MAX_SERIES);
  });

  test('a Set, a Map, a string, a boolean, nothing and an empty array are not plotted', () => {
    for (const value of [
      new Set([1]),
      new Map([[1, 2]]),
      'text',
      true,
      undefined,
      null,
      [],
      new Float32Array(0),
    ])
      expect(plotSeriesOf(value)).toEqual([]);
  });

  test('an image with pixels is painted by the frame, not plotted', () => {
    const image = { width: 2, height: 2, rgba: new Uint8Array(16) };
    expect(isImageLike({ image })).toBe(true);
    expect(isImageLike(image)).toBe(true);
    expect(plotSeriesOf({ image })).toEqual([]);
  });
});
