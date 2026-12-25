// Holds the strokes of the Irworobongdo to the numbers they have now, so that a change to the code that
// writes them cannot move the picture without a word. A change that is meant to move it writes the new
// hash here, and its pull request shows the picture before and after.
import { createHash } from 'node:crypto';
import { describe, expect, test } from 'bun:test';
import { FLOATS, KIND, write } from '../src/pictures/engine/stroke.ts';
import { paintLand, paintPine, paintSea } from '../src/pictures/ilwol/picture.ts';

const LAYERS = {
  land: {
    paint: paintLand,
    strokes: 5619,
    hash: '9bd52cecb60dbbd5e2b523bd32da3f945f14746ce0002c7a04d85b7ca24b3344',
  },
  sea: {
    paint: paintSea,
    strokes: 14586,
    hash: '944d37949911fa7351210a0bb76cc1074e84cc9a1c9bc18a171b7a68387a56ff',
  },
  pine: {
    paint: paintPine,
    strokes: 19831,
    hash: '8f827fa98de5be15e832f65378077087ddc63e8275183018a1961ff19a88c07e',
  },
};

test('a stroke is written in the order that bake.shade.ts reads it', () => {
  const data: number[] = [];
  write(data, {
    a: [0, 1, 2, 3],
    b: [4, 5, 6, 7],
    ink: [8, 9, 10],
    alpha: 11,
    rim: [12, 13, 14, 15],
    kind: KIND.rock,
    wide: 17,
    dry: 18,
    own: 19,
    when: [20, 21, 22, 23],
  });
  expect(data).toHaveLength(FLOATS);
  expect(data[16]).toBe(KIND.rock);
  expect(data.filter((_, i) => i !== 16)).toEqual(
    Array.from({ length: FLOATS }, (_, i) => i).filter((i) => i !== 16),
  );
});

describe('the strokes of the Irworobongdo', () => {
  for (const [name, { paint, strokes, hash }] of Object.entries(LAYERS))
    test(name, () => {
      const data = paint();
      expect(data.length / FLOATS).toBe(strokes);
      expect(data.every(Number.isFinite)).toBe(true);
      const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
      expect(createHash('sha256').update(bytes).digest('hex')).toBe(hash);
    });
});
