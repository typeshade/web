// What the two pictures of the home page need of a GPU, in place of `typeshade/runtime`. The
// shader text, the binding layouts and the uniform packers come from scripts/picture-shaders.mjs.
// Every default here (depth state, clear values, load and store, texture usage, error scopes and
// when `submit()` resolves) is the runtime's, for the calls these pictures make. A call they do
// not make is refused.

type Values = Readonly<Record<string, unknown>>;
type Records = Record<string, object>;
type Packer = (value: never, data: DataView, offset: number, at: string) => void;

export interface PictureEntry {
  readonly emitted: string;
  readonly stage: 'vertex' | 'fragment';
  readonly targets: number;
  readonly bindings: readonly string[];
}
export interface PictureBinding {
  readonly binding: number;
  readonly kind: 'uniform' | 'storage' | 'texture' | 'sampler';
  readonly layout: object;
  readonly size?: number;
  readonly pack?: Packer;
}
/** A generated module. `V` and `F` are the values each vertex and fragment entry binds. */
export interface PictureProgram<V extends Records = Records, F extends Records = Records> {
  readonly wgsl: string;
  readonly entries: Readonly<Record<string, PictureEntry>>;
  readonly bindings: Readonly<Record<string, PictureBinding>>;
  readonly of?: [V, F];
}

export const program = (
  wgsl: string,
  entries: PictureProgram['entries'],
  bindings: PictureProgram['bindings'],
): PictureProgram => ({ wgsl, entries, bindings });

const fail = (message: string): never => {
  throw new TypeError(message);
};

/** A uniform's value has its struct's fields and no other. */
export function keys(value: unknown, names: readonly string[], at: string) {
  if (typeof value !== 'object' || value === null) fail(`${at} takes an object.`);
  for (const k of Object.keys(value as object))
    if (!names.includes(k)) fail(`${at}: "${k}" is not a field of it.`);
  for (const k of names)
    if ((value as Values)[k] === undefined) fail(`${at}: field "${k}" is not given.`);
}

export function num(value: unknown, type: string, at: string, name: string) {
  const ok =
    type === 'f32'
      ? typeof value === 'number'
      : Number.isInteger(value) &&
        (value as number) >= (type === 'u32' ? 0 : -2147483648) &&
        (value as number) <= (type === 'u32' ? 4294967295 : 2147483647);
  if (!ok) fail(`${at}: field "${name}" takes ${type}.`);
}

export function vec(value: unknown, size: number, type: string, at: string, name: string) {
  if ((value as ArrayLike<unknown> | undefined)?.length !== size)
    fail(`${at}: field "${name}" takes ${size} numbers.`);
  for (let i = 0; i < size; i++) num((value as ArrayLike<unknown>)[i], type, at, name);
}

export interface Pipeline<B = Values> {
  readonly gpu: GPURenderPipeline;
  readonly name: string;
  readonly layout: GPUBindGroupLayout;
  /** The bindings it reaches, in binding order. */
  readonly slots: readonly (PictureBinding & { readonly name: string })[];
  readonly groups: Map<string, GPUBindGroup>;
  /** Types only. */
  readonly takes?: B;
}

export interface State<V, F> {
  readonly vertex?: V;
  readonly fragment?: F;
  readonly primitive?: { readonly topology?: GPUPrimitiveTopology };
  readonly targets?: readonly (
    | GPUTextureFormat
    | {
        readonly format: GPUTextureFormat;
        readonly blend?: GPUBlendState;
        readonly writeMask?: number;
      }
  )[];
  readonly depth?: {
    readonly format: GPUTextureFormat;
    readonly compare?: GPUCompareFunction;
    readonly writes?: boolean;
    readonly bias?: {
      readonly constant?: number;
      readonly slopeScale?: number;
      readonly clamp?: number;
    };
  };
}

type Side<E extends Records, S, K extends 'vertex' | 'fragment'> =
  S extends Record<K, infer N> ? (N extends keyof E ? E[N] : never) : E[keyof E];

export interface Loaded<V extends Records, F extends Records> {
  render<const S extends State<keyof V & string, keyof F & string>>(
    state: S,
  ): Promise<Pipeline<Side<V, S, 'vertex'> & Side<F, S, 'fragment'>>>;
}

/** Only what a picture draws with: no mesh, no index buffer. */
export interface Geometry {
  readonly count: number;
  readonly instances?: number;
}

export interface Pass {
  draw<B>(pipeline: Pipeline<B>, values: NoInfer<B>, geometry: Geometry): void;
}

type ColorTarget =
  | GPUCanvasContext
  | GPUTextureView
  | {
      readonly target: GPUTextureView;
      readonly load?: GPULoadOp;
      readonly clear?: readonly [number, number, number, number];
    };
export interface Targets {
  readonly color: readonly ColorTarget[];
  readonly depth?: GPUTexture;
}

/** Vertex and fragment. */
const STAGE = { vertex: 1, fragment: 2 } as const;
const CHUNK = 65536;

interface Chunk {
  readonly buffer: GPUBuffer;
  readonly bytes: ArrayBuffer;
  readonly data: DataView;
  used: number;
}

