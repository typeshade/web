// The host: paints the three layers once for the size of the canvas, then shows them each frame.
import { createDevice } from 'typeshade/runtime';
import bakeProgram from './bake.shade.ts';
import showProgram from './show.shade.ts';
import { lookCloser, standing } from '../view.ts';
import type { Strokes } from './paint.worker.ts';

/** Numbers in one stroke. */
const FLOATS = 24;
const TURN = 0.004;
/** Seconds of the brush in one second: the picture is done after about three. */
const PACE = 2.1;
/** The picture has no back, so it turns this far at most and springs back. */
const MOST_YAW = 0.38;
const MOST_TIP = 0.2;
/** The sheets of a layer, in the order of `Layer.sheet`. */
const SHEETS = ['', 'Flat', 'Draft', 'Wet'];
const within = (angle: number, most: number) => most * Math.tanh(angle / most);
/** Where each layer lies in the picture: its middle, and half its size. */
const LAYERS = {
  land: { middle: [0, 0.3], half: [5, 1.65] },
  sea: { middle: [0, -2.05], half: [5.2, 1.65] },
  pine: { middle: [3.5, -0.65], half: [1.6, 2.65] },
} as const;
type Name = keyof typeof LAYERS;
const NAMES = Object.keys(LAYERS) as Name[];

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

export async function runIlwol(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  zoom: HTMLButtonElement,
) {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter) return false;
  const raw = await adapter.requestDevice();
  const device = await createDevice({ device: raw });
  const context = canvas.getContext('webgpu')!;
  const format = navigator.gpu.getPreferredCanvasFormat();
  context.configure({ device: raw, format, alphaMode: 'opaque' });
  const over = { srcFactor: 'one' as const, dstFactor: 'one-minus-src-alpha' as const };
  const [laid, marks, show] = await Promise.all([
    layOutStrokes(),
    device.load(bakeProgram).render({
      primitive: { topology: 'triangle-strip' },
      targets: [{ format: 'rgba8unorm', blend: { color: over, alpha: over } }],
    }),
    device.load(showProgram).render({ targets: [format] }),
  ]);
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
  const sheets: Record<string, GPUTexture> = {};
  let baked = 0;
  let closeUp = 0;

  /** Paints these sheets of every layer with `density` pixels to a unit of the picture. */
  async function bake(kinds: readonly string[], density: number) {
    for (const name of NAMES) {
      const { middle, half } = LAYERS[name];
      const [w, h] = half.map((v) => Math.min(4096, Math.round(v * 2 * density)));
      for (const kind of kinds) {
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
                },
                strokes: strokes[name].buffer,
              },
              { count: 130, instances: strokes[name].count },
            );
          },
        );
        await f.submit();
        sheets[name + kind]?.destroy();
        sheets[name + kind] = target;
      }
    }
  }

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // Where the reader asked for less motion the finished picture stands still. A press of the button that
  // plays it again is a wish to see it, so it plays once.
  let asks = false;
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
      await bake(SHEETS, density);
      baked = density;
      last = 0;
      now = performance.now();
    }
    const elapsed = last ? Math.min((now - last) / 1000, 1 / 10) : 1 / 60;
    last = now;
    if (!still.matches || asks) clock += elapsed;
    if ((clock - began) * PACE > 10) asks = false;
    if (!spin.held) {
      const back = still.matches ? 0 : Math.exp(-4 * elapsed);
      spin.yaw *= back;
      spin.tip *= back;
    }
    const since = still.matches && !asks ? 99 : (clock - began) * PACE;
    unit = 2 / (stage.clientHeight * whole);
    const moving = closer.step(
      elapsed,
      (size) => {
        const half = 1 / (whole * size);
        return {
          x: Math.max(REACH - wide * half, 0),
          up: up(1 / whole, size),
          down: Math.max(1 / whole - half, 0),
        };
      },
      still.matches,
    );
    const { view } = closer;
    const scale = whole * share * view.size;
    // The finished colours are painted once more, finer, the first time that it is enlarged.
    if (view.size > 1.2 && closeUp !== baked) {
      closeUp = baked;
      await bake(['Near'], density * Math.min(MOST, 2.4));
      last = 0;
    }
    const ground = document.documentElement.dataset.ground === 'night' ? 1 : 0;
    night = still.matches ? ground : night + (ground - night) * (1 - Math.exp(-7 * elapsed));
    const at = (name: Name) => [...LAYERS[name].middle, ...LAYERS[name].half];
    const scene = {
      view: [aspect, 2 / h],
      center: [
        (-view.x * scale) / aspect,
        (tall ? 0.1 : 0.06) * share * view.size - view.y * scale - low,
      ],
      sky: [2.36, 1.82],
      scale,
      yaw: within(spin.yaw, MOST_YAW) + (still.matches ? 0 : 0.04 * Math.sin(clock * 0.25)),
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
    await f.submit();
    asked = false;
    if (visible && (!still.matches || asks || spin.held || moving)) wake();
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
    asks = true;
    closer.whole();
    wake();
  };
}
