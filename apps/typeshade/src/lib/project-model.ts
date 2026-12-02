// What a project the Playground downloads is made from, and the helpers that write its values
// as JavaScript (DESIGN.md, Playground, "The project a reader downloads"). src/lib/project-export.ts
// writes the project's files from a `ProjectFill`; src/lib/project-runtime-main.ts writes the
// `src/main.ts` that draws a program with the program runtime when the site runner draws the
// Result tab. These files import nothing of the page and touch no DOM.

/** A value the Playground fills every frame, which main.ts computes the same way: the clock in
 *  seconds, the drawing buffer in pixels, the pointer from 0 to 1, the frames drawn and the
 *  seconds since the frame before (src/lib/live-shader-contract.ts). */
export type LiveValue = 'time' | 'resolution' | 'mouse' | 'frame' | 'timeDelta';

/** A binding's value as main.ts writes it: a value in the program runtime's host shape (a
 *  scalar a number or a boolean, a vector an array of its components, a matrix a flat
 *  column-major array, a fixed array an array, a struct an object of its fields), or one of
 *  the live values, which main.ts computes each frame. A live `mouse` read as a `vec4` is the
 *  pointer followed by zeros, as the Playground packs it. */
export type FillValue =
  | number
  | boolean
  | { readonly live: LiveValue; readonly components?: number }
  | readonly FillValue[]
  | { readonly [field: string]: FillValue };

/** A texture a program samples, and what the Playground puts in it. */
export type TextureFill =
  /** One of the Playground's pictures, made by src/textures.ts, which the project carries. */
  | {
      readonly kind: 'generated';
      readonly source: 'checker' | 'gradient' | 'noise' | 'solid' | 'faces';
      readonly width: number;
      readonly height: number;
      readonly layers: number;
      readonly solid: readonly number[];
      /** The view the program reads it through, where it is not `2d`. */
      readonly view?: 'cube' | 'cube-array' | '2d-array' | '3d' | '1d';
      /** What its texels are, where they are not RGBA8 colour: an integer texture's bytes, or
       *  a depth texture's ramp (src/textures.ts). */
      readonly sample?: 'uint' | 'sint' | 'depth';
      /** 4 for a multisampled texture. It and a depth texture are drawn by a fill program, as
       *  the Playground draws them, since WebGPU writes no bytes into either. */
      readonly samples?: 4;
    }
  /** A picture the reader dropped on the Playground, carried as `public/<file>`. */
  | { readonly kind: 'image'; readonly file: string }
  /** The output of a pass of the workspace (compiler change 0026). */
  | { readonly kind: 'pass'; readonly pass: string };

export interface SamplerFill {
  readonly filter: 'linear' | 'nearest';
  readonly address: 'clamp' | 'repeat' | 'mirror';
  /** Set for a comparison sampler, which compares as the Playground's does. */
  readonly compare?: 'less-equal';
}

/** One program main.ts draws: a pass of the workspace, drawn into a texture, or the main file,
 *  drawn onto the canvas. */
export interface ProgramFill {
  /** The shader file, by its path under `src/`. */
  readonly file: string;
  /** The pass this program draws, by the name the workspace gives it; none for the main file. */
  readonly pass?: string;
  /** Each uniform binding's value, by the binding's name. */
  readonly uniforms: Readonly<Record<string, FillValue>>;
  readonly textures: Readonly<Record<string, TextureFill>>;
  readonly samplers: Readonly<Record<string, SamplerFill>>;
  /** The overrides the reader moved away from their defaults, by name. */
  readonly constants: Readonly<Record<string, number>>;
  /** The three vertices a vertex entry with `@location` inputs reads, interleaved. */
  readonly vertices?: readonly number[];
  /** Set for a module whose only entry is `@compute`: main.ts dispatches it once and prints what
   *  it wrote, where a program with a fragment entry is drawn every frame. */
  readonly compute?: ComputeFill;
}

/** A host value a dispatch is handed, as the Playground hands the CPU oracle: the shapes of
 *  `FillValue`, and a typed array for a storage array with no size of scalars. */
export type DataValue =
  | number
  | boolean
  | readonly DataValue[]
  | { readonly [field: string]: DataValue }
  | {
      readonly $typed: 'Float32Array' | 'Uint32Array' | 'Int32Array';
      readonly values: readonly number[];
    };

