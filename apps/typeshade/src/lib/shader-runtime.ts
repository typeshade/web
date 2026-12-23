// Dependency-free WebGPU / WebGL2 runner for one emitted example: a single pass of three
// vertices, from `vertex_index` or from a vertex buffer the host hands it.
//
// This file imports the compiler-free program runtime. The WGSL, the GLSL ES 3.00 stages, the
// std140 field offsets and the entry-point names are emitted at build time by
// hero-shader.ts and arrive here as plain data.

import type { Pack } from '../../vendor/shader-dsl/src/runtime.ts';
import type { ConsoleEvent } from '../../vendor/shader-dsl/src/core/console.ts';
import type { ResourceSpec, VertexBufferSpec } from './shader-bindings.ts';

/** Device-pixel-ratio ceiling. A fullscreen fragment shader is fill-rate bound, so a 3× phone
 *  would pay 4× the pixels for detail nobody can see behind body text. */
const MAX_DPR = 1.5;
/** The clock value of the single frame drawn under `prefers-reduced-motion: reduce` ,
 *  far enough in for the noise-driven examples to have settled into their steady look. */
const STILL_SECONDS = 3;
/** The frames a still of a program drawn in several passes draws before its one frame, at
 *  1/60 s apart: a second of history for a pass that reads the frame before. */
const STILL_WARMUP = 60;
/** What an adaptive mount aims a frame at, in milliseconds, and the least of the box it will
 *  draw at: an eighth of its side. */
const FRAME_BUDGET = 33;
const MIN_SCALE = 0.125;

/** How the host fills one uniform-struct field each frame.
 *
 *  A structural copy of `examples/_shared.ts` `Control` in the compiler. It is copied so the
 *  browser bundle does not import the compiler's module graph. `hero-shader.ts` translates
 *  the mirror's union into this one at build time and throws on a kind that is missing here,
 *  so the two cannot drift silently. */
export type Control =
  | { readonly kind: 'time' } // elapsed seconds → f32
  | { readonly kind: 'resolution' } // drawing-buffer size in px → vec2<f32>
  // Pointer state as vec4 [x, y, down, used]. The page has no pointer input, so it packs
  // [0,0,0,0], and `used = 0` is exactly the flag the examples read to render their canonical
  // autopilot framing (the one thumbnails and render gates see). A `.shade.ts` example's
  // `mouse` is a vec2 under src/lib/live-shader-contract.ts instead, 0 to 1 over the canvas,
  // and gets the (0.5, 0.5) an untouched Playground canvas holds, so a still shows the frame
  // the Playground opens on.
  | { readonly kind: 'mouse' }
  // The frame count since the clock started, and the seconds since the frame before, the
  // fields a pass that reads its own frame before (compiler change 0026) seeds and steps by.
  | { readonly kind: 'frame' }
  | { readonly kind: 'timeDelta' }
  | { readonly kind: 'const'; readonly value: readonly number[] }
  | { readonly kind: 'slider'; readonly value: number } // held at the author's default
  | { readonly kind: 'toggle'; readonly value: boolean } // f32 1 / 0
  // Log-magnitude sweep → a SCALAR f64 field: `base·10^s + offset`, where s is the default of
  // the `magField` slider. Packed as two f32 (hi, lo) into the field's 8 std140 bytes, the
  // host half of the emulated-double story.
  | {
      readonly kind: 'logmag1d';
      readonly magField: string;
      readonly base: number;
      readonly offset: number;
    }
  // The two-component forms of the same two: a drag-to-pan center held at its default, and a
  // log sweep, each packed as the hi and lo planes of a vec2<f64> (see splitF64Pair).
  | { readonly kind: 'pan2d'; readonly value: readonly [number, number] }
  | {
      readonly kind: 'logmag2d';
      readonly magField: string;
      readonly base: readonly [number, number];
      readonly offset: readonly [number, number];
    };

/** One std140 field of the module's uniform block, as `reflect()` recovered it. */
export interface UniformField {
  readonly name: string;
  /** DSL type key, `'f32'`, `'vec2<f32>'`, `'f64'`. Reported for the page builder; the
   *  packer switches on the control. */
  readonly type: string;
  /** Byte offset inside the block. Always a multiple of 4, so `offset / 4` indexes the
   *  Float32Array view. */
  readonly offset: number;
}

