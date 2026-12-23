import { describe, expect, test } from 'bun:test';
import { hostExamples } from '../vendor/shader-dsl/examples/hosts/index.ts';
import { hostShown, hostStateOf } from '../src/lib/example-host-state.ts';
import { readExampleDirs } from '../src/lib/example-index.ts';
import { createPlaygroundModel } from '../src/lib/playground-model.ts';
import { readFileSync } from 'node:fs';
import { hostTypes } from './playground-host-types.mjs';
import {
  hostBuild,
  hostCallable,
  hostDiagnostics,
  hostStarter,
} from '../src/scripts/playground-host-service.ts';

const uri = 'file:///kernel-image-invert.shade.ts';
const source = readFileSync(
  'vendor/shader-dsl/examples/gallery/kernel-image-invert/kernel-image-invert.shade.ts',
  'utf8',
);
const read = (file: string) => (file === uri ? source : undefined);

test('an image kernel gets a callable, type-checked host instead of an empty entry list', async () => {
  const host = hostStarter(uri, read);
  expect(host).toContain('void invert(image, target, width, height)');
  expect(host).toContain('putImageData');
  expect(host).not.toContain('program.entries');
  const types = `data:application/json;base64,${Buffer.from(hostTypes(process.cwd())).toString('base64')}`;
  expect(await hostDiagnostics(host, types, read)).toEqual([]);
  expect(hostBuild(host, read).problems).toEqual([]);
}, 30_000);

test('the image starter follows renamed files and functions', () => {
  const renamedUri = 'file:///renamed.shade.ts';
  const renamed = source.replace('function invert(', 'function transform(');
  const host = hostStarter(renamedUri, (file) => (file === renamedUri ? renamed : undefined));
  expect(host).toContain("import { transform } from './renamed.shade.ts'");
  expect(host).toContain('void transform(image, target, width, height)');
});

test('a different storage format keeps the fallback instead of displaying bytes as RGBA8', async () => {
  const changed = source.replaceAll('rgba8unorm', 'rgba16float');
  const host = hostStarter(uri, (file) => (file === uri ? changed : undefined));
  expect(host).toContain('program.entries');
  expect(host).not.toContain('putImageData');
  // The starter is a template string, so only this finds a name the runtime no longer exports.
  const reads = (file: string) => (file === uri ? changed : undefined);
  const types = `data:application/json;base64,${Buffer.from(hostTypes(process.cwd())).toString('base64')}`;
  expect(await hostDiagnostics(host, types, reads)).toEqual([]);
  expect(hostBuild(host, reads).problems).toEqual([]);
}, 30_000);

// The Result tab is host.ts's frame only where the starter calls an entry. A starter that lists
// the entries draws nothing, so the site's runner keeps such a module
// (docs/playground-one-runtime.md, Decisions, 1).
test('only a module whose starter calls an entry hands the Result tab to host.ts', () => {
  const example = (id: string): boolean => {
    const file = `file:///${id}.shade.ts`;
    // Each example sits in a directory of its own: gallery/<id>/ (compiler change 0145).
    const text = readFileSync(`vendor/shader-dsl/examples/gallery/${id}/${id}.shade.ts`, 'utf8');
    const reads = (asked: string) => (asked === file ? text : undefined);
    const calls = hostCallable(file, reads);
    expect(hostStarter(file, reads).includes('program.entries')).toBe(!calls);
    return calls;
  };
  // An image kernel, and a fragment entry that reads only its position.
  expect(example('kernel-image-invert')).toBe(true);
  expect(example('bare-position')).toBe(true);
  // A fragment entry that reads its vertex entry's output (Rule 8.24).
  expect(example('null-values')).toBe(false);
  // A compute entry whose bindings are plain typed arrays: since change 0138 the host face of a
  // storage array is the typed array alone, so the starter writes one and calls the entry.
  expect(example('array-length')).toBe(true);
  // A kernel loop whose bindings the starter cannot write.
  expect(example('loop-kernel')).toBe(false);
});

// The host.ts tab follows the state the compiler records in each example.json (compiler change
// 0145, decision D-a): a pending or none example holds a note and no generated stand-in.
const picker = createPlaygroundModel('en').examples;
const compiler = new Map(readExampleDirs().map((e) => [e.id, e]));

describe('the host.ts tab follows the compiler state of each example in the picker', () => {
  test('the picker lists every example of the compiler and every host example', () => {
    expect(picker.length).toBe(compiler.size + hostExamples.length);
  });

  test('every example in the picker carries the state the compiler records', () => {
    for (const example of picker) {
      expect(example.hostState, `${example.id} has no host state`).toBeDefined();
      const dir = compiler.get(example.id);
      if (dir) expect(example.hostState).toEqual(hostStateOf(example.id, dir.manifest));
      else expect(example.hostState).toEqual({ kind: 'run' });
    }
  });

  test('an example with state run shows its own host.ts', () => {
    const run = picker.filter((e) => e.hostState.kind === 'run');
    expect(run.length).toBeGreaterThan(0);
    for (const example of run) {
      expect(example.host, `${example.id} is "run" and ships no host.ts`).toBeTypeOf('string');
      expect(hostShown(example)).toBe('own');
    }
  });

  test('an example with state pending or none shows the note and no generated host.ts', () => {
    const waiting = picker.filter((e) => e.hostState.kind !== 'run');
    expect(waiting.length).toBeGreaterThan(0);
    for (const example of waiting) {
      expect(example.host, `${example.id} is ${example.hostState.kind} and ships a host.ts`).toBe(
        undefined,
      );
      expect(hostShown(example), `${example.id} gets a stand-in host.ts`).toBe('note');
    }
  });

  test('a file that is no example gets the starter', () => {
    expect(hostShown(undefined)).toBe('starter');
  });

  test('a manifest the site cannot read stops the build', () => {
    expect(() => hostStateOf('x', {})).toThrow('"run", "pending" or "none"');
    expect(() => hostStateOf('x', { host: 'pending' })).toThrow('no "waitsFor"');
    expect(() => hostStateOf('x', { host: 'none' })).toThrow('no "reason"');
  });
});
