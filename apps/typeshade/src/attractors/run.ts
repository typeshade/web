// The host of attractors.shade.ts: it runs the compute step, then draws trails and bloom.
import { array, createDevice } from 'typeshade/runtime';
import program from './attractors.shade.ts';
import blurProgram from './blur.shade.ts';
import downProgram from './down.shade.ts';
import fadeProgram from './fade.shade.ts';
import showProgram from './show.shade.ts';

/** Simulated time for each second on the wall, whatever the screen's refresh rate. */
const PACE = 0.46;
const POINTER_PULL = 14;
/** The tilt of the camera, as in attractors.shade.ts. */
const TILT = 0.025;
/** How long the flower takes to open, in seconds. */
const BLOOM = 6;
/** As long as the canvas takes to fade, which Attractors.astro sets. */
const FADE_MS = 1400;

/** Where the attractors sit on the stage, in NDC, and how large one unit is. */
const placing = (width: number) =>
  width < 1024 ? { x: 0, y: -0.42, scale: 0.2 } : { x: 0.4, y: 0, scale: 0.34 };

const onDarkGround = () => {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

export async function runAttractors(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  onFail: () => void,
) {
  const gpu = navigator.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter) return onFail();
  const raw = await adapter.requestDevice();
  const device = await createDevice({ device: raw });
  const context = canvas.getContext('webgpu')!;
  const format = gpu.getPreferredCanvasFormat();
  context.configure({ device: raw, format, alphaMode: 'premultiplied' });

  const count = 24_000;
  const particles = array(count * 8, 'f32');
  const loaded = device.load(program);
  const blendTo = (color: object) => [{ format: 'rgba16float', blend: { color, alpha: color } }];
  const small = { targets: [{ format: 'rgba16float' as const }] };
  const [seed, step, fade, draw, down, blur, show] = await Promise.all([
    loaded.compute('seed'),
    loaded.compute('step'),
    device.load(fadeProgram).render({
      targets: blendTo({ srcFactor: 'zero', dstFactor: 'one-minus-src-alpha' }),
    }),
    loaded.render({
      primitive: { topology: 'triangle-strip' },
      targets: blendTo({ srcFactor: 'one', dstFactor: 'one' }),
    }),
    device.load(downProgram).render(small),
    device.load(blurProgram).render(small),
    device.load(showProgram).render({ targets: [format] }),
  ]);

  let reseed = true;
  // The dark page shows the flower. It changes only with a new start.
  let flower = onDarkGround();
  const pointer = { x: 0, y: 0, on: false };
  let trail = device.texture({ size: [1, 1], format: 'rgba16float' });
  let half = device.texture({ size: [1, 1], format: 'rgba16float' });
  let bloom = device.texture({ size: [1, 1], format: 'rgba16float' });
  let size: [number, number] = [0, 0];

  const resize = () => {
    const scale = Math.min(devicePixelRatio, 1.5);
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (w === size[0] && h === size[1]) return;
    size = [w, h];
    canvas.width = w;
    canvas.height = h;
    trail.destroy();
    trail = device.texture({ size, format: 'rgba16float' });
    half.destroy();
    bloom.destroy();
    const quarter: [number, number] = [Math.ceil(w / 4), Math.ceil(h / 4)];
    half = device.texture({ size: quarter, format: 'rgba16float' });
    bloom = device.texture({ size: quarter, format: 'rgba16float' });
  };

  // The whole stage listens, so the pointer pulls over the headline too.
  const move = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const aspect = box.width / box.height;
    const at = placing(box.width);
    const nx = ((e.clientX - box.left) / box.width) * 2 - 1;
    const ny = 1 - ((e.clientY - box.top) / box.height) * 2;
    pointer.x = ((nx - at.x) / at.scale) * aspect;
    pointer.y = (ny - at.y) / at.scale;
    pointer.on = true;
  };
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerdown', move);
  for (const type of ['pointerleave', 'pointerup', 'pointercancel'] as const)
    stage.addEventListener(type, (e) => {
      if (type === 'pointerleave' || e.pointerType !== 'mouse') pointer.on = false;
    });

  // The view sways a little, so near and far particles pass each other and the depth reads.
  let clock = 0;
  let born = 0;
  const yaw = () => (still.matches ? 0 : 0.3 * Math.sin(clock * 0.2));
  // A point on the screen's plane through the middle of the scene. It undoes the shader's camera.
  const inScene = (x: number, y: number) => {
    const back = -Math.sin(TILT) * y;
    const [c, s] = [Math.cos(yaw()), Math.sin(yaw())];
    return [c * x - s * back, Math.cos(TILT) * y, s * x + c * back];
  };
  const world = (dt: number) => ({
    pointer: [...inScene(pointer.x, pointer.y), pointer.on ? POINTER_PULL : 0],
    view: [size[0] / size[1], 2.4 / size[1]],
    center: [placing(canvas.clientWidth).x, placing(canvas.clientWidth).y],
    scale: placing(canvas.clientWidth).scale,
    dt,
    yaw: yaw(),
    time: clock,
    flower: flower ? 1 : 0,
    bloom: still.matches ? 1 : Math.min(1, 0.08 + (clock - born) / BLOOM),
  });

  let visible = true;
  let running = false;
  let age = 0;
  let last = 0;
  let leaving = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  // A new start fades the old picture out first, so no particle jumps.
  const restart = () => {
    if (leaving) return;
    leaving = true;
    canvas.removeAttribute('data-shown');
    setTimeout(() => {
      reseed = true;
      wake();
    }, FADE_MS);
  };
  const frame = async (now: number) => {
    running = true;
    resize();
    const elapsed = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += elapsed;
    const dt = elapsed * PACE;
    const groups = [Math.ceil(count / 64)];
    const f = device.frame();
    if (reseed) {
      flower = onDarkGround();
      born = clock;
    } else if (flower !== onDarkGround()) restart();
    const fresh = reseed;
    if (reseed) {
      age = 0;
      f.dispatch(seed, { world: world(0.01), particles }, groups);
      // The swarm takes its shape before it is shown.
      for (let i = 0; i < 120; i++) f.dispatch(step, { world: world(0.01), particles }, groups);
      reseed = false;
    }
    age += dt;
    f.dispatch(step, { world: world(dt), particles }, groups);
    f.pass({ color: [{ target: trail, load: fresh ? 'clear' : 'load' }] }, (pass) => {
      pass.draw(
        fade,
        { loss: { amount: 1 - (flower ? 0.876 : 0.891) ** (elapsed * 30) } },
        { count: 3 },
      );
      pass.draw(draw, { world: world(dt), points: particles }, { count: 4, instances: count });
    });
    f.pass({ color: [half] }, (pass) => pass.draw(down, { source: trail }, { count: 3 }));
    f.pass({ color: [bloom] }, (pass) => pass.draw(blur, { source: half }, { count: 3 }));
    f.pass({ color: [context] }, (pass) => {
      const look = { light: onDarkGround() ? 0 : 1 };
      pass.draw(show, { trail, bloom, look }, { count: 3 });
    });
    await f.submit();
    running = false;
    if (fresh) {
      leaving = false;
      canvas.setAttribute('data-shown', '');
    }
    // With reduced motion the simulation stops on a formed picture until the reader acts.
    if (visible && (!still.matches || age < 2.5 || pointer.on)) requestAnimationFrame(frame);
  };
  const wake = () => {
    if (!running && visible) requestAnimationFrame(frame);
  };
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    wake();
  }).observe(canvas);
  stage.addEventListener('pointermove', wake);
  // A still picture starts again when the theme changes.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', wake);
  new MutationObserver(wake).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  wake();
  return restart;
}
