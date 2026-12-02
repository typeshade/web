// The Playground's workspace as a project of its own: the files a reader downloads, installs
// with npm, checks, builds and runs, in VS Code or anywhere else (DESIGN.md, Playground, "The
// project a reader downloads").
//
// The Playground draws a program with values the reader never writes: the clock, the size of
// the canvas, the pointer, the colours and pictures in the bindings panel, the passes of the
// workspace, the arguments a host example's `run` is called with. A folder of shader files leaves
// all of that behind. The project carries it as code, in `src/main.ts`, which draws what the
// Result tab draws (docs/playground-one-runtime.md):
//
// - When host.ts's frame is the Result tab, main.ts runs the reader's host.ts as the frame does
//   (src/scripts/playground-host-frame.ts): `animate(canvas)`, or `run` with the arguments
//   written out as literals.
// - When the site runner draws it, main.ts draws the passes and the main file with the program
//   runtime (src/lib/project-runtime-main.ts), with every value the canvas draws them with
//   written out where the reader can change it.
//
// The configuration is what `tshc init` writes for a Vite project (the compiler's
// src/cli/init.ts), so `tshc init` in the project changes nothing (scripts/check-projects.mjs).
// This file imports nothing of the page and touches no DOM.
import {
  data,
  json,
  type HostArgument,
  type HostCall,
  type ProjectFill,
} from './project-model.ts';
import { computeMainTs, runtimeMainTs } from './project-runtime-main.ts';

export type * from './project-model.ts';

/** The scripts `tshc init` writes (the compiler's src/cli/init.ts, `SYNC` and `CHECK`). */
const SYNC = 'tshc sync --allow-empty';
const CHECK = 'tshc check --allow-empty';

/** The extension's id on the Marketplace and on Open VSX. */
const EXTENSION = 'typeshade.vscode-typeshade';

/**
 * The project's files, by their path in the folder: text, and the bytes of any picture.
 *
 * @param fill - what the Playground draws.
 * @returns every file of the project.
 */
export function projectFiles(fill: ProjectFill): Record<string, string | Uint8Array> {
  const draw = fill.draw;
  let main: string;
  let page: Page;
  let generated = false;
  let summary: string;
  if (draw.mode === 'host') {
    if (fill.host === undefined) throw new Error('a project in host mode needs host.ts');
    page = drawsOnCanvas(draw.call) ? 'canvas' : 'list';
    main = hostMainTs(draw.call);
    summary =
      draw.call.call === 'animate'
        ? 'calls `animate(canvas)` from `src/host.ts`, as the Playground does'
        : `calls \`run\` from \`src/host.ts\` with the arguments the Playground calls it with${page === 'list' ? ', and lists what it returns' : ''}`;
  } else {
    const programs = draw.programs;
    const last = programs[programs.length - 1];
    if (!last || last.pass !== undefined)
      throw new Error('a project needs its main file as the last program');
    generated = programs.some((p) => Object.values(p.textures).some((t) => t.kind === 'generated'));
    page = last.compute ? 'list' : 'canvas';
    main = last.compute ? computeMainTs(last, last.compute) : runtimeMainTs(programs);
    summary = last.compute
      ? 'dispatches its compute entry once with the program runtime (`typeshade/runtime`), with the values the Playground gave its bindings, and lists what it wrote'
      : 'draws it every frame with the program runtime (`typeshade/runtime`), with the values the Playground gave its bindings';
  }
  const files: Record<string, string | Uint8Array> = {
    'package.json': packageJson(fill.name, fill.compiler),
    'vite.config.ts': VITE_CONFIG,
    'tsconfig.json': TSCONFIG,
    'tsconfig.shade.json': TSCONFIG_SHADE,
    'index.html': indexHtml(fill.name, page),
    'typeshade.json': json({
      main: `src/${fill.main}`,
      ...(fill.passes.length > 0
        ? { passes: fill.passes.map((p) => ({ name: p.name, file: `src/${p.file}` })) }
        : {}),
    }),
    '.gitignore': 'node_modules\ndist\n*.shade.typeshade.ts\n',
    '.vscode/extensions.json': json({ recommendations: [EXTENSION] }),
    'README.md': readme(fill, summary),
    'src/main.ts': main,
  };
  for (const [path, text] of Object.entries(fill.files)) files[`src/${path}`] = text;
  if (fill.host !== undefined) files['src/host.ts'] = fill.host;
  if (generated) files['src/textures.ts'] = fill.texturesModule;
  for (const [path, bytes] of Object.entries(fill.images ?? {})) files[`public/${path}`] = bytes;
  return files;
}


