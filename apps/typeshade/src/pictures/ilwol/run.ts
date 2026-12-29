// The host: paints the three layers once for the size of the canvas, then shows them each frame.
import bakeProgram from './bake.shade.ts';
import showProgram from './show.shade.ts';
import { oneAhead } from '../ahead.ts';
import { openGpu } from '../gpu.ts';
import { lookCloser, standing } from '../view.ts';
import type { Strokes } from './paint.worker.ts';

/** Numbers in one stroke. */
const FLOATS = 24;
const TURN = 0.004;
/** Seconds of the brush in one second: the picture is done after about three. */
const PACE = 2.1;
/** The time at which the first line shows. */
const START = 0.2;
/** The picture has no back, so it turns this far at most and springs back. */
const MOST_YAW = 0.38;
const MOST_TIP = 0.2;
/** The sheets of a layer, in the order of `Layer.sheet`. */
const SHEETS = ['', 'Flat', 'Draft', 'Wet'];
const within = (angle: number, most: number) => most * Math.tanh(angle / most);
/** Where each layer lies in the picture: its middle, half its size, and the steps of a stroke. The waves
 *  and the needles are short, and there are many of them. */
const LAYERS = {
  land: { middle: [0, 0.3], half: [5, 1.65], steps: 32 },
  sea: { middle: [0, -2.05], half: [5.2, 1.65], steps: 24 },
  pine: { middle: [3.5, -0.65], half: [1.6, 2.65], steps: 16 },
} as const;
type Name = keyof typeof LAYERS;
const NAMES = Object.keys(LAYERS) as Name[];
/** The order the sheets are painted in, one before each frame: the first frame needs the drawing of the
 *  peaks alone. The finished colours of a layer come last, since the wet sheet says when they show. */
const ORDER = ['Draft', 'Flat', 'Wet', ''].flatMap((kind) => NAMES.map((name) => ({ name, kind })));

/** Half the width of the picture. */
const REACH = 4.3;
/** It can be enlarged this much. */
const MOST = 3;