/** Everything the runtime needs about the module's interface, all of it from `reflect()`. */
export interface ShaderLayout {
  /** Uniform-block size in bytes, already padded to its std140 alignment. 0 = no block. */
  readonly size: number;
  /** GLSL binds the block by the `glslBlock` that `reflect()` reports (`layout(std140) uniform
   *  <block> { … } U;`), which is neither the WGSL variable name nor the struct name. Getting
   *  this wrong does not fail to link, it silently lands on binding point 0. */
  readonly block: string;
  readonly group: number;
  readonly binding: number;
  /** The name the shader reads the block through (`u` in `u.time`). GLSL needs it to write
   *  the block's declaration; WGSL carries it in the emitted source already. */
  readonly instance?: string;
  readonly fields: readonly UniformField[];
  /** WGSL entry points. GLSL ES 3.00 always emits `main`. */
  readonly vertexEntry: string;
  readonly fragmentEntry: string;
  /** The compiler's auto-injected `_fp64` fast-math guard, which wants a 1×1 opaque-white
   *  texel. `hero-shader.ts` throws at build time on any other texture, so a figure never
   *  reaches here with one; a texture with data of its own arrives in `resources`. */
  readonly textures: readonly { readonly name: string; readonly binding: number }[];
  /** Every other resource the module binds, with the data to fill it: the textures and
   *  samplers the Playground's bindings panel supplies. A build-time payload has none, so a
   *  figure on a guide page binds exactly what it bound before this existed. */
  readonly resources?: readonly ResourceSpec[];
  /** The vertex buffer a vertex entry with `@location` inputs reads. Without one the pass
   *  draws three vertices from `vertex_index` alone, as every figure does. */
  readonly vertexBuffer?: VertexBufferSpec;
  /** Every uniform block after the first, packed every frame like the first one: a module
   *  the Playground runs can declare several. A figure has one and passes none. */
  readonly moreBlocks?: readonly UniformBlockLayout[];
}

/** One more uniform block: where it binds, what GLSL calls it, and its std140 fields. */
export interface UniformBlockLayout {
  readonly size: number;
  /** The struct's name, which GLSL binds the block by. */
  readonly block: string;
  readonly group: number;
  readonly binding: number;
  /** The name the shader reads it through, which `uniformValues` is asked about it by. */
  readonly instance: string;
  readonly fields: readonly UniformField[];
}

/** The build-time payload for one example: both targets, the layout, the controls. */
export interface ShaderData {
  readonly id: string;
  readonly title: string;
  /** One WGSL module carrying both entry points. */
  readonly wgsl: string;
  readonly manifest: Pack;
  readonly vertex: string; // GLSL ES 3.00, vertex stage
  readonly fragment: string; // GLSL ES 3.00, fragment stage
  readonly layout: ShaderLayout;
  /** Per-field fill strategy, keyed by uniform-field name. */
  readonly controls: Readonly<Record<string, Control>>;
  /** A value for each WGSL `override`, by name, handed to the WebGPU pipeline. The GLSL
   *  stages carry theirs as `#define`s already, written at emit. */
  readonly constants?: Readonly<Record<string, number>>;
  /** The optional WebGPU features the module needs, as WebGPU names them (`clip-distances`).
   *  The device is asked for them; an adapter without one refuses the mount by name. */
  readonly features?: readonly string[];
  /** The passes drawn before this program each frame, in draw order (compiler change 0026).
   *  Each draws into a texture the size of the canvas; a binding of this program or of a pass
   *  that reads one by name (`TextureSpec.pass`) gets this frame's output of a pass drawn
   *  earlier and the frame before's of itself or a later one. */
  readonly passes?: readonly ShaderPassData[];
}

/** One pass of a program drawn in several: a program of its own, named by the bindings that
 *  read its output. */
export interface ShaderPassData extends ShaderData {
  readonly name: string;
}

/** Where the mount's frame count stands: the frames drawn since it started or since the last
 *  `restart()`, and the seconds since the frame before. The reserved `frame` and `timeDelta`
 *  fields read it. */
export interface FrameClock {
  readonly frame: number;
  readonly delta: number;
}

export type Backend = 'webgpu' | 'webgl2' | 'none';

/** The state a mount's strings are written for. `still-*` is the one-frame path, taken under
 *  `prefers-reduced-motion` or by `still`, and is a separate key because the hero says
 *  something different there while a `still` mount says exactly what its backend row says
 *  . */
export type LabelState = Backend | 'still-webgpu' | 'still-webgl2';

/** One string per state. Full, never partial: a missing key is a label that would go blank on
 *  the path nobody tested. */
export type StateStrings = Readonly<Record<LabelState, string>>;

/** A text node this mount owns, plus what it says in each state. */
export interface LabelSlot {
  readonly el: HTMLElement | null;
  readonly text: StateStrings;
}

/** Everything on this mount whose wording names a backend. Written together, from one value
 *  , so a caption and an accessible name can never disagree. */
export interface MountLabels {
  /** The `<figcaption>`, the caption plate. */
  readonly caption?: LabelSlot;
  /** The canvas's own accessible name. */
  readonly ariaLabel?: StateStrings;
}