function packageJson(name: string, compiler: string): string {
  return json({
    name,
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      prepare: SYNC,
      build: `${SYNC} && ${CHECK} && vite build`,
      typecheck: `${SYNC} && ${CHECK} && tsc --noEmit -p ./tsconfig.json`,
      preview: 'vite preview',
    },
    dependencies: { typeshade: compiler },
    devDependencies: { '@webgpu/types': '^0.1.74', typescript: '^5.6.3', vite: '^7.3.7' },
  });
}

const VITE_CONFIG = `import { typeshade } from 'typeshade/vite';
import { defineConfig } from 'vite';

// The TypeShade plugin compiles each .shade.ts file an import names: src/main.ts and
// src/host.ts get the program it compiles to.
export default defineConfig({
  plugins: [typeshade()],
});
`;

// The host files, as \`tshc init\` writes them: \`moduleSuffixes\` makes a host file's import of a
// shader read the view \`tshc sync\` writes beside it, which \`npm install\` runs. The shaders are
// left to tsconfig.shade.json, \`tshc check\` and the editor's TypeShade plugin, which know the
// language.
const TSCONFIG = json({
  compilerOptions: {
    target: 'ES2022',
    module: 'ESNext',
    moduleResolution: 'bundler',
    lib: ['ES2022', 'DOM', 'DOM.Iterable'],
    types: ['@webgpu/types', 'vite/client'],
    strict: true,
    noEmit: true,
    allowImportingTsExtensions: true,
    moduleSuffixes: ['.typeshade', ''],
  },
  include: ['src/**/*.ts'],
  exclude: ['node_modules', 'bower_components', 'jspm_packages', '**/*.shade.ts'],
});

// The shader files, as `tshc init` writes tsconfig.shade.json.
const TSCONFIG_SHADE = json({
  compilerOptions: {
    lib: [],
    module: 'esnext',
    moduleResolution: 'bundler',
    allowImportingTsExtensions: true,
    experimentalDecorators: true,
    strictPropertyInitialization: false,
    strict: true,
    noEmit: true,
    types: ['typeshade/shade'],
    customConditions: ['typeshade'],
  },
  include: ['**/*.shade.ts'],
  exclude: ['node_modules', 'dist'],
});

/** A page with the canvas the program draws on, or one that lists what a run returned or a
 *  dispatch wrote. */
type Page = 'canvas' | 'list';

function indexHtml(name: string, page: Page): string {
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${name}</title>
    <style>
      html,
      body {
        margin: 0;
        height: 100%;
        background: #000;
      }
      body > canvas {
        display: block;
        width: 100%;
        height: 100%;
      }
      main {
        padding: 16px;
        font: 13px/1.5 ui-monospace, monospace;
        color: #e8e8e8;
      }
      h2 {
        margin: 16px 0 4px;
        font-size: 13px;
      }
      pre {
        margin: 0;
        white-space: pre-wrap;
      }
      main canvas {
        image-rendering: pixelated;
      }
      p {
        position: fixed;
        inset: auto 0 0;
        margin: 0;
        padding: 12px 16px;
        font: 14px/1.5 system-ui, sans-serif;
        color: #fff;
        background: #b3261e;
      }
    </style>
  </head>
  <body>
    ${page === 'canvas' ? '<canvas></canvas>' : '<main></main>'}
    <script type="module" src="/src/main.ts"></script>
  </body>
</html>
`;
}

function readme(fill: ProjectFill, summary: string): string {
  return `# ${fill.name}

A TypeShade program, downloaded from the Playground at https://typeshade.dev/playground/.

\`\`\`sh
npm install        # installs TypeShade and writes the host views of the shaders (tshc sync)
npm run dev        # opens it in the browser and redraws it on every save
npm run typecheck  # checks the shaders (tshc check) and the host code (tsc)
npm run build      # checks it again and writes the site to dist/
\`\`\`

- \`src/${fill.main}\` is the shader. Every other \`.shade.ts\` file under \`src/\` is one it imports or a
  pass the program draws first.${fill.host !== undefined ? '\n- `src/host.ts` is the host file from the Playground\'s host.ts tab.' : ''}
- \`src/main.ts\` ${summary}. Change the values there.
- \`typeshade.json\` names the main file and the passes, for the TypeShade extension and for opening the
  program in the Playground again.

TypeShade is not released on npm yet. Until it is, \`package.json\` installs the compiler package that
typeshade.dev builds from the compiler version the site documents.

It needs a browser with WebGPU${fill.draw.mode === 'host' ? ' or WebGL2' : ''}. In VS Code, the TypeShade extension, which VS Code
recommends when the folder opens, checks the shaders as you type.
`;
}

