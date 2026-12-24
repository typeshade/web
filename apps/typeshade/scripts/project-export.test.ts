// The project the Playground's Download writes (src/lib/project-export.ts), read without a
// browser: the configuration `typeshade init` writes, and the main.ts of each mode. The browser check
// (scripts/check-projects.mjs) installs, builds and runs the projects themselves.
import { describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { projectFiles, type ProjectFill } from '../src/lib/project-export.ts';

const INIT = readFileSync(new URL('../vendor/shader-dsl/src/cli/init.ts', import.meta.url), 'utf8');
const SYNC = /const SYNC = '([^']+)'/.exec(INIT)![1]!;
const CHECK = /const CHECK = '([^']+)'/.exec(INIT)![1]!;

const base = {
  name: 'demo',
  compiler: 'https://typeshade.dev/packages/typeshade-0.1.0-4b8cc9ddd6bc.tgz',
  cli: 'https://typeshade.dev/packages/typeshade-cli-0.1.0-4b8cc9ddd6bc.tgz',
  files: { 'demo.shade.ts': '"use typeshade";\n' },
  main: 'demo.shade.ts',
  passes: [],
  texturesModule: '// textures\n',
} satisfies Partial<ProjectFill>;

const text = (files: Record<string, string | Uint8Array>, path: string): string => {
  const file = files[path];
  if (typeof file !== 'string') throw new Error(`${path} is missing`);
  return file;
};

describe('the configuration', () => {
  const files = projectFiles({
    ...base,
    host: 'export function run() {}\n',
    draw: { mode: 'host', call: { call: 'run', args: [] } },
  });
  test('package.json runs what typeshade init writes and depends on the hosted compiler', () => {
    const pkg = JSON.parse(text(files, 'package.json'));
    expect(pkg.scripts.prepare).toBe(SYNC);
    expect(pkg.scripts.build).toBe(`${SYNC} && ${CHECK} && vite build`);
    expect(pkg.scripts.typecheck).toBe(`${SYNC} && ${CHECK} && tsc --noEmit -p ./tsconfig.json`);
    expect(pkg.dependencies.typeshade).toBe(base.compiler);
    expect(pkg.devDependencies['@typeshade/cli']).toBe(base.cli);
  });
  test('the host tsconfig reads shader views and leaves the shaders to tsconfig.shade.json', () => {
    const host = JSON.parse(text(files, 'tsconfig.json'));
    expect(host.compilerOptions.moduleSuffixes).toEqual(['.typeshade', '']);
    expect(host.exclude).toContain('**/*.shade.ts');
    expect(host.compilerOptions.types).toContain('@webgpu/types');
    expect(host.compilerOptions.skipLibCheck).toBe(true);
    const shade = JSON.parse(text(files, 'tsconfig.shade.json'));
    expect(shade.compilerOptions.types).toEqual(['typeshade/shade']);
    expect(shade.include).toEqual(['**/*.shade.ts']);
  });
  test('the files sit under src/, host.ts beside the shaders', () => {
    expect(Object.keys(files)).toContain('src/demo.shade.ts');
    expect(Object.keys(files)).toContain('src/host.ts');
    expect(text(files, '.gitignore')).toContain('*.shade.typeshade.ts');
  });
});

describe('host mode', () => {
  test('run gets its arguments as literals and the canvas stays the canvas', () => {
    const files = projectFiles({
      ...base,
      host: 'export function run(canvas: HTMLCanvasElement, t: number) {}\n',
      draw: { mode: 'host', call: { call: 'run', args: [{ canvas: true }, 1.25] } },
    });
    const main = text(files, 'src/main.ts');
    expect(main).toContain(`import { run } from './host.ts';`);
    expect(main).toContain('await run(canvas, 1.25);');
    expect(text(files, 'index.html')).toContain('<canvas></canvas>');
  });
  test('a run with no canvas lists what it returns', () => {
    const files = projectFiles({
      ...base,
      host: 'export function run(n: number) { return n; }\n',
      draw: { mode: 'host', call: { call: 'run', args: [259] } },
    });
    expect(text(files, 'src/main.ts')).toContain(`show('run', result);`);
    expect(text(files, 'index.html')).toContain('<main></main>');
  });
  test('animate is called with the canvas', () => {
    const files = projectFiles({
      ...base,
      host: 'export function animate(canvas: HTMLCanvasElement) {}\n',
      draw: { mode: 'host', call: { call: 'animate' } },
    });
    expect(text(files, 'src/main.ts')).toContain('await animate(canvas);');
  });
});

describe('runtime mode', () => {
  test('the main file is drawn every frame with the values the Playground gave it', () => {
    const files = projectFiles({
      ...base,
      draw: {
        mode: 'runtime',
        programs: [
          {
            file: 'demo.shade.ts',
            uniforms: { u: { time: { live: 'time' }, tint: [1, 0.5, 0] } },
            textures: {
              tex: {
                kind: 'generated',
                source: 'checker',
                width: 64,
                height: 64,
                layers: 1,
                solid: [1, 1, 1, 1],
              },
            },
            samplers: { smp: { filter: 'linear', address: 'repeat' } },
            constants: {},
          },
        ],
      },
    });
    const main = text(files, 'src/main.ts');
    expect(main).toContain(`import { createDevice } from 'typeshade/runtime';`);
    expect(main).toContain(`import demo from './demo.shade.ts';`);
    expect(main).toContain(`device.sampler({ filter: 'linear', address: 'repeat' })`);
    expect(main).toContain('tint: [1, 0.5, 0]');
    expect(Object.keys(files)).toContain('src/textures.ts');
  });
  test('a dispatch reads back what it writes from array() buffers', () => {
    const files = projectFiles({
      ...base,
      draw: {
        mode: 'runtime',
        programs: [
          {
            file: 'demo.shade.ts',
            uniforms: {},
            textures: {},
            samplers: {},
            constants: {},
            compute: {
              entry: 'main',
              workgroups: 4,
              values: { data: { $typed: 'Float32Array', values: [1, 2, 3] } },
              written: ['data'],
              storageTextures: {},
            },
          },
        ],
      },
    });
    const main = text(files, 'src/main.ts');
    expect(main).toContain(`import { createDevice } from 'typeshade/runtime';`);
    expect(main).toContain('array(new Float32Array([1, 2, 3]))');
    expect(main).toContain(`show('data', await data.read());`);
  });
});
