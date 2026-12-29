// The host of flower.shade.ts: it lays the sheets of paint over each other and opens the flowers.
import program from './flower.shade.ts';
import foliageProgram from './foliage.shade.ts';
import { layOut } from './garden.ts';
import { clocks } from './pace.ts';
import { oneAhead } from '../ahead.ts';
import { openGpu } from '../gpu.ts';
import { lookCloser, standing } from '../view.ts';

/** How fast the branch grows. The times below and in the garden are for 1. */
const PACE = 1.4;
/** How long a flower takes to open, in seconds. */
const BLOOM = 1.4;
/** When the last flower is open. */
const DONE = 3;
/** Points of the stamens of a flower. */
const GRAINS = 2000;
/** Where the column of an unturned flower points to on the screen. */
const AXIS = 2.2;

const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2;
};
/** From 0 to 1, a little past it, and back. */
const spring = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-3.4 * t) * Math.cos(6 * t));

// It starts when this file is read: the device and the pipelines need no canvas. The wood comes first, so
// its pipeline is all that the first frame waits for.
async function prepare() {
  const gpu = await openGpu();
  if (!gpu) return null;
  const { device, format } = gpu;
  const loaded = device.load(program);
  const leaves = device.load(foliageProgram);
  // What a petal hides is not drawn, and the rest of the picture lies in the order it is drawn.
  const behind = { format: 'depth24plus', compare: 'less-equal', write: false } as const;
  const flat = { ...behind, compare: 'always' } as const;
  const over = { srcFactor: 'one' as const, dstFactor: 'one-minus-src-alpha' as const };
  const foliage = leaves.render({
    vertex: 'partVs',
    fragment: 'partFs',
    primitive: { topology: 'triangle-strip' },
    targets: [{ format, blend: { color: over, alpha: over } }],
    depth: flat,
  });
  const rest = foliage.then(() =>
    Promise.all([
      // It darkens what has been painted, and leaves the empty ground as it is.
      loaded.render({
        vertex: 'shadeVs',
        fragment: 'shadeFs',
        primitive: { topology: 'triangle-strip' },
        targets: [
          {
            format,
            blend: {
              color: { srcFactor: 'dst-alpha', dstFactor: 'one-minus-src-alpha' },
              alpha: { srcFactor: 'zero', dstFactor: 'one' },
            },
          },
        ],
        depth: flat,
      }),
      loaded.render({
        vertex: 'sepalVs',
        fragment: 'sepalFs',
        targets: [{ format, blend: { color: over, alpha: over } }],
        depth: flat,
      }),
      loaded.render({
        vertex: 'petalVs',
        primitive: { topology: 'triangle-strip' },
        fragment: 'petalFs',
        targets: [{ format, blend: { color: over, alpha: over } }],
        depth: behind,
      }),
      loaded.render({
        vertex: 'petalVs',
        primitive: { topology: 'triangle-strip' },
        fragment: 'depthFs',
        targets: [{ format, writeMask: 0 }],
        depth: {
          format: 'depth24plus',
          compare: 'less',
          write: true,
          bias: { constant: 64, slopeScale: 2 },
        },
      }),
      loaded.render({
        vertex: 'grainVs',
        fragment: 'grainFs',
        primitive: { topology: 'triangle-strip' },
        targets: [{ format, blend: { color: over, alpha: over } }],
        depth: behind,
      }),
      leaves.render({
        vertex: 'shadeVs',
        fragment: 'shadeFs',
        primitive: { topology: 'triangle-strip' },
        targets: [
          {
            format,
            blend: {
              color: { srcFactor: 'dst-alpha', dstFactor: 'one-minus-src-alpha' },
              alpha: { srcFactor: 'zero', dstFactor: 'one' },
            },
          },
        ],
        depth: flat,
      }),
    ]),
  );

  rest.catch(() => {});
  return { ...gpu, foliage: await foliage, rest };
}
const prepared = prepare();
prepared.catch(() => {});