/** One dispatch of a compute entry, with the values the Playground gave its bindings. */
export interface ComputeFill {
  readonly entry: string;
  /** Workgroups along x, as the Playground dispatches them. */
  readonly workgroups: number;
  /** Every uniform and storage binding's value, by name. */
  readonly values: Readonly<Record<string, DataValue>>;
  /** The storage buffers the entry writes, which main.ts reads back and prints. */
  readonly written: readonly string[];
  /** The storage textures the entry writes, each read back and shown when it is RGBA8. */
  readonly storageTextures: Readonly<
    Record<string, { readonly format: string; readonly width: number; readonly height: number }>
  >;
}

/** A value `run` is called with, written into main.ts as a literal: the shapes of `DataValue`,
 *  a string, or the canvas, which stays the canvas. */
export type HostArgument = DataValue | string | { readonly canvas: true };

/** How main.ts calls host.ts, as the Playground's host frame does (src/scripts/playground-host-frame.ts):
 *  `animate(canvas)` when host.ts exports one, else `run` with the arguments the compiler's
 *  `RUN_CALLS` records for the example, or with the canvas when `run` takes a parameter. */
export type HostCall =
  | { readonly call: 'animate' }
  | {
      readonly call: 'run';
      readonly args: readonly HostArgument[];
      /** Set for `host-program`, whose `run` returns its frame as RGBA bytes of this side, which
       *  main.ts paints onto the canvas as the frame does. */
      readonly pixels?: number;
    };

/** What a project is made from. */
export interface ProjectFill {
  /** The folder and the package name: lower case, digits and hyphens. */
  readonly name: string;
  /** The `typeshade` dependency of package.json: the URL of the compiler package the site hosts,
   *  packed from the pinned compiler, until the compiler is released on npm. */
  readonly compiler: string;
  /** Every shader file of the workspace, by its path under `src/`. */
  readonly files: Readonly<Record<string, string>>;
  /** The main file, by its path under `src/`. */
  readonly main: string;
  /** The passes, in draw order, by name and file. */
  readonly passes: readonly { readonly name: string; readonly file: string }[];
  /** The reader's host.ts, carried as `src/host.ts`, when the workspace holds one. */
  readonly host?: string;
  /** What main.ts runs: host.ts, when its frame is the Result tab, or the programs the site
   *  runner draws, the passes in draw order and then the main file. */
  readonly draw:
    | { readonly mode: 'host'; readonly call: HostCall }
    | { readonly mode: 'runtime'; readonly programs: readonly ProgramFill[] };
  /** Pictures the reader dropped, by their path under `public/`. */
  readonly images?: Readonly<Record<string, Uint8Array>>;
  /** The text of src/lib/texture-sources.ts, carried as `src/textures.ts` when a program
   *  samples one of the Playground's pictures. The page reads it through Vite's `?raw`. */
  readonly texturesModule: string;
}

// ── Writing JavaScript ───────────────────────────────────────────────────────────────────

/** A number as main.ts writes it: whole numbers bare, the rest at the precision the value has,
 *  which `String` already gives. */
export const num = (n: number): string => (Object.is(n, -0) ? '0' : String(n));

export const isLive = (v: FillValue): v is { readonly live: LiveValue; readonly components?: number } =>
  typeof v === 'object' && v !== null && !Array.isArray(v) && 'live' in v;

/** An identifier for a property key, quoted where it is not one. */
export const key = (k: string): string => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));

/** A property of an object literal, in its short form where the value is the variable of its
 *  name (`{ time }`). */
export const property = (name: string, value: string): string =>
  name === value ? name : `${key(name)}: ${value}`;

/** A value as a JavaScript expression, the live values named by the variables main.ts keeps. */
export function expression(v: FillValue): string {
  if (typeof v === 'number') return num(v);
  if (typeof v === 'boolean') return String(v);
  if (isLive(v)) {
    if (v.live === 'mouse' && (v.components ?? 2) > 2)
      return `[...mouse${', 0'.repeat((v.components ?? 2) - 2)}]`;
    return v.live;
  }
  if (Array.isArray(v)) return `[${v.map(expression).join(', ')}]`;
  const entries = Object.entries(v as { readonly [field: string]: FillValue });
  return `{ ${entries.map(([k, x]) => property(k, expression(x))).join(', ')} }`;
}

