import { describe, expect, test } from 'bun:test';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ARTIFACTS, NO_STILL_REASONS, PLAYGROUND_STILL_EXAMPLES } from './artifacts.mjs';
import { createPlaygroundModel } from '../src/lib/playground-model.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const stillFile = (id: string) => path.join(root, 'public', 'stills', `${id}.webp`);
const reasons = NO_STILL_REASONS as Record<string, string>;
const groups = createPlaygroundModel('en').galleryGroups;
const tiles = groups.flatMap((group) => group.tiles.map((tile) => ({ group: group.key, ...tile })));

describe('every gallery tile of the Playground shows a picture or says why it has none', () => {
  test('the gallery has tiles', () => {
    expect(tiles.length).toBeGreaterThan(100);
  });

  test('each tile has a still file or a recorded reason, never neither', () => {
    const neither = tiles
      .filter((tile) => !existsSync(stillFile(tile.id)) && reasons[tile.id] === undefined)
      .map((tile) => `${tile.group}/${tile.id}`);
    expect(neither).toEqual([]);
  });

  test('a tile with a still file has no reason, so the reason is never stale', () => {
    const both = tiles
      .filter((tile) => existsSync(stillFile(tile.id)) && reasons[tile.id] !== undefined)
      .map((tile) => `${tile.group}/${tile.id}`);
    expect(both).toEqual([]);
  });

  test('a tile shows its still whenever the file exists, host example or not', () => {
    const hidden = tiles
      .filter((tile) => existsSync(stillFile(tile.id)) && !tile.still)
      .map((tile) => `${tile.group}/${tile.id}`);
    expect(hidden).toEqual([]);
  });

  test('a tile marked as having a still has the file', () => {
    const missing = tiles
      .filter((tile) => tile.still && !existsSync(stillFile(tile.id)))
      .map((tile) => `${tile.group}/${tile.id}`);
    expect(missing).toEqual([]);
  });
});

describe('the Playground stills belong to tiles', () => {
  test('each id of PLAYGROUND_STILL_EXAMPLES is a gallery tile that shows its still', () => {
    const shown = new Set(tiles.filter((tile) => tile.still).map((tile) => tile.id));
    expect(PLAYGROUND_STILL_EXAMPLES.filter((id) => !shown.has(id))).toEqual([]);
  });
});

describe('every still the build lists exists with its hash', () => {
  test('each listed still has its .webp and .sha256', () => {
    const missing = ARTIFACTS.filter(({ file }) => file.startsWith('stills/'))
      .flatMap(({ file }) => [file, `${file}.sha256`])
      .filter((file) => !existsSync(path.join(root, 'public', file)));
    expect(missing).toEqual([]);
  });
});
