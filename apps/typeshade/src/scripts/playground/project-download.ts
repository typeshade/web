// The Playground's Download: the workspace as a project of its own, which npm installs, checks,
// builds and runs (src/lib/project-export.ts makes its files, DESIGN.md, Playground, "The project
// a reader downloads"). The project draws what the Result tab draws (docs/playground-one-runtime.md):
// host.ts run as the host frame runs it when the frame is the Result tab, and otherwise the
// passes and the main file drawn with the values the canvas draws them with.
import type { ModuleDecl } from '../../../vendor/shader-dsl/src/core/ir/nodes.ts';
import { reflect } from '../../../vendor/shader-dsl/src/core/reflect.ts';
import { RUN_CALLS } from '../../../vendor/shader-dsl/examples/run-calls.ts';
import { FRAGMENT_PRELUDE, isReserved } from '../../lib/live-shader-compile-contract.ts';
import { fieldShape } from '../../lib/shader-bindings.ts';
import {
  projectFiles,
  type DataValue,
  type FillValue,
  type HostArgument,
  type HostCall,
  type ProgramFill,
  type TextureFill,
} from '../../lib/project-export.ts';
// The Playground's pictures, carried into a downloaded project as src/textures.ts.
import texturesModule from '../../lib/texture-sources.ts?raw';
import { hostValue, type BindingsModel } from '../playground-bindings.ts';
import type { ReflectedEntry } from '../playground-raster.ts';
import { zipStored } from '../workspace-folder.ts';
import type { EmitChoice, PlaygroundCopy } from './contracts.ts';
import { compose, DIRECTIVE_LINE } from './source-coordinates.ts';

interface DownloadState {
  readonly model: { getValue(): string } | undefined;
  readonly fileName: string;
  readonly openedExample: string;
  readonly entries: readonly ReflectedEntry[];
  /** Whether host.ts's frame is the Result tab. */
  readonly hostResult: boolean;
}

interface DownloadDeps {
  readonly root: HTMLElement;
  /** The files the page carries beside the workspace, by their path from the example's
   *  directory: the shader files an example imports and the plain TypeScript files its host.ts
   *  imports (`painting.ts`). */
  readonly library: Readonly<Record<string, string>>;
  readonly copy: PlaygroundCopy;
  readonly bindings: BindingsModel;
  readonly currentChoice: () => EmitChoice;
  readonly state: DownloadState;
  readonly workspace: {
    workspaceFiles(): Record<string, string>;
    readonly passGraph: readonly { name: string; path: string }[];
    readonly passModules: ReadonlyMap<string, ModuleDecl | undefined>;
    sayFileError(text: string): void;
  };
  readonly host: {
    ensureHost(): Promise<void>;
    readonly hostReady: boolean;
    hostText(): string;
  };
  /** Resolves when the compiler has failed to start, so that nothing waits for it. */
  readonly compilerStopped: () => Promise<void>;
}

/** A project, or why a binding keeps the workspace from being one. */
type Project =
  | { readonly name: string; readonly files: Record<string, string | Uint8Array> }
  | { readonly why: string };

/** The main file as a downloaded project carries it: the program the canvas draws, so a file
 *  whose only entry is `@fragment` takes the prelude in with it, under a line that says where
 *  it came from. The project has no Playground to put it in front. */
export function projectSource(source: string): string {
  const composed = compose(source);
  const directive = DIRECTIVE_LINE.exec(source);
  if (composed.lines === 0 || !directive) return source;
  const head = source.slice(0, directive[0].length);
  return (
    `${head}\n// The vertex half the Playground draws a file with only a fragment entry behind: one\n` +
    `// triangle over the canvas, which hands the fragment \`uv\`, 0 to 1 from the bottom left.\n` +
    `${FRAGMENT_PRELUDE}\n${source.slice(directive[0].length).replace(/^(?:[\t ]*\r?\n)+/, '')}`
  );
}

/** The value `RUN_CALLS` hands `run`, as main.ts writes it: the canvas stays the canvas, a typed
 *  array keeps its type, and the rest is numbers, strings, booleans, arrays and objects. */
function argumentOf(value: unknown, canvas: object): HostArgument | undefined {
  if (value === canvas) return { canvas: true };
  if (typeof value === 'number' || typeof value === 'boolean' || typeof value === 'string')
    return value;
  if (value instanceof Float32Array || value instanceof Uint32Array || value instanceof Int32Array)
    return { $typed: value.constructor.name as 'Float32Array', values: Array.from(value) };
  if (Array.isArray(value)) {
    const items = value.map((item) => argumentOf(item, canvas));
    return items.every((item): item is DataValue => item !== undefined && typeof item !== 'string')
      ? items
      : undefined;
  }
  if (
    typeof value === 'object' &&
    value !== null &&
    Object.getPrototypeOf(value) === Object.prototype
  ) {
    const fields: Record<string, DataValue> = {};
    for (const [k, v] of Object.entries(value)) {
      const item = argumentOf(v, canvas);
      if (item === undefined || typeof item === 'string') return undefined;
      fields[k] = item as DataValue;
    }
    return fields;
  }
  return undefined;
}

