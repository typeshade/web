// The host of attractors.shade.ts: it runs the compute step, then draws trails and bloom.
import { array, createDevice } from 'typeshade/runtime';
import program from './attractors.shade.ts';
import blurProgram from './blur.shade.ts';
import downProgram from './down.shade.ts';
import fadeProgram from './fade.shade.ts';
import showProgram from './show.shade.ts';

/** Simulated time for each second on the wall, whatever the screen's refresh rate. */
const PACE = 0.426;
const FLOWER_PACE = 0.46;
const POINTER_PULL = 14;
/** The tilt of the camera, in radians. */
const TILT = 0.218;
const FLOWER_TILT = 0.025;
/** How far the flower turns for each pixel of a drag, in radians, and how far it may tip. */
const TURN = 0.008;
const MOST_TIP = 1.2;
/** The storm reads as a taegeuk from the front, so it turns this far at most and springs back. */
const STORM_YAW = 0.6;
const STORM_TIP = 0.42;
/** A turn that meets more resistance the nearer it comes to its limit. */
const within = (angle: number, most: number) => most * Math.tanh(angle / most);
/** How long the ground takes to turn, in seconds. The page's own transition has the same time. */
const GROUND = 0.3;
/** The flower opens once the bud has gathered, and slowly, since it is the thing to watch. */
const GATHER = 0.35;
const BLOOM = 2.8;
/** As long as the canvas takes to fade, which Attractors.astro sets. */
const FADE_MS = 1400;
/** ALONG times ACROSS in attractors.shade.ts. */
const PETAL_CELLS = 28 * 20;

/**
 * Where the picture sits on the stage, in NDC, and how large one unit is. `storm` goes from 0 to 1:
 * the storm is wider than the flower, so it is drawn smaller.
 */
const placing = (width: number, storm: number) =>
  width < 1024
    ? { x: 0.1, y: -0.26, scale: 0.27 - 0.05 * storm }
    : { x: 0.4, y: 0, scale: 0.34 - 0.04 * storm };

const onDarkGround = () => {
  const chosen = document.documentElement.dataset.theme;
  return chosen ? chosen === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
};

const easeOut = (t: number) => 1 - (1 - Math.max(0, Math.min(1, t))) ** 3;
const easeInOut = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2;
};