export interface MountOptions {
  /** Skip the WebGPU probe and go straight to WebGL2. `?forcegl2=1` on the page URL sets
   *  this too, so a verification run can exercise the GLSL half without a code change. */
  readonly forceWebGl2?: boolean;
  /** Run on this backend and no other. A reader who asked for WebGPU on a browser that has
   *  none gets no frame and `failure` saying why, instead of a WebGL2 frame under a WebGPU
   *  label. Unset, the runtime tries WebGPU and then WebGL2. */
  readonly backend?: 'webgpu' | 'webgl2';
  /** Draw exactly one frame at the pinned clock and stop, no rAF, no observers. The same
   *  path `prefers-reduced-motion: reduce` takes, so a still mount is not a second code path
   *  . An example with no `time` control redraws an identical frame forever
   *  without it. */
  readonly still?: boolean;
  /** The mount's own per-state strings and the elements they are written into. */
  readonly labels?: MountLabels;
  /** Draw only when asked. The observers and the swap path stay, and `redraw()` is what puts
   *  a frame up. A live example sets this when the reader asked for less motion: the canvas
   *  still follows a control they move, and nothing runs between their moves. */
  readonly onDemand?: boolean;
  /** Keep drawing under `prefers-reduced-motion: reduce` instead of taking the one-frame
   *  path, and leave the clock to the host. A live example sets this: it pins its own clock
   *  through `uniformValues` when a reader asks for less motion, and the loop is what redraws
   *  the canvas when they move a control. */
  readonly interactive?: boolean;
  /** A value for one uniform field this frame, or null to leave the field to `data.controls`.
   *  Read once per field per frame, before the controls. A live example (LiveShader.astro)
   *  drives every field through this, the reserved three included, so its controls can move
   *  while the shader runs; the front page passes nothing and keeps the packer it had. */
  readonly uniformValues?: (
    name: string,
    seconds: number,
    /** The block the field is in, given for a block after the first. */
    instance?: string,
    /** The frame this is and the seconds since the one before. */
    clock?: FrameClock,
  ) => readonly number[] | null;
  /** Lower the drawing buffer's resolution while a frame takes longer than a budget to draw,
   *  and raise it back once frames are cheap. A program too heavy for this GPU then draws at
   *  fewer pixels and leaves the page responsive, where it would otherwise hold every frame
   *  of the page for as long as it takes. The Playground sets this: it runs whatever a reader
   *  writes. */
  readonly adaptive?: boolean;
}

/** A frame drawn once more with its console calls recorded, the compiler's `console: 'gpu'`.
 *  The recorded program arrives as data, like every other program this file runs. */
export interface ConsoleCapture {
  readonly manifest: Pack;
  readonly words: number;
  readonly scissor?: readonly [number, number, number, number];
}

export interface CapturedConsole {
  readonly events: readonly ConsoleEvent[];
  readonly dropped: number;
  readonly width: number;
  readonly height: number;
}

export interface MountedShader {
  /** Which backend is drawing. `'none'` means both failed, or the device was lost after
   *  mount, and the canvas was left transparent over whatever the page paints behind it.
   *  A live getter that always agrees with `canvas.dataset.backend`. */
  readonly backend: Backend;
  /** Frames drawn since mount. Exactly 1, and final, on the still path. */
  readonly frames: number;
  /** Why the last backend tried could not draw, or '' when one did. A page that asked for
   *  one backend by name prints this instead of guessing. */
  readonly failure: string;
  /** The fraction of the box's pixels the drawing buffer holds: 1, unless an adaptive mount
   *  has lowered it. */
  readonly scale: number;
  /** Hold the drawing buffer at the box's full size, or let an adaptive mount steer it again.
   *  A check that compares this canvas with another engine pixel for pixel holds it first, so
   *  the comparison is at the resolution a reader on a fast GPU sees. */
  holdScale(hold: boolean): void;
  /** Run a newly emitted program on the same canvas and the same backend. The pass that is
   *  drawing stays up until the new one has drawn a frame, so a program that fails to build
   *  leaves the last good frame on screen and resolves false. A live example recompiles this
   *  way on every edit. */
  swap(next: ShaderData): Promise<boolean>;
  /** Draw one frame now, at the clock the loop is on. What an `onDemand` mount runs on. */
  redraw(): void;
  /** Hold the frame on the canvas, or let the frames move on again. While it is held, the
   *  loop and `redraw()` draw that frame again, with the frame count it had and, for a
   *  program drawn in several passes, from the same frame before, so a control a reader moves
   *  still shows and a pass that reads its frame before stands still. A host's Pause holds it. */
  holdFrames(hold: boolean): void;
  /** Leave the frame on the canvas and draw nothing more, or draw again. A check that
   *  photographs a canvas a software GPU draws slowly idles it first: a GPU that never rests
   *  composites nothing else, and a page photograph waits on the compositor. */
  idle(on: boolean): void;
  /** The bytes the packer last wrote into the uniform buffer, copied. Empty when the module
   *  binds no block. scripts/check-live.mjs reads it to see a control reach the shader. */
  uniformBytes(): Float32Array;
  /** Draw the frame on the canvas once more from a program that records its console calls,
   *  with the uniforms and resources that frame was drawn with, and read the console buffer
   *  back. The draw goes into a texture of its own, so the canvas keeps its frame. Null on
   *  WebGL2, whose GLSL ES 3.00 has no storage buffer to record into, and once the mount has
   *  stopped. */
  captureConsole(capture: ConsoleCapture): Promise<CapturedConsole | null>;
  /** Start the frame count again from 0, and for a program drawn in several passes drop what
   *  each pass drew, so the frame after reads zeroes as the first frame did. */
  restart(): void;
  /** What the passes of a program drawn in several draw into: `rgba16float`, or `rgba8` where
   *  WebGL2 cannot render to floats. '' for a program drawn in one pass. */
  readonly passFormat: string;
  stop(): void;
}

