import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { checkNoRuntime } from './early-picture.mjs';
import { manifestOf, moduleOf, viewOf } from './picture-shaders.mjs';

const host = path.join(import.meta.dir, '../src/pictures/host.ts');
const folder = mkdtempSync(path.join(tmpdir(), 'picture-shaders-'));
let modules = 0;

const shader = (body: string) => `"use typeshade";\n${body}`;
const generate = (source: string) => {
  const manifest = manifestOf(source, 'test.shade.ts');
  return moduleOf(manifest, source, 'test.shade.ts', host);
};
const load = async (source: string) => {
  const file = path.join(folder, `module${modules++}.ts`);
  writeFileSync(file, generate(source));
  return (await import(file)).default;
};

/** A struct whose fields leave gaps: a vec3 starts at 16, and the f32 after it shares its row. */
const PADDED = shader(`
class Scene { a: f32; b: vec3; c: f32; d: vec2; n: u32; }
declare const scene: uniform<Scene>;
declare const rows: storage<array<f32>>;
@vertex
export function vs(i: builtin<"vertex_index">): builtin<"position"> {
  return vec4(scene.b, scene.a + scene.c + scene.d.x + f32(scene.n) + rows[i]);
}
@fragment
export function fs(): vec4 {
  return vec4(scene.a);
}
`);