/** How main.ts calls host.ts, as src/scripts/playground-host-frame.ts does: `animate(canvas)`
 *  when host.ts exports one, else `run` with `RUN_CALLS`'s arguments for the example, or with the
 *  canvas when `run` takes a parameter. */
function hostCallOf(text: string, example: string): HostCall | { readonly why: string } {
  if (/export\s+(?:async\s+)?function\s+animate\b|export\s+(?:const|let)\s+animate\b/.test(text))
    return { call: 'animate' };
  if (!/export\s+(?:async\s+)?function\s+run\b|export\s+(?:const|let)\s+run\b/.test(text))
    return { why: 'host.ts: no animate or run export to call' };
  const canvas = {};
  const call = Object.hasOwn(RUN_CALLS, example) ? RUN_CALLS[example] : undefined;
  if (call) {
    const args: HostArgument[] = [];
    for (const value of call(canvas as HTMLCanvasElement)) {
      const arg = argumentOf(value, canvas);
      if (arg === undefined) return { why: `host.ts: an argument of run that no literal holds` };
      args.push(arg);
    }
    return { call: 'run', args };
  }
  const empty = /export\s+(?:async\s+)?function\s+run\s*(?:<[^>]*>)?\(\s*\)/.test(text);
  return { call: 'run', args: empty ? [] : [{ canvas: true }] };
}

/** The relative `.ts` files host.ts imports from beside it that are no shader files. */
function helperSpecifiers(text: string): string[] {
  const out: string[] = [];
  for (const match of text.matchAll(
    /^\s*(?:import|export)\b[^'"]*?from\s*['"](\.\/[^'"]+\.ts)['"]/gm,
  ))
    if (!/\.shade\.ts$/.test(match[1]!)) out.push(match[1]!);
  return out;
}