declare global {
  /** The per-element handle. A page mounts several canvases, so the state a verification run
   *  reads (scripts/capture-stills.ts) hangs off the element, one handle per mount. */
  interface HTMLCanvasElement {
    __shader?: MountedShader;
  }
}

// ── per-frame state: size, clock, uniform packing ───────────────────────────

const fr = Math.fround;
/** A JS double as the two f32 the emulated-double lowering expects: hi + lo. */
const splitF64 = (x: number): [number, number] => [fr(x), fr(x - fr(x))];
/** A vec2<f64> as the compiler's DF64Vec2 lays it out: the hi plane (x, y), then the lo plane. */
const splitF64Pair = (x: number, y: number): [number, number, number, number] => [
  fr(x),
  fr(y),
  fr(x - fr(x)),
  fr(y - fr(y)),
];

export interface FrameState {
  /** Packed std140 bytes for the current frame; null when the module binds no block. */
  readonly data: Float32Array<ArrayBuffer> | null;
  readonly byteLength: number;
  /** The blocks after the first, each packed every frame with the first. */
  readonly more: readonly {
    readonly layout: UniformBlockLayout;
    readonly data: Float32Array<ArrayBuffer>;
  }[];
  /** The fraction of the box's device pixels the drawing buffer takes. 1 unless an adaptive
   *  mount has lowered it for a program this GPU draws slowly. */
  scale: number;
  /** Match the drawing buffer to the CSS box × capped DPR × `scale`. True when it changed. */
  resize(): boolean;
  /** Repack every uniform field at shader time `seconds`. */
  pack(seconds: number): void;
  /** The shader time the last `pack` was at, which the passes of a frame are packed at too. */
  readonly seconds: number;
}

/** Writes one field's numbers at its std140 offset in `buf`, under the field's own type.
 *  std140 gives an i32, a u32 and a bool four bytes each, and the shader reads those bytes as
 *  an integer. Writing 3 through the float view would hand it the bit pattern of 3.0, so an
 *  integer field is written through a view of its own over the same buffer. */
function writer(
  buf: Float32Array<ArrayBuffer>,
): (field: UniformField, v: readonly number[]) => void {
  const ints = new Int32Array(buf.buffer);
  const uints = new Uint32Array(buf.buffer);
  return (field, v) => {
    const base = field.offset / 4;
    if (/\b(i32|bool)\b/.test(field.type)) {
      for (let k = 0; k < v.length; k++) ints[base + k] = Math.round(v[k] ?? 0);
      return;
    }
    if (/\bu32\b/.test(field.type)) {
      for (let k = 0; k < v.length; k++) uints[base + k] = Math.max(0, Math.round(v[k] ?? 0));
      return;
    }
    buf.set(v, base);
  };
}