function layOutStrokes() {
  return new Promise<Strokes>((resolve, reject) => {
    const worker = new Worker(new URL('./paint.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = ({ data }: MessageEvent<Strokes>) => {
      worker.terminate();
      resolve(data);
    };
    worker.onerror = (event) => {
      worker.terminate();
      reject(new Error(event.message || 'the strokes of the picture could not be laid out'));
    };
  });
}

// It starts when this file is read: the strokes, the device and the pipelines need no canvas.
async function prepare() {
  const strokes = Promise.resolve(window.earlyStrokes as Promise<Strokes | null> | undefined).then(
    (early) => early ?? layOutStrokes(),
  );
  strokes.catch(() => {});
  const gpu = await openGpu();
  if (!gpu) return null;
  const { device, format } = gpu;
  const over = { srcFactor: 'one' as const, dstFactor: 'one-minus-src-alpha' as const };
  const [laid, marks, show] = await Promise.all([
    strokes,
    device.load(bakeProgram).render({
      primitive: { topology: 'triangle-strip' },
      targets: [{ format: 'rgba8unorm', blend: { color: over, alpha: over } }],
    }),
    device.load(showProgram).render({ targets: [format] }),
  ]);
  return { ...gpu, laid, marks, show };
}
const prepared = prepare();
prepared.catch(() => {});

export async function runIlwol(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  zoom: HTMLButtonElement,
) {
  const ready = await prepared;
  if (!ready) return false;
  const { raw, device, format, laid, marks, show } = ready;
  const context = canvas.getContext('webgpu')!;
  context.configure({ device: raw, format, alphaMode: 'opaque' });
  const smooth = raw.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const strokes = Object.fromEntries(
    NAMES.map((name) => {
      const data = laid[name];
      const buffer = raw.createBuffer({
        size: data.byteLength,
        usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST,
      });
      raw.queue.writeBuffer(buffer, 0, data);
      return [name, { buffer, count: data.length / FLOATS }];
    }),
  ) as Record<Name, { buffer: GPUBuffer; count: number }>;
  // The four sheets of each layer are what show.shade.ts binds; the finer ones come later.
  const sheets = {} as Record<string, GPUTexture> &
    Record<`${Name}${'' | 'Flat' | 'Draft' | 'Wet'}`, GPUTexture>;
  // Empty paper stands for a sheet that is not painted yet.
  for (const name of NAMES)
    for (const kind of SHEETS)
      sheets[name + kind] = raw.createTexture({
        size: [1, 1],
        format: 'rgba8unorm',
        usage: GPUTextureUsage.TEXTURE_BINDING,
      });
  let unpainted: typeof ORDER = [];
  let baked = 0;
  let closeUp = 0;

  /** Paints one sheet of one layer with `density` pixels to a unit of the picture. */
  async function bake({ name, kind }: (typeof ORDER)[number], density: number) {
    const { middle, half, steps } = LAYERS[name];
    const [w, h] = half.map((v) => Math.min(4096, Math.round(v * 2 * density)));
    const target = raw.createTexture({
      size: [w!, h!],
      format: 'rgba8unorm',
      usage: GPUTextureUsage.RENDER_ATTACHMENT | GPUTextureUsage.TEXTURE_BINDING,
    });
    const f = device.frame();
    f.pass(
      { color: [{ target: target.createView(), load: 'clear', clear: [0, 0, 0, 0] }] },
      (pass) => {
        pass.draw(
          marks,
          {
            layer: {
              middle: [...middle],
              half: [...half],
              px: 1 / density,
              sheet: Math.max(SHEETS.indexOf(kind), 0),
              steps,
            },
            strokes: strokes[name].buffer,
          },
          { count: 2 * (steps + 1), instances: strokes[name].count },
        );
      },
    );
    await f.submit();
    sheets[name + kind]?.destroy();
    sheets[name + kind] = target;
  }

  const spin = { yaw: 0, tip: 0, held: false };
  let clock = 0;
  let began = 0;
  let last = 0;
  let visible = true;
  // The ground turns from paper to night and back in about half a second.
  let night = document.documentElement.dataset.ground === 'night' ? 1 : 0;
  let asked = false;
  let unit = 1;
  let began_at = { yaw: 0, tip: 0 };
  const closer = lookCloser(stage, zoom, {
    drag(x, y) {
      if (!spin.held) began_at = { yaw: spin.yaw, tip: spin.tip };
      Object.assign(spin, {
        held: true,
        yaw: began_at.yaw + x * TURN,
        tip: began_at.tip + y * TURN,
      });
    },
    drop() {
      spin.held = false;
    },
    wake,
    unit: () => unit,
    most: MOST,
  });

  const ahead = oneAhead();
  const frame = async (now: number) => {
    // The other theme's picture hides this one, and nothing can be drawn without a size.
    if (!canvas.clientWidth) {
      asked = false;
      last = 0;
      return;
    }
    // A large window has enough pixels without the finest scale.
    const area = canvas.clientWidth * canvas.clientHeight;
    const ratio = Math.min(devicePixelRatio, 2, Math.max(1, Math.sqrt(5e6 / area)));
    const w = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const h = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (w !== canvas.width || h !== canvas.height) Object.assign(canvas, { width: w, height: h });
    const aspect = w / h;
    // A tall screen fits all five peaks and the trunks of both pines.
    const { share, low, up } = standing(stage, canvas);
    const wide = aspect / share;
    const tall = wide < 1;
    const whole = tall ? Math.min(0.3, wide / REACH) : Math.min(0.4, wide / 4.4);
    const density = ((whole * h * share) / 2) * 1.12;
    if (Math.abs(density / (baked || 1) - 1) > 0.1) {
      unpainted = [...ORDER];
      await bake(unpainted.shift()!, density);
      baked = density;
      last = 0;
      now = performance.now();
    }
    const elapsed = last ? Math.min((now - last) / 1000, 1 / 10) : 1 / 60;
    last = now;
    clock += elapsed;
    if (!spin.held) {
      const back = Math.exp(-4 * elapsed);
      spin.yaw *= back;
      spin.tip *= back;
    }
    const since = START + (clock - began) * PACE;
    unit = 2 / (stage.clientHeight * whole);
    closer.step(elapsed, (size) => {
      const half = 1 / (whole * size);
      return {
        x: Math.max(REACH - wide * half, 0),
        up: up(1 / whole, size),
        down: Math.max(1 / whole - half, 0),
      };
    });
    const { view } = closer;
    const scale = whole * share * view.size;
    // The finished colours are painted once more, finer, the first time that it is enlarged.
    if (view.size > 1.2 && closeUp !== baked) {
      closeUp = baked;
      for (const name of NAMES) await bake({ name, kind: 'Near' }, density * Math.min(MOST, 2.4));
      last = 0;
    }
    const ground = document.documentElement.dataset.ground === 'night' ? 1 : 0;
    night = night + (ground - night) * (1 - Math.exp(-7 * elapsed));
    const at = (name: Name) => [...LAYERS[name].middle, ...LAYERS[name].half];
    const scene = {
      view: [aspect, 2 / h],
      center: [
        (-view.x * scale) / aspect,
        (tall ? 0.1 : 0.06) * share * view.size - view.y * scale - low,
      ],
      sky: [2.36, 1.82],
      scale,
      yaw: within(spin.yaw, MOST_YAW) + 0.04 * Math.sin(clock * 0.25),
      tilt: within(spin.tip, MOST_TIP),
      time: clock + 40,
      night,
      deep: tall ? 3.05 : 99,
      since,
      landAt: at('land'),
      seaAt: at('sea'),
      pineAt: at('pine'),
    };
    // The finer sheets are used when the coarse ones would be stretched.
    const fine =
      sheets.landNear && view.size > 1.2
        ? Object.fromEntries(NAMES.map((name) => [name, sheets[name + 'Near']!]))
        : {};
    const { landNear: _a, seaNear: _b, pineNear: _c, ...shown } = sheets;
    const f = device.frame();
    f.pass({ color: [context] }, (pass) => {
      pass.draw(show, { scene, ...shown, ...fine, smooth }, { count: 3 });
    });
    await ahead(f.submit());
    // One more sheet after each frame, until all are there.
    const next = unpainted.shift();
    if (next) await bake(next, baked);
    asked = false;
    if (visible) wake();
  };
  function wake() {
    if (asked || !visible) return;
    asked = true;
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    wake();
  }).observe(canvas);
  addEventListener('resize', wake);
  new MutationObserver(wake).observe(document.documentElement, {
    attributeFilter: ['data-ground'],
  });
  wake();
  return () => {
    began = clock;
    last = 0;
    closer.whole();
    wake();
  };
}