// ── main.ts in host mode ─────────────────────────────────────────────────────────────────

/** Whether a call draws on the page's canvas: `animate`, a `run` handed the canvas, and the run
 *  whose pixels main.ts paints. Any other run's value is listed on the page. */
const drawsOnCanvas = (call: HostCall): boolean =>
  call.call === 'animate' ||
  call.pixels !== undefined ||
  call.args.some((a) => typeof a === 'object' && a !== null && 'canvas' in a);

/** A literal of a value `run` is called with. */
function argument(a: HostArgument): string {
  if (typeof a === 'string') return JSON.stringify(a);
  if (typeof a === 'object' && a !== null && 'canvas' in a && !Array.isArray(a)) return 'canvas';
  return data(a as Parameters<typeof data>[0], '');
}

function hostMainTs(call: HostCall): string {
  const lines: string[] = [];
  const out = (...more: string[]): void => {
    lines.push(...more);
  };
  const canvasPage = drawsOnCanvas(call);
  if (call.call === 'animate') {
    out(
      `// Runs src/host.ts as the Playground's Run does: host.ts exports \`animate\`, which is called`,
      `// with the canvas.`,
      `import { animate } from './host.ts';`,
      '',
      `const canvas = document.querySelector('canvas')!;`,
      `canvas.width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));`,
      `canvas.height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));`,
      `try {`,
      `  await animate(canvas);`,
      `} catch (error) {`,
      `  fail(error);`,
      `}`,
    );
  } else {
    const args = call.args.map(argument);
    const flat = `const result = await run(${args.join(', ')});`;
    out(
      `// Runs src/host.ts as the Playground's Run does: \`run\` is called with the arguments the`,
      `// Playground calls it with.${canvasPage ? '' : ' The page lists what it returns.'}`,
      `import { run } from './host.ts';`,
      '',
      canvasPage
        ? `const canvas = document.querySelector('canvas')!;`
        : `const main = document.querySelector('main')!;`,
      ...(canvasPage
        ? [
            `canvas.width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));`,
            `canvas.height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));`,
          ]
        : []),
      `try {`,
      `  ${flat.length <= 98 ? flat : `const result = await run(\n    ${args.join(',\n    ')},\n  );`}`,
      ...(call.pixels !== undefined
        ? [
            `  // run returns its last frame as RGBA bytes, ${call.pixels} by ${call.pixels} pixels: painted onto the canvas.`,
            `  paint(result, ${call.pixels});`,
          ]
        : []),
      `  if (result !== undefined) console.log(result);`,
      ...(canvasPage ? [] : [`  show('run', result);`]),
      `} catch (error) {`,
      `  fail(error);`,
      `}`,
    );
  }
  out(
    '',
    `/** An error, at the foot of the page. */`,
    `function fail(error: unknown): void {`,
    `  const line = document.createElement('p');`,
    `  line.textContent = error instanceof Error ? error.message : String(error);`,
    `  document.body.append(line);`,
    `  throw error;`,
    `}`,
  );
  if (call.call === 'run' && !canvasPage)
    out(
      '',
      `/** A value under its name: an array of a typed array, a Set or a Map, as JSON. */`,
      `function show(name: string, value: unknown): void {`,
      `  const pre = document.createElement('pre');`,
      `  pre.textContent =`,
      `    JSON.stringify(`,
      `      value,`,
      `      (_, v: unknown) =>`,
      `        ArrayBuffer.isView(v)`,
      `          ? Array.from(v as unknown as ArrayLike<number>)`,
      `          : v instanceof Set`,
      `            ? [...v]`,
      `            : v instanceof Map`,
      `              ? Object.fromEntries(v)`,
      `              : v,`,
      `    ) ?? String(value);`,
      `  const title = document.createElement('h2');`,
      `  title.textContent = name;`,
      `  main.append(title, pre);`,
      `}`,
    );
  if (call.call === 'run' && call.pixels !== undefined)
    out(
      '',
      `/** RGBA bytes of a square frame, drawn over the middle of the canvas without smoothing. */`,
      `function paint(pixels: Uint8Array, size: number): void {`,
      `  const small = document.createElement('canvas');`,
      `  small.width = size;`,
      `  small.height = size;`,
      `  small.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(pixels), size, size), 0, 0);`,
      `  const surface = canvas.getContext('2d')!;`,
      `  surface.imageSmoothingEnabled = false;`,
      `  const side = Math.min(canvas.width, canvas.height);`,
      `  surface.drawImage(small, (canvas.width - side) / 2, (canvas.height - side) / 2, side, side);`,
      `}`,
    );
  return `${lines.join('\n')}\n`;
}