export function createFrameState(
  canvas: HTMLCanvasElement,
  data: ShaderData,
  override?: MountOptions['uniformValues'],
  clock: () => FrameClock = () => ({ frame: 0, delta: 0 }),
): FrameState {
  let packedAt = 0;
  const { layout, controls } = data;
  const byteLength = layout.size;
  const buf = byteLength > 0 ? new Float32Array(byteLength / 4) : null;
  const write = buf ? writer(buf) : () => {};
  const more = (layout.moreBlocks ?? [])
    .filter((block) => block.size > 0)
    .map((block) => {
      const blockData = new Float32Array(block.size / 4);
      return { layout: block, data: blockData, write: writer(blockData) };
    });

  /** The live value of a `slider`/`toggle` field by name, `logmag1d` reads its `magField`. */
  const sliderValue = (field: string): number => {
    const c = controls[field];
    if (c?.kind === 'slider') return c.value;
    if (c?.kind === 'toggle') return c.value ? 1 : 0;
    return 0;
  };

  const valueFor = (name: string, type: string, seconds: number): readonly number[] | null => {
    const c = controls[name];
    if (!c) return null; // declared but uncontrolled → leave the zeros already in the buffer
    switch (c.kind) {
      case 'time':
        return [seconds];
      case 'resolution':
        return [canvas.width, canvas.height];
      case 'mouse':
        return type === 'vec2<f32>' ? [0.5, 0.5] : [0, 0, 0, 0];
      case 'frame':
        return [clock().frame];
      case 'timeDelta':
        return [clock().delta];
      case 'const':
        return c.value;
      case 'slider':
        return [c.value];
      case 'toggle':
        return [c.value ? 1 : 0];
      case 'logmag1d':
        return splitF64(c.base * Math.pow(10, sliderValue(c.magField)) + c.offset);
      case 'pan2d':
        return splitF64Pair(c.value[0], c.value[1]);
      case 'logmag2d': {
        const scale = Math.pow(10, sliderValue(c.magField));
        return splitF64Pair(c.base[0] * scale + c.offset[0], c.base[1] * scale + c.offset[1]);
      }
    }
  };

  return {
    data: buf,
    byteLength,
    more,
    scale: 1,
    resize(): boolean {
      // A canvas with no box, its panel hidden, keeps the size it was drawn at. Its frame is
      // the one the reader last saw, and a console capture reads that frame at that size.
      if (canvas.clientWidth === 0 && canvas.clientHeight === 0) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_DPR) * this.scale;
      const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
      const h = Math.max(1, Math.round(canvas.clientHeight * dpr));
      if (canvas.width === w && canvas.height === h) return false;
      canvas.width = w;
      canvas.height = h;
      return true;
    },
    get seconds(): number {
      return packedAt;
    },
    pack(seconds: number): void {
      packedAt = seconds;
      const now = clock();
      if (buf) {
        for (const f of layout.fields) {
          const v =
            override?.(f.name, seconds, undefined, now) ?? valueFor(f.name, f.type, seconds);
          if (v) write(f, v);
        }
      }
      // A later block takes the host's value for a field, and the control of that name when the
      // host has none: a bare `declare const size: uniform<vec2>` is a block of one field.
      for (const block of more) {
        for (const f of block.layout.fields) {
          const v =
            override?.(f.name, seconds, block.layout.instance, now) ??
            valueFor(f.name, f.type, seconds);
          if (v) block.write(f, v);
        }
      }
    },
  };
}

// ── backends ────────────────────────────────────────────────────────────────

/** One compiled, bound, ready-to-draw fullscreen pass. */
export interface Pass {
  /** Draw the next frame, or with `again` the frame last drawn once more: a program drawn in
   *  several passes writes the textures it wrote then and reads the frame before it read. */
  draw(again?: boolean): void;
  /** Whether the frame last submitted is still being drawn. The loop waits for it, so the GPU
   *  is never handed a second frame while the first is running. */
  busy(): boolean;
  /** How long the last frame the GPU finished took, submit to done, in milliseconds. */
  lastFrameMs(): number;
  /** Drop this pass's own objects. `release` also gives up the canvas's rendering context,
   *  which is what puts the canvas back to transparent; a swap passes false, so the frame the
   *  old pass drew stays on screen until the new pass draws over it. */
  dispose(release: boolean): void;
  /** Register a handler for device/context loss, the loop stops and the canvas goes clear. */
  onLost(handler: () => void): void;
  /** The frame this pass last drew, drawn once more with its console recorded. Only a backend
   *  with storage buffers has it. */
  captureConsole?(capture: ConsoleCapture): Promise<CapturedConsole>;
  /** Drop every pass's output, so the next frame reads zeroes where it would read the frame
   *  before. Only a program drawn in several passes has any. */
  reset?(): void;
  /** The format the passes draw into, or '' for a program drawn in one. */
  readonly passFormat?: string;
}

// One WebGPU device for the whole page. A guide page mounts several canvases and a live
// example rebuilds its pipeline on every edit; a device per pass would ask the driver for a
// new one each time. The promise is cached, and a lost device clears the cache so the next
// mount asks for a fresh one.
let devicePromise: Promise<GPUDevice | null> | null = null;

/** The WebGPU features the shared device was asked for. A module that needs one it lacks
 *  gets a new device with the union; the old one stays with the mounts already on it. */
let deviceFeatures: readonly string[] = [];

/** The page's WebGPU device, holding every optional feature in `features`. A feature the
 *  adapter does not offer is refused by name, and the device every other canvas is drawing
 *  on is left as it was. */