export async function runMugunghwa(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  zoom: HTMLButtonElement,
) {
  const ready = await prepared;
  if (!ready) return false;
  const { raw, device, format, foliage } = ready;
  const context = canvas.getContext('webgpu')!;
  context.configure({ device: raw, format, alphaMode: 'premultiplied' });
  let rest: Awaited<typeof ready.rest> | undefined;
  void ready.rest.then((pipelines) => (rest = pipelines));

  const beds = [false, true].map((tall) => {
    const { flowers, parts, layers, wood } = layOut(tall);
    const store = (size: number) =>
      raw.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    const load = (data: Uint32Array<ArrayBuffer> | Float32Array<ArrayBuffer>) => {
      const buffer = store(data.byteLength);
      raw.queue.writeBuffer(buffer, 0, data);
      return { buffer, count: data.length };
    };
    return {
      flowers,
      seats: store(flowers.length * 48),
      parts: load(parts).buffer,
      wood: load(wood),
      layers: layers.map(load),
    };
  });

  const deep = (size: [number, number]) => device.texture({ size, format: 'depth24plus' });
  // How far back the nearest petal lies.
  let front = deep([1, 1]);
  let size: [number, number] = [0, 0];
  let clock = 0;
  const times = clocks(PACE);
  // How many kinds of parts have been drawn once, the shade of the leaves first. A device readies a pipeline at its first draw.
  let warm = 0;
  let since = 0;
  let drawn = 0;
  let last = 0;
  let unit = 1;
  // A drag turns the flowers, and they spring back.
  const spin = { yaw: 0, tip: 0, vy: 0, vt: 0, toYaw: 0, toTip: 0 };
  const closer = lookCloser(stage, zoom, {
    drag(x, y) {
      spin.toYaw = Math.tanh(x / 240);
      spin.toTip = 0.8 * Math.tanh(y / 240);
    },
    drop() {
      Object.assign(spin, { toYaw: 0, toTip: 0 });
    },
    wake,
    unit: () => unit,
    most: 3,
  });
  let running = false;
  let asked = false;
  let visible = true;
  // As sharp as the screen up to twice its CSS pixels. A device that cannot keep up gets fewer.
  let sharp = 2;
  let frames = 0;
  let spent = 0;
  const ahead = oneAhead();
  const frame = async (now: number) => {
    // The other theme's picture hides this one, and nothing can be drawn without a size.
    if (!canvas.clientWidth) {
      asked = false;
      last = 0;
      return;
    }
    const took = now - last;
    // Its size changes only when the flowers are open: a new one stops the picture for a moment.
    if (since < DONE) frames = spent = 0;
    else if (last && took < 200) {
      spent += took;
      if (++frames === 15) {
        if (spent / frames > 26 && sharp > 1) sharp -= 0.5;
        frames = spent = 0;
      }
    }
    asked = false;
    running = true;
    // More pixels than the screen has make its edges smooth. A large window gets fewer of them.
    const scale = Math.min(
      Math.max(devicePixelRatio, 1.5),
      sharp,
      Math.max(1, Math.sqrt(4e6 / Math.max(canvas.clientWidth * canvas.clientHeight, 1))),
    );
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    if (w !== size[0] || h !== size[1]) {
      size = [w, h];
      Object.assign(canvas, { width: w, height: h });
      front.destroy();
      front = deep(size);
    }
    // The device still compiles while the first frame is out, and that wait is no part of the growth.
    const elapsed = drawn++ > 1 && last ? Math.min((now - last) / 1000, 1 / 10) : 1 / 60;
    last = now;
    clock += elapsed;
    for (let i = 0; i < 8; i++) {
      const dt = elapsed / 8;
      spin.vy += ((spin.toYaw - spin.yaw) * 70 - spin.vy * 8) * dt;
      spin.vt += ((spin.toTip - spin.tip) * 70 - spin.vt * 8) * dt;
      spin.yaw += spin.vy * dt;
      spin.tip += spin.vt * dt;
    }
    const aspect = w / h;
    // The whole bed fits: it is 3 wide and 2.16 high, or 0.94 and 2.2 on a tall screen.
    const { share, low, up } = standing(stage, canvas);
    const wide = aspect / share;
    const tall = wide < 0.9;
    const bed = beds[tall ? 1 : 0]!;
    const whole = Math.min(tall ? 1 / 1.1 : 1 / 1.08, wide / (tall ? 0.47 : 1.52));
    unit = 2 / (stage.clientHeight * whole);
    closer.step(elapsed, (s) => ({
      x: (wide / whole) * (1 - 1 / s),
      up: up(1 / whole, s),
      down: (1 / whole) * (1 - 1 / s),
    }));
    const { view } = closer;
    const enlarged = whole * share * view.size;
    const middle = [view.x, view.y + low / enlarged] as const;
    // Each frame draws one more kind of part, still too small to see, so that no frame readies all.
    if (rest) warm++;
    const time = times.step(elapsed, warm > 6);
    since = time.rest;
    const light = document.documentElement.dataset.ground === 'dark' ? 0 : 1;
    const seats = new Float32Array(bed.flowers.length * 12);
    // The wind and a drag bend the flowers as they bend the stems.
    const push = [spin.yaw * 0.2, -spin.tip * 0.12] as const;
    const swayed = (x: number, y: number) => {
      const high = Math.max(y + 1.1, 0);
      return [
        x + (Math.sin(clock * 0.8 + x * 1.4 + y) * 0.012 + push[0] * 0.5) * high,
        y + (0.5 * Math.sin(clock * 1.1 + x * 2.3) * 0.012 + push[1] * 0.5) * high,
      ];
    };
    bed.flowers.forEach(({ x, y, size: unitSize, axis, born, when, open, hue, seed: own }, i) => {
      const t = since - when;
      const turn = 0.13 * Math.sin(clock * 0.5 + i * 1.9);
      // A bud springs out of its twig, draws itself together, and bursts open a little too far.
      const wait = Math.max(0, 1 - Math.abs(t + 0.15) / 0.2);
      const bud = open < 0.5 ? 1 : 0.7 + 0.3 * spring(t * 0.9);
      const grown = unitSize * bud * spring((since - born) * 1.3) * (1 - 0.1 * wait);
      const bloomed = 0.08 + 0.92 * open * ease(t / BLOOM);
      // A bud is seen from the side, and turns to the reader as it opens.
      const aside = 1 - ease(bloomed / 0.6);
      const yaw = 0.3 + 0.15 * own + turn;
      const tilt = 0.2 * own - 0.05;
      seats.set(
        [
          ...swayed(x, y),
          Math.max(grown, 0.0001),
          axis - AXIS - 0.3 * aside,
          yaw + (-0.95 + 0.3 * turn - yaw) * aside + spin.yaw,
          tilt * (1 - aside) + spin.tip,
          bloomed,
          hue,
          0,
          ease((since - born) / 0.3),
          light,
          0,
        ],
        i * 12,
      );
    });
    raw.queue.writeBuffer(bed.seats, 0, seats);
    const world = { view: [aspect, 2.4 / h], look: [...middle, enlarged], time: clock };
    const scene = {
      half: [aspect / enlarged, 1 / enlarged],
      middle: [...middle],
      since,
      time: clock,
      push: [...push],
      light,
    };
    const f = device.frame();
    f.pass({ color: [context], depth: front }, (pass) => {
      const sheet = (
        strips: { buffer: GPUBuffer; count: number },
        pipeline: typeof foliage,
        at = since,
      ) =>
        pass.draw(
          pipeline,
          { scene: { ...scene, since: at }, parts: bed.parts, strips: strips.buffer },
          { count: 8, instances: strips.count },
        );
      sheet(bed.wood, foliage, time.wood);
      if (!rest) return;
      const [shades, sepals, petals, petalDepth, stamens, leafShade] = rest;
      for (const layer of bed.layers) {
        sheet(layer, leafShade);
        sheet(layer, foliage);
      }
      const flower = { world, seats: bed.seats };
      const many = bed.flowers.length;
      // Each petal has a front and a back.
      const petal = { count: 28 * 44, instances: 10 * many };
      const kinds = [
        () => pass.draw(shades, flower, { count: 4, instances: many }),
        () => pass.draw(petalDepth, flower, petal),
        () => pass.draw(petals, flower, petal),
        () => pass.draw(sepals, flower, { count: 14 * 8 * 6, instances: 5 * many }),
        () => pass.draw(stamens, flower, { count: 4, instances: GRAINS * many }),
      ];
      for (const kind of kinds.slice(0, warm - 1)) kind();
    });
    await ahead(f.submit());
    running = false;
    if (visible) wake();
  };
  // Many events ask for a frame, and only one may be on its way: each would start a loop.
  function wake() {
    if (running || asked || !visible) return;
    asked = true;
    requestAnimationFrame(frame);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry!.isIntersecting;
    last = 0;
    wake();
  }).observe(canvas);
  addEventListener('resize', wake);
  wake();
  return () => {
    times.again();
    since = 0;
    last = 0;
    closer.whole();
    wake();
  };
}