describe('the generator', () => {
  test('packs a uniform struct at the offsets the compiler reflects', async () => {
    const program = await load(PADDED);
    const { pack, size } = program.bindings.scene;
    expect(size).toBe(48);
    const data = new DataView(new ArrayBuffer(size + 16));
    pack({ a: 1, b: [2, 3, 4], c: 5, d: [6, 7], n: 8 }, data, 16, 'here');
    const float = (at: number) => data.getFloat32(16 + at, true);
    expect([0, 16, 20, 24, 28, 32, 36].map(float)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(data.getUint32(16 + 40, true)).toBe(8);
    expect(program.bindings.rows.layout).toEqual({ buffer: { type: 'read-only-storage' } });
    expect(program.entries.vs).toMatchObject({ emitted: 'vs', stage: 'vertex' });
    expect(program.entries.fs).toMatchObject({ targets: 1, bindings: ['scene'] });
  });

  test('refuses a wrong value and names it', async () => {
    const { pack } = (await load(PADDED)).bindings.scene;
    const data = new DataView(new ArrayBuffer(48));
    const good = { a: 1, b: [2, 3, 4], c: 5, d: [6, 7], n: 8 };
    expect(() => pack({ ...good, b: [1, 2] }, data, 0, 'x')).toThrow('field "b" takes 3 numbers');
    expect(() => pack({ ...good, n: -1 }, data, 0, 'x')).toThrow('field "n" takes u32');
    expect(() => pack({ ...good, e: 1 }, data, 0, 'x')).toThrow('"e" is not a field');
    expect(() => pack({ ...good, a: undefined }, data, 0, 'x')).toThrow('"a" is not given');
  });

  test('fails on what it does not know', () => {
    const compute = shader(`
declare const out: storage<array<f32>, read_write>;
@compute @workgroup_size(1)
export function main(@builtin("global_invocation_id") id: vec3<u32>) { out[id.x] = 1.0; }
`);
    expect(() => generate(compute)).toThrow(/picture-shaders/);
    const matrix = shader(`
class Scene { m: mat4x4<f32>; }
declare const scene: uniform<Scene>;
@vertex
export function vs(): builtin<"position"> { return scene.m * vec4(1.0); }
@fragment
export function fs(): vec4 { return vec4(1.0); }
`);
    expect(() => generate(matrix)).toThrow('field "m" is a matrix, which it cannot pack');
    const override = shader(`
declare const k: override<f32> ;
@vertex
export function vs(): builtin<"position"> { return vec4(k); }
@fragment
export function fs(): vec4 { return vec4(1.0); }
`);
    expect(() => generate(override)).toThrow(/picture-shaders/);
  });

  test('writes the types of each entry', () => {
    const view = viewOf(manifestOf(PADDED, 'test.shade.ts'), PADDED, 'test.shade.ts');
    expect(view).toContain('vs: { scene: B_scene; rows: B_rows };');
    expect(view).toContain('fs: { scene: B_scene };');
    expect(view).toContain('readonly b: ArrayLike<number>');
  });
});

describe('the device of a picture', () => {
  const calls: string[] = [];
  const pass = {
    setPipeline() {},
    setBindGroup() {},
    draw: (count: number, instances: number) => calls.push(`draw ${count} ${instances}`),
    end() {},
  };
  const raw = {
    limits: { minUniformBufferOffsetAlignment: 256 },
    createBindGroupLayout: () => ({}),
    createShaderModule: () => ({}),
    createPipelineLayout: () => ({}),
    createRenderPipelineAsync: async () => ({}),
    createBuffer: ({ size }: { size: number }) => {
      calls.push(`buffer ${size}`);
      return new (globalThis as any).GPUBuffer();
    },
    createBindGroup: ({ entries }: { entries: { resource: { offset?: number } }[] }) => {
      calls.push(`group ${entries[0]!.resource.offset}`);
      return {};
    },
    createCommandEncoder: () => ({ beginRenderPass: () => pass, finish: () => ({}) }),
    pushErrorScope() {},
    popErrorScope: async () => null,
    queue: {
      writeBuffer: (_b: unknown, _at: number, _d: unknown, _from: number, size: number) =>
        calls.push(`write ${size}`),
      submit() {},
      onSubmittedWorkDone: async () => undefined,
    },
  };
  const names = ['GPUBuffer', 'GPUSampler', 'GPUTexture', 'GPUTextureView'] as const;
  beforeAll(() => {
    for (const name of names) (globalThis as any)[name] = class {};
    (globalThis as any).GPUBufferUsage = { UNIFORM: 64, COPY_DST: 8 };
  });
  afterAll(() => {
    for (const name of [...names, 'GPUBufferUsage']) delete (globalThis as any)[name];
    rmSync(folder, { recursive: true, force: true });
  });

  const good = { a: 1, b: [2, 3, 4], c: 5, d: [6, 7], n: 8 };
  const target = { color: [{ target: {} as never }] };

  test('refuses a wrong entry, a wrong name and a missing binding', async () => {
    const { createDevice } = await import(host);
    const device = createDevice(raw as never);
    const loaded = device.load(await load(PADDED));
    await expect(loaded.render({ vertex: 'nope' as never })).rejects.toThrow('"nope"');
    const pipeline = await loaded.render({});
    const rows = new (globalThis as any).GPUBuffer();
    const draw = (values: object) => () =>
      device.frame().pass(target, (p: any) => p.draw(pipeline, values, { count: 3 }));
    expect(draw({ scene: good, rows, extra: 1 })).toThrow('reaches no binding "extra"');
    expect(draw({ scene: good })).toThrow('binding "rows" is not given');
    expect(draw({ scene: good, rows: [1, 2] })).toThrow('binding "rows" takes a GPUBuffer');
  });

  test('gives each draw an aligned offset and grows past one buffer', async () => {
    const { createDevice } = await import(host);
    const device = createDevice(raw as never);
    const pipeline = await device.load(await load(PADDED)).render({});
    const rows = new (globalThis as any).GPUBuffer();
    calls.length = 0;
    const frame = device.frame();
    frame.pass(target, (p: any) => {
      for (let i = 0; i < 300; i++) p.draw(pipeline, { scene: good, rows }, { count: 3 });
    });
    await frame.submit();
    expect(calls.filter((c) => c.startsWith('buffer'))).toEqual(['buffer 65536', 'buffer 65536']);
    expect(calls).toContain('group 256');
    // 256 draws of 48 bytes, 256 apart, then 44 in the second buffer.
    expect(calls.filter((c) => c.startsWith('write'))).toEqual(['write 65328', 'write 11056']);
    await expect(frame.submit()).rejects.toThrow('submitted already');
  });
});

test('the build refuses a first load that holds the runtime', () => {
  const chunks = new Map([
    ['_astro/a.js', { moduleIds: ['/x/src/pictures/host.ts'], imports: ['_astro/b.js'] }],
    ['_astro/b.js', { moduleIds: ['/x/vendor/shader-dsl/src/runtime/device.ts'], imports: [] }],
  ]);
  const html = '<script type="module" src="/_astro/a.js"></script>';
  expect(() => checkNoRuntime('index.html', html, chunks, [])).toThrow('holds the runtime');
  expect(() => checkNoRuntime('index.html', '', chunks, ['_astro/a.js'])).toThrow('b.js');
  expect(() => checkNoRuntime('index.html', '', chunks, [])).not.toThrow();
});