export function sharedDevice(features: readonly string[] = []): Promise<GPUDevice | null> {
  const wanted = [...new Set([...deviceFeatures, ...features])];
  if (devicePromise && wanted.length === deviceFeatures.length) return devicePromise;
  const pending = (async (): Promise<GPUDevice | null> => {
    // `in` alone is not enough: a browser can carry the property and hold nothing in it.
    if (typeof navigator === 'undefined' || !('gpu' in navigator) || !navigator.gpu) return null;
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return null;
    const absent = features.filter((f) => !adapter.features.has(f));
    if (absent.length > 0) throw new Error(`missing WebGPU feature: ${absent.join(', ')}`);
    const device = await adapter.requestDevice(
      wanted.length > 0 ? { requiredFeatures: wanted as GPUFeatureName[] } : undefined,
    );
    void device.lost.then(() => {
      if (devicePromise === pending) {
        devicePromise = null;
        deviceFeatures = [];
      }
    });
    return device;
  })();
  const previous = devicePromise;
  const previousFeatures = deviceFeatures;
  devicePromise = pending;
  deviceFeatures = wanted;
  // A failed request must not be remembered: the next mount asks again, and a device that
  // was working before it goes on serving.
  void pending.catch(() => {
    if (devicePromise === pending) {
      devicePromise = previous;
      deviceFeatures = previousFeatures;
    }
  });
  return pending;
}

// Building a pipeline reads an error scope off the device, and an error scope is a stack the
// whole device shares. Two mounts building at once would pop each other's scope, so building
// runs one at a time.
let buildQueue: Promise<unknown> = Promise.resolve();
function serialize<T>(build: () => Promise<T>): Promise<T> {
  const next = buildQueue.then(build, build);
  buildQueue = next.catch(() => {});
  return next;
}

const loadMultipass = () => import('./shader-runtime-multipass.ts');
const loadWebGpuPasses = () => import('./shader-runtime-webgpu.ts');
const loadWebGl2Passes = () => import('./shader-runtime-webgl2.ts');

// ── mount ───────────────────────────────────────────────────────────────────

const prefersReducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

const forceGl2FromUrl = (): boolean =>
  typeof location !== 'undefined' && new URLSearchParams(location.search).get('forcegl2') === '1';

/** Which state's strings this mount prints. `'none'` has no still variant: there is no frame
 *  to be still about. */
const labelStateOf = (backend: Backend, still: boolean): LabelState =>
  backend === 'none' ? 'none' : still ? (`still-${backend}` as LabelState) : backend;

/**
 * Compile and run one build-time-emitted example on this canvas: WebGPU when a device is
 * reachable, else WebGL2, else nothing at all, the canvas is left transparent so the page's
 * own background shows through. Never a black box, and no exception reaches the console.
 *
 * The canvas gets `data-backend` and the handle at `canvas.__shader`.
 */