function entryOf(p: PictureProgram, name: string | undefined, stage: string) {
  const of = Object.keys(p.entries).filter((n) => p.entries[n]!.stage === stage);
  const found = name ?? (of.length === 1 ? of[0] : undefined);
  if (found === undefined || !of.includes(found))
    fail(
      `The program has no @${stage} entry "${name ?? ''}"; its ${stage} entries are ${of.join(', ')}.`,
    );
  return { name: found!, ...p.entries[found!]! };
}

const onlyKeys = (object: object, known: readonly string[], at: string) => {
  for (const k of Object.keys(object))
    if (!known.includes(k)) fail(`${at} sets ${k}, which a picture's device does not take.`);
};

export function createDevice(raw: GPUDevice) {
  const modules = new Map<PictureProgram, GPUShaderModule>();
  const views = new WeakMap<GPUTexture, GPUTextureView>();
  const viewOf = (texture: GPUTexture) => {
    let view = views.get(texture);
    if (!view) views.set(texture, (view = texture.createView()));
    return view;
  };
  const ids = new WeakMap<object, number>();
  let nextId = 0;
  const idOf = (o: object) => {
    let id = ids.get(o);
    if (id === undefined) ids.set(o, (id = ++nextId));
    return id;
  };
  /** The uniform buffers of the frames that are not being recorded. */
  const spare: Chunk[][] = [];

  async function render(p: PictureProgram, state: State<string, string>): Promise<Pipeline<never>> {
    onlyKeys(state, ['vertex', 'fragment', 'primitive', 'targets', 'depth'], 'render()');
    onlyKeys(state.primitive ?? {}, ['topology'], 'render(), primitive');
    onlyKeys(state.depth ?? {}, ['format', 'compare', 'writes', 'bias'], 'render(), depth');
    const vs = entryOf(p, state.vertex, 'vertex');
    const fs = entryOf(p, state.fragment, 'fragment');
    const reached = (name: string) =>
      (vs.bindings.includes(name) ? STAGE.vertex : 0) |
      (fs.bindings.includes(name) ? STAGE.fragment : 0);
    const slots = Object.entries(p.bindings)
      .filter(([name]) => reached(name))
      .map(([name, b]) => ({ name, ...b }))
      .sort((a, b) => a.binding - b.binding);
    const layout = raw.createBindGroupLayout({
      entries: slots.map((s) => ({
        binding: s.binding,
        visibility: reached(s.name),
        ...s.layout,
      })),
    });
    let module = modules.get(p);
    if (!module) modules.set(p, (module = raw.createShaderModule({ code: p.wgsl })));
    const targets = Array.from({ length: fs.targets }, (_, i): GPUColorTargetState => {
      const t = state.targets?.[i] ?? 'rgba8unorm';
      return typeof t === 'string' ? { format: t } : t;
    });
    const d = state.depth;
    const bias = d?.bias ?? {};
    let gpu: GPURenderPipeline;
    try {
      gpu = await raw.createRenderPipelineAsync({
        layout: raw.createPipelineLayout({ bindGroupLayouts: slots.length ? [layout] : [] }),
        vertex: { module, entryPoint: vs.emitted, buffers: [] },
        fragment: { module, entryPoint: fs.emitted, targets },
        primitive: {
          topology: state.primitive?.topology ?? 'triangle-list',
          cullMode: 'none',
          frontFace: 'ccw',
        },
        ...(d
          ? {
              depthStencil: {
                format: d.format,
                depthCompare: d.compare ?? 'less',
                depthWriteEnabled: d.writes ?? true,
                ...(bias.constant ? { depthBias: bias.constant } : {}),
                ...(bias.slopeScale ? { depthBiasSlopeScale: bias.slopeScale } : {}),
                ...(bias.clamp ? { depthBiasClamp: bias.clamp } : {}),
              },
            }
          : {}),
      });
    } catch (error) {
      throw new Error(
        `The render pipeline of "${vs.name}" and "${fs.name}" could not be created: ${(error as Error).message}`,
      );
    }
    return { gpu, name: fs.name, layout, slots, groups: new Map() };
  }

  function frame() {
    const encoder = raw.createCommandEncoder();
    const chunks = spare.pop() ?? [];
    for (const c of chunks) c.used = 0;
    let current = 0;
    const errors: Promise<GPUError | null>[] = [];
    let submitted = false;

    /** Room for `size` bytes of a uniform, at an offset the device takes. */
    function room(size: number) {
      const align = raw.limits.minUniformBufferOffsetAlignment;
      for (; ; current++) {
        let c = chunks[current];
        if (c) {
          const at = Math.ceil(c.used / align) * align;
          if (at + size <= c.bytes.byteLength) {
            c.used = at + size;
            return { chunk: c, at };
          }
          if (c.used > 0) continue;
        }
        const bytes = new ArrayBuffer(Math.max(CHUNK, Math.ceil(size / 4) * 4));
        const buffer = raw.createBuffer({
          size: bytes.byteLength,
          usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        });
        c = chunks[current] = { buffer, bytes, data: new DataView(bytes), used: size };
        return { chunk: c, at: 0 };
      }
    }

    function scoped(record: () => void) {
      raw.pushErrorScope('validation');
      try {
        record();
      } finally {
        errors.push(raw.popErrorScope());
      }
    }

    function draw(
      target: GPURenderPassEncoder,
      pipeline: Pipeline<never>,
      values: unknown,
      geometry: Geometry,
    ) {
      const { name, slots, groups, layout, gpu } = pipeline;
      if (typeof values !== 'object' || values === null)
        fail(`"${name}": the bindings are not an object.`);
      const given = values as Values;
      for (const k of Object.keys(given))
        if (!slots.some((s) => s.name === k))
          fail(
            `"${name}" reaches no binding "${k}"; it binds ${slots.map((s) => `"${s.name}"`).join(', ') || 'nothing'}.`,
          );
      onlyKeys(geometry, ['count', 'instances'], `"${name}": the geometry`);
      let key = '';
      const entries = slots.map((s): GPUBindGroupEntry => {
        const at = `"${name}", binding "${s.name}"`;
        const v = given[s.name];
        if (v === undefined) fail(`${at} is not given.`);
        let resource: GPUBindingResource;
        if (s.kind === 'uniform') {
          const { chunk, at: offset } = room(s.size!);
          s.pack!(v as never, chunk.data, offset, at);
          resource = { buffer: chunk.buffer, offset, size: s.size! };
          key += `${idOf(chunk.buffer)}@${offset},`;
        } else {
          if (s.kind === 'storage') {
            if (!(v instanceof GPUBuffer)) fail(`${at} takes a GPUBuffer.`);
            resource = { buffer: v as GPUBuffer };
          } else if (s.kind === 'sampler') {
            if (!(v instanceof GPUSampler)) fail(`${at} takes a GPUSampler.`);
            resource = v as GPUSampler;
          } else if (v instanceof GPUTexture) resource = viewOf(v);
          else {
            if (!(v instanceof GPUTextureView)) fail(`${at} takes a GPUTexture or its view.`);
            resource = v as GPUTextureView;
          }
          key += `${idOf(v as object)},`;
        }
        return { binding: s.binding, resource };
      });
      target.setPipeline(gpu);
      if (slots.length) {
        let group = groups.get(key);
        if (!group) {
          // A cache that keeps every group ever made would hold every texture too.
          if (groups.size > 4096) groups.clear();
          groups.set(key, (group = raw.createBindGroup({ layout, entries })));
        }
        target.setBindGroup(0, group);
      }
      target.draw(geometry.count, geometry.instances ?? 1);
    }

    function colorOf(c: ColorTarget): GPURenderPassColorAttachment {
      let target: GPUCanvasContext | GPUTextureView;
      let load: GPULoadOp = 'clear';
      let clear: readonly number[] = [0, 0, 0, 0];
      if ('target' in c) {
        onlyKeys(c, ['target', 'load', 'clear'], 'pass(), a colour target');
        target = c.target;
        load = c.load ?? load;
        clear = c.clear ?? clear;
      } else target = c;
      return {
        view: 'getCurrentTexture' in target ? target.getCurrentTexture().createView() : target,
        loadOp: load,
        storeOp: 'store',
        clearValue: clear as [number, number, number, number],
      };
    }

    return {
      pass({ color, depth }: Targets, record: (pass: Pass) => void) {
        scoped(() => {
          const pass = encoder.beginRenderPass({
            colorAttachments: color.map(colorOf),
            ...(depth
              ? {
                  depthStencilAttachment: {
                    view: viewOf(depth),
                    depthLoadOp: 'clear',
                    depthStoreOp: 'store',
                    depthClearValue: 1,
                  },
                }
              : {}),
          });
          try {
            record({
              draw: (pipeline, values, geometry) =>
                draw(pass, pipeline as Pipeline<never>, values, geometry),
            });
          } finally {
            pass.end();
          }
        });
      },
      /** Resolves once the queue has run the frame, and rejects with its validation error. */
      async submit() {
        if (submitted)
          fail('This frame was submitted already; make a new one with device.frame().');
        submitted = true;
        let done!: Promise<undefined>;
        scoped(() => {
          for (const c of chunks)
            if (c.used) raw.queue.writeBuffer(c.buffer, 0, c.bytes, 0, c.used);
          raw.queue.submit([encoder.finish()]);
          done = raw.queue.onSubmittedWorkDone();
        });
        spare.push(chunks);
        const error = (await Promise.all(errors)).find((e) => e !== null);
        if (error) throw new Error(`The frame did not validate: ${error.message}`);
        await done;
      },
    };
  }

  return {
    texture: ({ size, format }: { size: [number, number]; format: GPUTextureFormat }) =>
      raw.createTexture({
        size,
        format,
        usage:
          GPUTextureUsage.RENDER_ATTACHMENT |
          GPUTextureUsage.TEXTURE_BINDING |
          GPUTextureUsage.COPY_SRC |
          GPUTextureUsage.COPY_DST,
      }),
    load: <V extends Records, F extends Records>(p: PictureProgram<V, F>) =>
      ({ render: (state) => render(p, state) }) as Loaded<V, F>,
    frame,
  };
}
