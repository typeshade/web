import {
  createFrameState,
  sharedDevice,
  type FrameClock,
  type FrameState,
  type MountOptions,
  type Pass,
  type ShaderData,
} from './shader-runtime.ts';

export interface MultipassEnv {
  readonly canvas: HTMLCanvasElement;
  readonly uniformValues: MountOptions['uniformValues'];
  readonly readClock: () => FrameClock;
}

const loadWebGpuPasses = () => import('./shader-runtime-webgpu.ts');
const loadWebGl2Passes = () => import('./shader-runtime-webgl2.ts');

/** A program drawn in several passes (compiler change 0026) as one pass: each of its passes
 *  draws into a texture the size of the canvas, in order, and then the program draws into
 *  the canvas. A pass has two textures, written in turn, so a reader of the pass itself or of
 *  a later one gets the frame before's and a reader of an earlier one gets this frame's. */
export async function buildMultipass(
  env: MultipassEnv,
  backend: 'webgpu' | 'webgl2',
  d: ShaderData,
  frame: FrameState,
): Promise<Pass> {
  const { canvas, readClock } = env;
  const passes = d.passes ?? [];
  const states = passes.map((p) => createFrameState(canvas, p, env.uniformValues, readClock));
  /** Which of each pass's two textures this frame writes. */
  let parity = 0;
  const indexOf = (name: string): number => passes.findIndex((p) => p.name === name);
  /** The texture `reader` (a pass's index, or `passes.length` for the program) reads as `name`. */
  const slot = (reader: number, name: string): [number, number] | null => {
    const j = indexOf(name);
    return j < 0 ? null : [j, j < reader ? parity : 1 - parity];
  };
  const subs: Pass[] = [];
  let main: Pass;
  let passFormat: string;
  let ensure: () => void;
  let drop: () => void;
  if (backend === 'webgpu') {
    const device = await sharedDevice([
      ...d.manifest.features,
      ...passes.flatMap((p) => p.manifest.features),
    ]);
    if (!device) throw new Error('no WebGPU device');
    const format: GPUTextureFormat = 'rgba16float';
    passFormat = format;
    let textures: GPUTexture[][] = [];
    let size = '';
    drop = () => {
      for (const pair of textures) for (const t of pair) t.destroy();
      textures = [];
      size = '';
    };
    ensure = () => {
      const want = `${String(canvas.width)}x${String(canvas.height)}`;
      if (want === size && textures.length > 0) return;
      drop();
      textures = passes.map(() =>
        [0, 1].map(() =>
          device.createTexture({
            size: [canvas.width, canvas.height],
            format,
            usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
          }),
        ),
      );
      size = want;
    };
    ensure();
    const reads = (reader: number) => (name: string) => {
      const at = slot(reader, name);
      return at ? textures[at[0]]![at[1]]!.createView() : null;
    };
    try {
      for (const [i, p] of passes.entries()) {
        subs.push(
          await (
            await loadWebGpuPasses()
          ).createWebGpuPass(canvas, p, states[i]!, {
            target: { format, view: () => textures[i]![parity]!.createView() },
            readPass: reads(i),
          }),
        );
      }
      main = await (
        await loadWebGpuPasses()
      ).createWebGpuPass(canvas, d, frame, { readPass: reads(passes.length) });
    } catch (error) {
      for (const sub of subs) sub.dispose(false);
      drop();
      throw error;
    }
  } else {
    const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
    if (!gl) throw new Error('no WebGL2 context');
    // Rendering to a float texture is an extension in WebGL2. Without it the passes draw
    // into 8 bits a channel, and a value outside 0 to 1 is clamped: the mount says so.
    const float = gl.getExtension('EXT_color_buffer_float') !== null;
    passFormat = float ? 'rgba16float' : 'rgba8';
    let targets: { texture: WebGLTexture; framebuffer: WebGLFramebuffer }[][] = [];
    let size = '';
    drop = () => {
      for (const pair of targets)
        for (const t of pair) {
          gl.deleteTexture(t.texture);
          gl.deleteFramebuffer(t.framebuffer);
        }
      targets = [];
      size = '';
    };
    ensure = () => {
      const want = `${String(canvas.width)}x${String(canvas.height)}`;
      if (want === size && targets.length > 0) return;
      drop();
      targets = passes.map(() =>
        [0, 1].map(() => {
          const texture = gl.createTexture();
          const framebuffer = gl.createFramebuffer();
          if (!texture || !framebuffer) throw new Error('no WebGL2 render target');
          gl.bindTexture(gl.TEXTURE_2D, texture);
          gl.texImage2D(
            gl.TEXTURE_2D,
            0,
            float ? gl.RGBA16F : gl.RGBA8,
            canvas.width,
            canvas.height,
            0,
            gl.RGBA,
            float ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE,
            null,
          );
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAX_LEVEL, 0);
          gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
          gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
          return { texture, framebuffer };
        }),
      );
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, null);
      size = want;
    };
    ensure();
    const reads = (reader: number) => (name: string) => {
      const at = slot(reader, name);
      return at ? targets[at[0]]![at[1]]!.texture : null;
    };
    try {
      for (const [i, p] of passes.entries()) {
        subs.push(
          await (
            await loadWebGl2Passes()
          ).createWebGl2Pass(canvas, p, states[i]!, {
            target: () => targets[i]![parity]!.framebuffer,
            readPass: reads(i),
          }),
        );
      }
      main = await (
        await loadWebGl2Passes()
      ).createWebGl2Pass(canvas, d, frame, { readPass: reads(passes.length) });
    } catch (error) {
      for (const sub of subs) sub.dispose(false);
      drop();
      throw error;
    }
  }
  return {
    passFormat,
    draw(again?: boolean): void {
      ensure();
      // The frame last drawn wrote the textures of the parity before this one.
      if (again) parity = 1 - parity;
      subs.forEach((sub, i) => {
        states[i]!.pack(frame.seconds);
        sub.draw();
      });
      main.draw();
      parity = 1 - parity;
    },
    busy: () => main.busy() || subs.some((sub) => sub.busy()),
    lastFrameMs: () => Math.max(main.lastFrameMs(), ...subs.map((sub) => sub.lastFrameMs())),
    dispose(release: boolean): void {
      for (const sub of subs) sub.dispose(false);
      drop();
      main.dispose(release);
    },
    onLost: (handler) => main.onLost(handler),
    ...(main.captureConsole ? { captureConsole: main.captureConsole } : {}),
    reset(): void {
      drop();
      parity = 0;
      ensure();
    },
  };
}