export function createProjectDownload(deps: DownloadDeps) {
  const { root, library, copy, bindings, currentChoice, state, workspace, host } = deps;
  const { compilerStopped } = deps;
  const w = copy.workspace;
  // The compiler package the site hosts, packed from the pin (scripts/compiler-package.mjs),
  // on the origin the page is served from.
  const compilerPath = root.dataset.compilerPackage ?? '';
  const cliPath = root.dataset.cliPackage ?? '';

  /** A pass's bindings in a downloaded project, as the canvas draws the pass (passPayload in
   *  gpu-program.ts): a texture named like a pass reads its output, a sampler reads it linearly
   *  clamped to the edge, and a uniform field is the page's reserved one or the main file's of
   *  the same name, and zero otherwise. */
  const passFill = (
    p: { readonly name: string; readonly path: string },
    passNames: readonly string[],
  ): ProgramFill | { readonly why: string } => {
    const module = workspace.passModules.get(p.name);
    if (!module) return { why: w.passFailed.replace('{name}', p.name) };
    const r = reflect(module, { fp64Flavor: currentChoice().fp64Flavor });
    const uniforms: Record<string, FillValue> = {};
    const textures: Record<string, TextureFill> = {};
    const samplers: Record<string, { filter: 'linear'; address: 'clamp' }> = {};
    for (const group of r.bindGroups)
      for (const e of group.entries) {
        if (e.name === '_fp64') continue;
        if (e.resourceKind === 'texture' && passNames.includes(e.name))
          textures[e.name] = { kind: 'pass', pass: e.name };
        else if (e.resourceKind === 'sampler')
          samplers[e.name] = { filter: 'linear', address: 'clamp' };
        else if (e.resourceKind === 'uniform-buffer') {
          const block = r.uniforms.find((u) => u.name === e.structName);
          const value: Record<string, FillValue> = {};
          for (const f of block?.fields ?? []) {
            const shape = fieldShape(f.type);
            if (!shape) return { why: `${p.name}: ${e.name}.${f.name}` };
            value[f.name] = isReserved(f.name, f.type)
              ? f.name === 'mouse'
                ? { live: 'mouse', components: shape.rows }
                : { live: f.name as 'time' | 'resolution' | 'frame' | 'timeDelta' }
              : (bindings.projectValue(f.name) ?? hostValue(shape, []));
          }
          uniforms[e.name] = value;
        } else return { why: `${p.name}: ${e.name}` };
      }
    return { file: p.path, pass: p.name, uniforms, textures, samplers, constants: {} };
  };

  /** A picture the reader dropped, as the PNG a project carries in public/. */
  const pngOf = async (image: ImageData): Promise<Uint8Array> => {
    const canvas = new OffscreenCanvas(image.width, image.height);
    canvas.getContext('2d')?.putImageData(image, 0, 0);
    return new Uint8Array(await (await canvas.convertToBlob({ type: 'image/png' })).arrayBuffer());
  };

  /** The project the workspace is, or why a binding keeps it from being one. */
  const projectOf = async (): Promise<Project> => {
    const model = state.model;
    if (!model) return { why: '' };
    // The starter host.ts is the compiler's to write, and a compiler that did not start
    // answers nothing.
    const stopped = await Promise.race([
      host.ensureHost().then(() => false),
      compilerStopped().then(() => true),
    ]);
    if (stopped) return { why: copy.compilerFailed };
    const example = state.openedExample;
    const name =
      (example || state.fileName.replace(/\.shade\.ts$/, '') || 'typeshade-program')
        .toLowerCase()
        .replace(/[^a-z0-9-]+/g, '-')
        .replace(/^-+|-+$/g, '') || 'typeshade-program';
    const main = state.fileName;
    const files: Record<string, string> = {
      ...workspace.workspaceFiles(),
      [main]: projectSource(model.getValue()),
    };
    const passes = workspace.passGraph.map((p) => ({ name: p.name, file: p.path }));
    const hostText = host.hostReady ? host.hostText() : undefined;
    // A plain TypeScript file host.ts imports from beside it is carried as the host build
    // carries it (playground-host-service.ts, helperImports).
    for (const specifier of hostText === undefined ? [] : helperSpecifiers(hostText)) {
      const path = specifier.replace(/^\.\//, '');
      if (files[path] === undefined && library[path] !== undefined) files[path] = library[path];
    }
    const absolute = (path: string): string =>
      path ? new URL(path, window.location.href).href : '';
    const compiler = absolute(compilerPath);
    const cli = absolute(cliPath);
    const base = { name, compiler, cli, files, main, passes, texturesModule, host: hostText };
    if (state.hostResult) {
      if (hostText === undefined) return { why: 'host.ts: not loaded' };
      const call = hostCallOf(hostText, example);
      if ('why' in call) return call;
      return { name, files: projectFiles({ ...base, draw: { mode: 'host', call } }) };
    }
    // A module whose only entry is `@compute` is dispatched once, the way the canvas runs it:
    // over as many workgroups as the invocations the panel asks for need.
    const entries = state.entries;
    const computeEntry = entries.find((e) => e.stage === 'compute');
    if (computeEntry && !entries.some((e) => e.stage === 'fragment')) {
      const dispatch = bindings.projectCompute();
      if ('why' in dispatch) return dispatch;
      const size = (computeEntry as { workgroupSize?: number }).workgroupSize ?? 64;
      const program: ProgramFill = {
        file: main,
        uniforms: {},
        textures: {},
        samplers: {},
        constants: {},
        compute: {
          entry: computeEntry.name,
          workgroups: Math.max(1, Math.ceil(bindings.invocations() / size)),
          ...dispatch,
        },
      };
      return {
        name,
        files: projectFiles({ ...base, draw: { mode: 'runtime', programs: [program] } }),
      };
    }
    if (!entries.some((e) => e.stage === 'fragment'))
      return { why: `${main}: no fragment or compute entry to run` };
    const fill = bindings.projectFill();
    if ('why' in fill) return fill;
    const passNames = workspace.passGraph.map((p) => p.name);
    const programs: ProgramFill[] = [];
    for (const p of workspace.passGraph) {
      const pass = passFill(p, passNames);
      if ('why' in pass) return pass;
      programs.push(pass);
    }
    programs.push({ file: main, ...fill.program });
    const images: Record<string, Uint8Array> = {};
    for (const [file, image] of fill.images) images[file] = await pngOf(image);
    return {
      name,
      files: projectFiles({ ...base, images, draw: { mode: 'runtime', programs } }),
    };
  };

  const downloadButton = root.querySelector('[data-download]');
  if (downloadButton instanceof HTMLButtonElement)
    downloadButton.addEventListener('click', () => {
      void projectOf().then((project) => {
        if ('why' in project) {
          if (project.why) workspace.sayFileError(w.downloadRefused.replace('{why}', project.why));
          return;
        }
        workspace.sayFileError('');
        const url = URL.createObjectURL(
          new Blob([zipStored(project.files, project.name)], { type: 'application/zip' }),
        );
        const anchor = document.createElement('a');
        anchor.href = url;
        anchor.download = `${project.name}.zip`;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
    });

  return { projectOf };
}