export async function mountShader(
  canvas: HTMLCanvasElement,
  data: ShaderData,
  opts: MountOptions = {},
): Promise<MountedShader> {
  /** The frame count and the step since the frame before, which `frame` and `timeDelta` read.
   *  `last` is null before the first frame and after a restart, when the step is 0. */
  const clock = { frame: 0, delta: 0, last: null as number | null };
  const readClock = (): FrameClock => ({ frame: clock.frame, delta: clock.delta });
  let state = createFrameState(canvas, data, opts.uniformValues, readClock);
  const still = opts.still === true || (prefersReducedMotion() && opts.interactive !== true);
  const skipWebGpu = opts.forceWebGl2 === true || forceGl2FromUrl();
  state.resize();

  /** Caption and accessible name, written from one value in one tick , so no string on this
   *  mount can name a backend that is not the one in `data-backend`. */
  const applyLabels = (labelState: LabelState): void => {
    const l = opts.labels;
    if (!l) return;
    if (l.caption?.el) l.caption.el.textContent = l.caption.text[labelState];
    if (l.ariaLabel) canvas.setAttribute('aria-label', l.ariaLabel[labelState]);
  };

  const qa = { backend: 'none' as Backend, frames: 0, failure: '' };
  /** Draw one frame at `seconds`, counting it. The first call is also the backend's audition:
   *  a pass that compiled but cannot draw throws here and the next backend gets its turn. */
  const drawOnce = (pass: Pass, frame: FrameState, seconds: number, again = false): void => {
    // The frame last drawn, drawn once more: its own frame count and step, and its passes'
    // textures as they were. Before the first frame there is none, and this draws the first.
    if (again && clock.last !== null) {
      clock.frame--;
      try {
        frame.pack(seconds);
        pass.draw(true);
      } finally {
        clock.frame++;
      }
      qa.frames++;
      return;
    }
    clock.delta = clock.last === null ? 0 : Math.max(0, seconds - clock.last);
    clock.last = seconds;
    frame.pack(seconds);
    pass.draw();
    qa.frames++;
    clock.frame++;
  };
  /** Whether the frame on the canvas is held: drawn again, and the next not drawn. */
  let held = false;

  /** Build one pass for `d` on one backend. Building is queued across the page, because the
   *  WebGPU error scope it reads belongs to the device every mount shares. */
  const build = (backend: 'webgpu' | 'webgl2', d: ShaderData, frame: FrameState): Promise<Pass> =>
    serialize(async () =>
      d.passes !== undefined && d.passes.length > 0
        ? await (
            await loadMultipass()
          ).buildMultipass(
            { canvas, uniformValues: opts.uniformValues, readClock },
            backend,
            d,
            frame,
          )
        : backend === 'webgpu'
          ? await (await loadWebGpuPasses()).createWebGpuPass(canvas, d, frame)
          : await (await loadWebGl2Passes()).createWebGl2Pass(canvas, d, frame),
    );

  let pass: Pass | null = null;
  const order: readonly ('webgpu' | 'webgl2')[] = opts.backend
    ? [opts.backend]
    : skipWebGpu
      ? ['webgl2']
      : ['webgpu', 'webgl2'];
  for (const backend of order) {
    try {
      const p = await build(backend, data, state);
      // A still of a program whose passes read the frame before (compiler change 0026) is
      // the frame after a second of them, at a fixed step, so it shows what the history
      // builds up to. The handle still counts the one frame the still path promises.
      if (still && (data.passes?.length ?? 0) > 0) {
        for (let k = STILL_WARMUP; k > 0; k--) drawOnce(p, state, STILL_SECONDS - k / 60);
        qa.frames = 0;
      }
      drawOnce(p, state, still ? STILL_SECONDS : 0);
      pass = p;
      qa.backend = backend;
      qa.failure = '';
      break;
    } catch (error) {
      pass = null;
      qa.frames = 0;
      // Every backend's reason is kept: in the runtime's own order it is WebGPU's that says
      // what went wrong, and WebGL2's only says it could not stand in.
      const reason = error instanceof Error ? error.message : String(error);
      qa.failure = qa.failure ? `${qa.failure}; ${backend}: ${reason}` : `${backend}: ${reason}`;
    }
  }

  canvas.dataset.backend = qa.backend;
  applyLabels(labelStateOf(qa.backend, still));

  /** Everything that happens in one tick when this mount stops drawing. `dispose()` has
   *  already put the canvas back on the fallback ground; this moves `data-backend` and
   *  rewrites every string that named the backend that is gone, a stale image under a live
   *  backend name is the lie the asymmetric-backend row exists to prevent . */
  const degrade = (): void => {
    qa.backend = 'none';
    canvas.dataset.backend = 'none';
    applyLabels('none');
  };

  /** The packed bytes, copied, so a reader of the handle cannot write into the frame. */
  const uniformBytes = (): Float32Array => (state.data ? state.data.slice() : new Float32Array(0));

  let scaleHeld = false;
  // Set by `idle()`: the loop keeps its place and draws nothing.
  let idled = false;
  /** The pass on the canvas, for the handle's methods, which exist before it does. */
  let current: Pass | null = null;
  const handle = (
    stop: () => void,
    swap: MountedShader['swap'],
    redraw: () => void,
    captureConsole: MountedShader['captureConsole'],
  ): MountedShader => {
    const mounted: MountedShader = {
      get backend() {
        return qa.backend;
      },
      get frames() {
        return qa.frames;
      },
      get failure() {
        return qa.failure;
      },
      get scale() {
        return state.scale;
      },
      holdScale(hold: boolean) {
        scaleHeld = hold;
        if (hold && state.scale !== 1) {
          state.scale = 1;
          state.resize();
        }
      },
      swap,
      redraw,
      uniformBytes,
      captureConsole,
      restart() {
        clock.frame = 0;
        clock.last = null;
        clock.delta = 0;
        current?.reset?.();
      },
      holdFrames(hold: boolean) {
        held = hold;
      },
      idle(on: boolean) {
        idled = on;
      },
      get passFormat() {
        return current?.passFormat ?? '';
      },
      stop,
    };
    // The per-element handle is the census source , so the runtime parks it rather
    // than trusting each host to.
    canvas.__shader = mounted;
    return mounted;
  };
  if (!pass)
    return handle(
      () => {},
      async () => false,
      () => {},
      async () => null,
    );
  let live = pass;
  current = live;

  let stopped = false;
  let raf = 0;
  let running = false;
  let visible = true;
  let seconds = 0;
  let last = 0;

  /** Put a newly emitted program on the canvas. The pass that is drawing is disposed after
   *  the new one has drawn, and only its own objects go: the canvas keeps its context, so a
   *  program that fails to build leaves the frame on screen and this answers false. */
  const swap = async (next: ShaderData): Promise<boolean> => {
    if (stopped || qa.backend === 'none') return false;
    const frame = createFrameState(canvas, next, opts.uniformValues);
    frame.scale = state.scale;
    frame.resize();
    try {
      const built = await build(qa.backend, next, frame);
      if (stopped) {
        built.dispose(false);
        return false;
      }
      try {
        drawOnce(built, frame, seconds, held);
      } catch (error) {
        // The new pass is bound but cannot draw. Drop it and leave the old one running.
        built.dispose(false);
        throw error;
      }
      const previous = live;
      live = built;
      current = built;
      // The loop may have moved the scale while this pass was building.
      if (frame.scale !== state.scale) {
        frame.scale = state.scale;
        frame.resize();
      }
      state = frame;
      previous.dispose(false);
      qa.failure = '';
      return true;
    } catch (error) {
      qa.failure = error instanceof Error ? error.message : String(error);
      return false;
    }
  };

  /** Draw one frame at the clock the loop is on: the next, or the one held on the canvas. */
  const redraw = (): void => {
    if (stopped) return;
    try {
      drawOnce(live, state, seconds, held);
    } catch {
      stop();
    }
  };

  /** The frame on the canvas, drawn once more by the pass that drew it, with its console
   *  recorded. A pass that cannot record answers null. */
  const captureConsole = async (capture: ConsoleCapture): Promise<CapturedConsole | null> => {
    if (stopped || !live.captureConsole) return null;
    return live.captureConsole(capture);
  };

  // Still: one frame is drawn and that is the whole contract, no loop, and no observers
  // either, since a resize redraw would be frame two .
  if (still) {
    return handle(
      () => {
        if (stopped) return;
        stopped = true;
        live.dispose(true);
        degrade();
      },
      swap,
      redraw,
      captureConsole,
    );
  }

  const tick = (now: number): void => {
    raf = requestAnimationFrame(tick);
    seconds += (now - last) / 1000;
    last = now;
    if (idled) return;
    // One frame on the GPU at a time. Submitting another every animation frame while the
    // first is still being drawn queues work faster than it drains, and a GPU process that
    // is never idle composites nothing else: the whole page stops, not just this canvas.
    try {
      if (live.busy()) return;
    } catch {
      stop();
      return;
    }
    if (opts.adaptive && !scaleHeld) adapt(live.lastFrameMs());
    // A driver that fails mid-flight must not spray the console: stop, go transparent, and
    // relabel, `stop()` does all three. A held frame is drawn again.
    try {
      drawOnce(live, state, seconds, held);
    } catch {
      stop();
    }
  };
  /** Steer the drawing buffer toward a frame that takes FRAME_BUDGET: a frame's cost goes
   *  with its pixel count, so the side scales by the square root of the ratio. It drops at
   *  once and climbs back slowly, so a program on the edge settles instead of pumping. */
  const adapt = (ms: number): void => {
    if (ms <= 0) return;
    let next = state.scale;
    if (ms > FRAME_BUDGET * 2)
      next = Math.max(MIN_SCALE, state.scale * Math.max(0.25, Math.sqrt(FRAME_BUDGET / ms)));
    else if (ms < FRAME_BUDGET / 2 && state.scale < 1) next = Math.min(1, state.scale * 1.1);
    if (Math.abs(next - state.scale) < 0.01) return;
    state.scale = next;
    state.resize();
  };
  const start = (): void => {
    if (running || stopped) return;
    running = true;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const pause = (): void => {
    if (!running) return;
    running = false;
    cancelAnimationFrame(raf);
  };
  function stop(): void {
    if (stopped) return;
    stopped = true;
    pause();
    // `swap` hands `stop` to a pass before the observers below exist on the still path, so
    // the teardown asks whether each one was ever installed.
    io?.disconnect();
    ro?.disconnect();
    document.removeEventListener('visibilitychange', sync);
    live.dispose(true);
    degrade();
  }
  const onDemand = opts.onDemand === true;
  const sync = (): void => {
    if (stopped) return;
    if (onDemand) return;
    if (visible && !document.hidden) start();
    else pause();
  };

  let io: IntersectionObserver | undefined;
  let ro: ResizeObserver | undefined;
  io = new IntersectionObserver((entries) => {
    visible = entries[0]?.isIntersecting ?? true;
    sync();
  });
  io.observe(canvas);
  document.addEventListener('visibilitychange', sync);
  // The drawing buffer follows the CSS box from here instead of a per-frame layout read. A
  // paused canvas needs the extra redraw to look right; a running one gets one anyway.
  ro = new ResizeObserver(() => {
    if (stopped) return;
    const changed = state.resize();
    if (!changed || running) return;
    redraw();
  });
  ro.observe(canvas);
  live.onLost(stop);

  sync();
  // An on-demand mount still owes the page its first frame; the loop is what it does without.
  if (onDemand) redraw();
  return handle(stop, swap, redraw, captureConsole);
}