/** Whether a value reads any live value, which is when it is written inside the frame loop. */
export function readsLive(v: FillValue): boolean {
  if (isLive(v)) return true;
  if (Array.isArray(v)) return v.some(readsLive);
  if (typeof v === 'object' && v !== null) return Object.values(v).some(readsLive);
  return false;
}

/** The live values a value reads. */
export function livesOf(v: FillValue, out = new Set<LiveValue>()): Set<LiveValue> {
  if (isLive(v)) out.add(v.live);
  else if (Array.isArray(v)) for (const x of v) livesOf(x, out);
  else if (typeof v === 'object' && v !== null) for (const x of Object.values(v)) livesOf(x, out);
  return out;
}

/** A JavaScript identifier from a file name, `passes/blur-x.shade.ts` → `blurX`. */
export function identifierOf(file: string): string {
  const stem = file
    .split('/')
    .pop()!
    .replace(/\.shade\.ts$/, '');
  const words = stem.split(/[^A-Za-z0-9]+/).filter(Boolean);
  const id = words
    .map((w, i) =>
      i === 0 ? w.charAt(0).toLowerCase() + w.slice(1) : w.charAt(0).toUpperCase() + w.slice(1),
    )
    .join('');
  return /^[A-Za-z_]/.test(id) ? id : `shader${id.charAt(0).toUpperCase()}${id.slice(1)}`;
}

/** The names main.ts declares itself, which an import of a shader never takes. */
export const RESERVED_NAMES = new Set([
  'canvas',
  'context',
  'format',
  'rt',
  'draw',
  'frame',
  'time',
  'resolution',
  'mouse',
  'timeDelta',
  'start',
  'last',
  'frames',
  'uploaded',
  'uploaded1d',
  'drawn',
  'image',
  'generateTexels',
  'depthRamp',
  'FILL_VERTEX',
  'FILL_DEPTH',
  'FILL_COLOUR',
  'textures',
  'passFormat',
]);

/** A value as JSON, two spaces deep, with a final newline. */
export const json = (value: unknown): string => `${JSON.stringify(value, null, 2)}\n`;

/** A host value as a JavaScript expression, laid out over lines of at most 100 columns from
 *  `indent`: a long array wraps its numbers, and a long object puts a field on a line. */
export function data(v: DataValue, indent: string): string {
  if (typeof v === 'number') return num(v);
  if (typeof v === 'boolean') return String(v);
  if (Array.isArray(v)) {
    const items = v.map((x) => data(x, `${indent}  `));
    const flat = `[${items.join(', ')}]`;
    if (flat.length + indent.length <= 100 && !flat.includes('\n')) return flat;
    return `[\n${wrap(items, `${indent}  `)}\n${indent}]`;
  }
  if ('$typed' in v && Array.isArray((v as { values?: unknown }).values)) {
    const typed = v as { readonly $typed: string; readonly values: readonly number[] };
    return `new ${typed.$typed}(${data(typed.values, indent)})`;
  }
  const entries = Object.entries(v as { readonly [field: string]: DataValue }).map(
    ([k, x]) => `${key(k)}: ${data(x, `${indent}  `)}`,
  );
  const flat = `{ ${entries.join(', ')} }`;
  if (flat.length + indent.length <= 100 && !flat.includes('\n')) return flat;
  return `{\n${entries.map((e) => `${indent}  ${e},`).join('\n')}\n${indent}}`;
}

/** Items on lines of at most 100 columns, each line starting at `indent`. */
export function wrap(items: readonly string[], indent: string): string {
  const lines: string[] = [];
  let line = '';
  for (const item of items) {
    const next = line === '' ? `${indent}${item},` : `${line} ${item},`;
    if (next.length > 100 && line !== '') {
      lines.push(line);
      line = `${indent}${item},`;
    } else line = next;
  }
  if (line !== '') lines.push(line);
  return lines.join('\n');
}

/** The variable main.ts binds `name` from, out of the `name` or `name: variable` pairs. */
export function variableOf(name: string, pairs: readonly string[]): string {
  for (const pair of pairs) {
    if (pair === name) return name;
    if (pair.startsWith(`${key(name)}: `)) return pair.slice(key(name).length + 2);
  }
  return name;
}