export async function runAttractors(canvas: HTMLCanvasElement, stage: HTMLElement) {
  const gpu = navigator.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter) return;
  const raw = await adapter.requestDevice();
  const device = await createDevice({ device: raw });
  const context = canvas.getContext('webgpu')!;
  const format = gpu.getPreferredCanvasFormat();
  context.configure({ device: raw, format, alphaMode: 'premultiplied' });

  const count = 24_000;
  const particles = array(count * 8, 'f32');
  const loaded = device.load(program);
  const blendTo = (color: object) => [{ format: 'rgba16float', blend: { color, alpha: color } }];
  const over = { srcFactor: 'one' as const, dstFactor: 'one-minus-src-alpha' as const };
  const small = { targets: [{ format: 'rgba16float' as const }] };
  const [seed, step, fade, draw, petals, down, blur, show] = await Promise.all([
    loaded.compute('seed'),
    loaded.compute('step'),
    device.load(fadeProgram).render({
      targets: blendTo({ srcFactor: 'zero', dstFactor: 'one-minus-src-alpha' }),
    }),
    loaded.render({
      vertex: 'particleVs',
      fragment: 'particleFs',
      primitive: { topology: 'triangle-strip' },
      targets: blendTo({ srcFactor: 'one', dstFactor: 'one' }),
    }),
    loaded.render({
      vertex: 'petalVs',
      fragment: 'petalFs',
      targets: [{ format, blend: { color: over, alpha: over } }],
    }),
    device.load(downProgram).render(small),
    device.load(blurProgram).render(small),
    device.load(showProgram).render({ targets: [{ format, blend: { color: over, alpha: over } }] }),
  ]);

  let reseed = true;
  // The dark page shows the flower.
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

  // A drag turns the flower, and it coasts to a stop after the hand leaves.
  const spin = { yaw: 0, tip: 0, speed: 0, x: 0, y: 0, at: 0, held: false };
  const grab = (e: PointerEvent) => {
    if ((e.target as Element).closest('a, button, [role=radiogroup]')) return;
    Object.assign(spin, { x: e.clientX, y: e.clientY, at: e.timeStamp, speed: 0, held: true });
    stage.setPointerCapture(e.pointerId);
  };
  const turn = (e: PointerEvent) => {
    const by = (e.clientX - spin.x) * TURN;
    spin.yaw += by;
    spin.speed = by / Math.max(0.004, (e.timeStamp - spin.at) / 1000);
    spin.tip = Math.max(-MOST_TIP, Math.min(MOST_TIP, spin.tip + (e.clientY - spin.y) * TURN));
    Object.assign(spin, { x: e.clientX, y: e.clientY, at: e.timeStamp });
    age = Math.min(age, 1.8);
  };
  // The whole stage listens, so the pointer pulls over the headline too.
  const move = (e: PointerEvent) => {
    if (spin.held) return turn(e);
    // A finger turns the picture, and only a mouse that hovers pulls.
    if (e.pointerType !== 'mouse') return;
    const box = canvas.getBoundingClientRect();
    const aspect = box.width / box.height;
    const at = placing(box.width, light);
    const nx = ((e.clientX - box.left) / box.width) * 2 - 1;
    const ny = 1 - ((e.clientY - box.top) / box.height) * 2;
    pointer.x = ((nx - at.x) / at.scale) * aspect;
    pointer.y = (ny - at.y) / at.scale;
    pointer.on = true;
  };
  stage.addEventListener('pointermove', move);
  stage.addEventListener('pointerdown', (e) => {
    grab(e);
    if (spin.held) pointer.on = false;
    else move(e);
  });
  for (const type of ['pointerleave', 'pointerup', 'pointercancel'] as const)
    stage.addEventListener(type, (e) => {
      // A hand that rests before it lets go leaves the flower at rest.
      if (e.timeStamp - spin.at > 80) spin.speed = 0;
      spin.held = false;
      if (type === 'pointerleave' || e.pointerType !== 'mouse') pointer.on = false;
    });

  // The view sways a little, so near and far particles pass each other and the depth reads.
  let clock = 0;
  let born = 0;
  let turnedAt = -9;
  // Where the camera was in the last frame.
  let faced = 0;
  // How much the storm's strokes stand in for its trails: 1 while a hand turns it.
  let swift = 0;
  let from = onDarkGround() ? 0 : 1;
  // 1 on the light ground of the storm, 0 on the dark one of the flower.
  let light = from;
  const yaw = () =>
    (flower ? spin.yaw : within(spin.yaw, STORM_YAW)) +
    (still.matches ? 0 : 0.3 * Math.sin(clock * 0.2));
  const tilt = () => (flower ? spin.tip + FLOWER_TILT : within(spin.tip, STORM_TIP) + TILT);
  // A point on the screen's plane through the middle of the scene. It undoes the shader's camera.
  const inScene = (x: number, y: number) => {
    const back = -Math.sin(tilt()) * y;
    const [c, s] = [Math.cos(yaw()), Math.sin(yaw())];
    return [c * x - s * back, Math.cos(tilt()) * y, s * x + c * back];
  };
  const world = (dt: number) => ({
    pointer: [...inScene(pointer.x, pointer.y), pointer.on ? POINTER_PULL : 0],
    view: [size[0] / size[1], 2.4 / size[1]],
    center: [placing(canvas.clientWidth, light).x, placing(canvas.clientWidth, light).y],
    scale: placing(canvas.clientWidth, light).scale,
    dt,
    yaw: yaw(),
    tilt: tilt(),
    time: clock,
    flower: flower ? 1 : 0,
    bloom: still.matches ? 1 : 0.08 + 0.92 * easeInOut((clock - born - GATHER) / BLOOM),
    since: still.matches ? 9 : clock - turnedAt,
    real: dt / (flower ? FLOWER_PACE : PACE),
    swift,
  });

  let visible = true;
  let running = false;
  let asked = false;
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
    asked = false;
    running = true;
    resize();
    const elapsed = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += elapsed;
    const groups = [Math.ceil(count / 64)];
    const f = device.frame();
    const fresh = reseed;
    const turned = flower !== onDarkGround();
    // The particles of one picture fly into the other. A still picture fades instead.
    if (turned && !reseed && still.matches) restart();
    else if (turned || reseed) {
      flower = onDarkGround();
      born = clock;
      stage.style.cursor = 'grab';
      // The nearest way back to the front, for the storm.
      spin.yaw = Math.atan2(Math.sin(spin.yaw), Math.cos(spin.yaw));
      spin.speed = 0;
      if (!fresh) {
        turnedAt = clock;
        from = flower ? 1 : 0;
      }
    }
    const dt = elapsed * (flower ? FLOWER_PACE : PACE);
    if (!spin.held && flower) {
      spin.yaw += still.matches ? 0 : spin.speed * elapsed;
      spin.speed *= Math.exp(-3 * elapsed);
    }
    if (!spin.held && !flower) {
      const back = still.matches ? 0 : Math.exp(-6 * elapsed);
      spin.yaw *= back;
      spin.tip *= back;
    }
    // The ink turns into light as the ground turns: fast at first, so the click is answered.
    const ground = flower ? 0 : 1;
    const eased = still.matches ? 1 : easeOut((clock - turnedAt) / GROUND);
    light = from + (ground - from) * eased;
    if (reseed) {
      age = 0;
      f.dispatch(seed, { world: world(0.01), particles }, groups);
      // The swarm takes its shape before it is shown.
      for (let i = 0; i < 120; i++) f.dispatch(step, { world: world(0.01), particles }, groups);
      reseed = false;
    }
    age += dt;
    // The trails of the old picture clear at once, so the flight itself is seen.
    const settled = still.matches ? 1 : easeInOut((clock - turnedAt - 0.25) / 0.35);
    // A turn of the camera leaves the trails behind, so they are shorter while it turns.
    const facing = spin.yaw + spin.tip;
    const steady = 1 / (1 + (0.35 * Math.abs(facing - faced)) / elapsed);
    // Between two events of the pointer the turn seems to rest, so this falls slowly.
    const rate = Math.abs(facing - faced) / elapsed;
    swift = flower ? 0 : Math.max(Math.min(0.98, rate / 0.4), swift * Math.exp(-5 * elapsed));
    faced = facing;
    const kept = 0.6 + ((flower ? 0.876 : 0.903) - 0.6) * settled * (flower ? steady : 1);
    const keep = kept ** (1 / (1 - swift));
    f.dispatch(step, { world: world(dt), particles }, groups);
    f.pass({ color: [{ target: trail, load: fresh ? 'clear' : 'load' }] }, (pass) => {
      pass.draw(fade, { loss: { amount: 1 - keep ** (elapsed * 30) } }, { count: 3 });
      pass.draw(draw, { world: world(dt), points: particles }, { count: 4, instances: count });
    });
    f.pass({ color: [half] }, (pass) => pass.draw(down, { source: trail }, { count: 3 }));
    f.pass({ color: [bloom] }, (pass) => pass.draw(blur, { source: half }, { count: 3 }));
    f.pass({ color: [context] }, (pass) => {
      // The sheets of the petals lie under the strokes: PETAL_CELLS cells of two triangles each.
      if (flower || clock - turnedAt < 0.2)
        pass.draw(petals, { world: world(dt) }, { count: PETAL_CELLS * 6, instances: 5 });
      pass.draw(show, { trail, bloom, look: { light } }, { count: 3 });
    });
    await f.submit();
    running = false;
    if (fresh) {
      leaving = false;
      canvas.setAttribute('data-shown', '');
    }
    // With reduced motion the simulation stops on a formed picture until the reader acts.
    if (visible && (!still.matches || age < 2.5 || pointer.on)) wake();
  };
  // Many events ask for a frame, and only one may be on its way: each would start a loop.
  const wake = () => {
    if (running || asked || !visible) return;
    asked = true;
    requestAnimationFrame(frame);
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
}
