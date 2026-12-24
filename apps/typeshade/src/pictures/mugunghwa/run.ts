// The host of flower.shade.ts: it opens the flowers, moves the particles, then draws trails and bloom.
import { createDevice } from 'typeshade/runtime';
import blurProgram from './blur.shade.ts';
import downProgram from './down.shade.ts';
import fadeProgram from './fade.shade.ts';
import program from './flower.shade.ts';
import foliageProgram from './foliage.shade.ts';
import { layOut, type Strips } from './garden.ts';
import showProgram from './show.shade.ts';
import { lookCloser } from '../view.ts';

/** Simulated time for each second on the wall, whatever the screen's refresh rate. */
const PACE = 0.46;
const POINTER_PULL = 14;
/** How long a flower takes to open, in seconds. */
const BLOOM = 2.1;
/** Points of the stamens of a flower. */
const GRAINS = 2000;
/** Where the column of an unturned flower points to on the screen. */
const AXIS = 2.2;

/** The size of a unit for which the flower was chosen. */
const CHOSEN = 0.31;

const ease = (t: number) => {
  const x = Math.max(0, Math.min(1, t));
  return x < 0.5 ? 2 * x * x : 1 - 2 * (1 - x) ** 2;
};
/** From 0 to 1, a little past it, and back. */
const spring = (t: number) => (t <= 0 ? 0 : 1 - Math.exp(-3.4 * t) * Math.cos(6 * t));

export async function runMugunghwa(
  canvas: HTMLCanvasElement,
  stage: HTMLElement,
  zoom: HTMLButtonElement,
) {
  const gpu = navigator.gpu;
  const adapter = await gpu?.requestAdapter();
  if (!adapter) return false;
  const raw = await adapter.requestDevice();
  const device = await createDevice({ device: raw });
  const context = canvas.getContext('webgpu')!;
  const format = gpu.getPreferredCanvasFormat();
  context.configure({ device: raw, format, alphaMode: 'premultiplied' });

  const loaded = device.load(program);
  const leaves = device.load(foliageProgram);
  const blendTo = (color: object) => [{ format: 'rgba16float', blend: { color, alpha: color } }];
  const small = { targets: [{ format: 'rgba16float' as const }] };
  // What a petal hides is not drawn, and the rest of the picture lies in the order it is drawn.
  const behind = { format: 'depth24plus', compare: 'less-equal', write: false } as const;
  const flat = { ...behind, compare: 'always' } as const;
  const over = { srcFactor: 'one' as const, dstFactor: 'one-minus-src-alpha' as const };
  const [
    seed,
    step,
    draw,
    shades,
    sepals,
    petals,
    petalDepth,
    stamens,
    foliage,
    leafShade,
    cloud,
    mask,
    wipe,
    down,
    blur,
    show,
  ] = await Promise.all([
    loaded.compute('seed'),
    loaded.compute('step'),
    loaded.render({
      vertex: 'particleVs',
      fragment: 'particleFs',
      primitive: { topology: 'triangle-strip' },
      targets: blendTo({ srcFactor: 'one', dstFactor: 'one' }),
      depth: behind,
    }),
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
      fragment: 'petalFs',
      targets: [{ format, blend: { color: over, alpha: over } }],
      depth: behind,
    }),
    loaded.render({
      vertex: 'petalVs',
      fragment: 'depthFs',
      targets: [{ format: 'rgba16float', writeMask: 0 }],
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
      vertex: 'partVs',
      fragment: 'partFs',
      primitive: { topology: 'triangle-strip' },
      targets: [{ format, blend: { color: over, alpha: over } }],
      depth: flat,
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
    leaves.render({
      vertex: 'partVs',
      fragment: 'trailFs',
      primitive: { topology: 'triangle-strip' },
      targets: blendTo({ srcFactor: 'one', dstFactor: 'one' }),
      depth: behind,
    }),
    leaves.render({
      vertex: 'partVs',
      fragment: 'maskFs',
      primitive: { topology: 'triangle-strip' },
      targets: blendTo({ srcFactor: 'one', dstFactor: 'one' }),
      depth: { format: 'depth24plus', compare: 'always', write: true },
    }),
    device.load(fadeProgram).render({
      targets: blendTo({ srcFactor: 'zero', dstFactor: 'one-minus-src-alpha' }),
      depth: flat,
    }),
    device.load(downProgram).render(small),
    device.load(blurProgram).render(small),
    device
      .load(showProgram)
      .render({ targets: [{ format, blend: { color: over, alpha: over } }], depth: flat }),
  ]);

  const beds = [false, true].map((tall) => {
    const { flowers, parts, layers, wood, leaves: green } = layOut(tall);
    // A larger flower has more particles.
    const each = flowers.map(({ size }) =>
      Math.round(24_000 * Math.min(1, (size / 0.235) ** 1.1) * 1.5),
    );
    const owners = new Uint32Array(each.reduce((a, b) => a + b));
    let at = 0;
    each.forEach((n, i) => {
      for (let j = 0; j < n; j++) owners[at++] = i * 65536 + j;
    });
    const store = (size: number) =>
      raw.createBuffer({ size, usage: GPUBufferUsage.STORAGE | GPUBufferUsage.COPY_DST });
    const load = (data: Uint32Array<ArrayBuffer>) => {
      const buffer = store(data.byteLength);
      raw.queue.writeBuffer(buffer, 0, data);
      return { buffer, count: data.length };
    };
    const given = ({ sheets, points }: Strips) => ({ sheets: load(sheets), points: load(points) });
    const bed = {
      flowers,
      each,
      count: owners.length,
      owners: store(owners.byteLength),
      particles: store(owners.length * 32),
      seats: store(flowers.length * 48),
      parts: store(parts.byteLength),
      wood: given(wood),
      green: given(green),
      layers: layers.map(load),
    };
    raw.queue.writeBuffer(bed.parts, 0, parts);
    raw.queue.writeBuffer(bed.owners, 0, owners);
    return bed;
  });

  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const texture = (size: [number, number]) => device.texture({ size, format: 'rgba16float' });
  let trail = texture([1, 1]);
  let half = texture([1, 1]);
  let bloom = texture([1, 1]);
  // The same for the stems and leaves, which lie behind the petals.
  let trail2 = texture([1, 1]);
  let half2 = texture([1, 1]);
  let bloom2 = texture([1, 1]);
  // The wood lies behind the leaves, and does not glow.
  let trail3 = texture([1, 1]);
  const dark = texture([1, 1]);
  const deep = (size: [number, number]) => device.texture({ size, format: 'depth24plus' });
  let depth = deep([1, 1]);
  // How far back the nearest petal lies.
  let front = deep([1, 1]);
  let size: [number, number] = [0, 0];
  let clock = 0;
  let began = 0;
  let last = 0;
  let seeded: object | undefined;
  let unit = 1;
  const pointer = { x: 0, y: 0, on: false };
  // A drag turns the flowers, and they spring back.
  const spin = { yaw: 0, tip: 0, vy: 0, vt: 0, toYaw: 0, toTip: 0 };
  const seen = { yaw: 0, tip: 0, x: 0, y: 0, size: 1 };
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
  stage.addEventListener('pointermove', (e) => {
    // Only a mouse that hovers pulls.
    pointer.on = e.pointerType === 'mouse' && !e.buttons;
    const box = canvas.getBoundingClientRect();
    pointer.x = (((e.clientX - box.left) / box.width) * 2 - 1) * (box.width / box.height);
    pointer.y = 1 - ((e.clientY - box.top) / box.height) * 2;
    wake();
  });
  stage.addEventListener('pointerleave', () => {
    pointer.on = false;
  });

  let running = false;
  let asked = false;
  let visible = true;
  // As sharp as the screen up to twice its CSS pixels. A device that cannot keep up gets fewer.
  let sharp = 2;
  let frames = 0;
  let spent = 0;
  const frame = async (now: number) => {
    // The other theme's picture hides this one, and nothing can be drawn without a size.
    if (!canvas.clientWidth) {
      asked = false;
      last = 0;
      return;
    }
    const took = now - last;
    if (last && took < 200) {
      spent += took;
      if (++frames === 45) {
        if (spent / frames > 26 && sharp > 1) sharp -= 0.5;
        frames = spent = 0;
      }
    }
    asked = false;
    running = true;
    // A large window has enough pixels without the finest scale.
    const scale = Math.min(
      devicePixelRatio,
      sharp,
      Math.max(1, Math.sqrt(2.6e6 / Math.max(canvas.clientWidth * canvas.clientHeight, 1))),
    );
    const w = Math.max(1, Math.round(canvas.clientWidth * scale));
    const h = Math.max(1, Math.round(canvas.clientHeight * scale));
    const resized = w !== size[0] || h !== size[1];
    if (resized) {
      size = [w, h];
      Object.assign(canvas, { width: w, height: h });
      for (const old of [trail, half, bloom, trail2, half2, bloom2, trail3, depth, front])
        old.destroy();
      trail = texture(size);
      half = texture([Math.ceil(w / 4), Math.ceil(h / 4)]);
      bloom = texture([Math.ceil(w / 4), Math.ceil(h / 4)]);
      trail2 = texture(size);
      trail3 = texture(size);
      depth = deep(size);
      front = deep(size);
      half2 = texture([Math.ceil(w / 4), Math.ceil(h / 4)]);
      bloom2 = texture([Math.ceil(w / 4), Math.ceil(h / 4)]);
    }
    const elapsed = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    clock += elapsed;
    for (let i = 0; i < 4; i++) {
      const dt = elapsed / 4;
      spin.vy += ((spin.toYaw - spin.yaw) * 70 - spin.vy * 8) * dt;
      spin.vt += ((spin.toTip - spin.tip) * 70 - spin.vt * 8) * dt;
      spin.yaw += spin.vy * dt;
      spin.tip += spin.vt * dt;
    }
    const aspect = w / h;
    const bed = beds[aspect < 0.9 ? 1 : 0]!;
    // The whole bed fits: it is 3 wide and 2.16 high, or 0.94 and 2.2 on a tall screen.
    const tall = aspect < 0.9;
    const whole = Math.min(tall ? 1 / 1.1 : 1 / 1.08, aspect / (tall ? 0.47 : 1.52));
    unit = 2 / (canvas.clientHeight * whole);
    const moving = closer.step(
      elapsed,
      (s) => ({ x: (aspect / whole) * (1 - 1 / s), y: (1 / whole) * (1 - 1 / s) }),
      still.matches,
    );
    const { view } = closer;
    const enlarged = whole * view.size;
    const since = still.matches ? 99 : clock - began;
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
      const turn = still.matches ? 0 : 0.13 * Math.sin(clock * 0.5 + i * 1.9);
      // A bud springs out of its twig, draws itself together, and bursts open a little too far.
      const wait = Math.max(0, 1 - Math.abs(t + 0.15) / 0.2);
      const bud = open < 0.5 ? 1 : 0.7 + 0.3 * spring(t * 0.9);
      const grown = unitSize * bud * spring((since - born) * 1.3) * (1 - 0.1 * wait);
      const pixels = (grown * enlarged * h) / 2.4;
      const gain = Math.min(Math.max(pixels * 0.0089, 1), 1.8) ** 2;
      // A small flower has its light in less room.
      const crowd = (24_000 / bed.each[i]!) * Math.min(1, (unitSize * enlarged) / CHOSEN) ** 1.6;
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
          gain * crowd,
          ease((since - born) / 0.3),
          light,
          0,
        ],
        i * 12,
      );
    });
    raw.queue.writeBuffer(bed.seats, 0, seats);
    const world = (dt: number) => ({
      pointer: [
        pointer.x / enlarged + view.x,
        pointer.y / enlarged + view.y,
        pointer.on ? POINTER_PULL : 0,
        0,
      ],
      view: [aspect, 2.4 / h],
      look: [view.x, view.y, enlarged],
      dt,
      time: clock,
      real: elapsed,
    });
    const groups = [Math.ceil(bed.count / 64)];
    const f = device.frame();
    const at = { seats: bed.seats, owners: bed.owners };
    const fresh = seeded !== bed || resized;
    if (seeded !== bed) {
      f.dispatch(seed, { world: world(0.01), ...at, particles: bed.particles }, groups);
      for (let i = 0; i < 60; i++)
        f.dispatch(step, { world: world(0.01), ...at, particles: bed.particles }, groups);
      seeded = bed;
    }
    const dt = elapsed * PACE;
    // What moves over the screen leaves its trails behind, so they are shorter then.
    const rate =
      (1.1 * (Math.abs(spin.yaw - seen.yaw) + Math.abs(spin.tip - seen.tip)) +
        6 * (Math.abs(view.x - seen.x) + Math.abs(view.y - seen.y)) +
        3 * Math.abs(view.size - seen.size)) /
      elapsed;
    Object.assign(seen, { yaw: spin.yaw, tip: spin.tip, x: view.x, y: view.y, size: view.size });
    const keep = 0.6 + 0.276 / (1 + rate);
    f.dispatch(step, { world: world(dt), ...at, particles: bed.particles }, groups);
    f.pass({ color: [{ target: trail, load: fresh ? 'clear' : 'load' }], depth: front }, (pass) => {
      pass.draw(
        petalDepth,
        { world: world(dt), seats: bed.seats },
        { count: 28 * 20 * 6, instances: 5 * bed.flowers.length },
      );
      pass.draw(wipe, { loss: { amount: 1 - keep ** (elapsed * 30) } }, { count: 3 });
      pass.draw(
        draw,
        { world: world(dt), ...at, points: bed.particles },
        { count: 4, instances: bed.count },
      );
    });
    const scene = {
      half: [aspect / enlarged, 1 / enlarged],
      middle: [view.x, view.y],
      since,
      time: clock,
      push: [...push],
      light,
      pointer: [pointer.x / enlarged + view.x, pointer.y / enlarged + view.y, pointer.on ? 1 : 0],
      pixel: (1 / (enlarged * h)) * view.size ** 0.25,
      gain: Math.max(1, h / 900) * view.size ** 0.8,
      real: elapsed,
    };
    for (const [target, { points, sheets }] of [
      [trail3, bed.wood],
      [trail2, bed.green],
    ] as const)
      f.pass({ color: [{ target, load: fresh ? 'clear' : 'load' }], depth }, (pass) => {
        if (target === trail2)
          pass.draw(
            mask,
            { scene, parts: bed.parts, strips: sheets.buffer },
            { count: 8, instances: sheets.count },
          );
        pass.draw(wipe, { loss: { amount: 1 - keep ** (elapsed * 30) } }, { count: 3 });
        pass.draw(
          cloud,
          { scene, parts: bed.parts, strips: points.buffer },
          { count: 8, instances: points.count },
        );
      });
    f.pass({ color: [half2] }, (pass) => pass.draw(down, { source: trail2 }, { count: 3 }));
    f.pass({ color: [bloom2] }, (pass) => pass.draw(blur, { source: half2 }, { count: 3 }));
    f.pass({ color: [half] }, (pass) => pass.draw(down, { source: trail }, { count: 3 }));
    f.pass({ color: [bloom] }, (pass) => pass.draw(blur, { source: half }, { count: 3 }));
    f.pass({ color: [context], depth: { target: front, readOnly: true } }, (pass) => {
      const sheet = (strips: { buffer: GPUBuffer; count: number }, pipeline: typeof foliage) =>
        pass.draw(
          pipeline,
          { scene, parts: bed.parts, strips: strips.buffer },
          { count: 8, instances: strips.count },
        );
      sheet(bed.wood.sheets, foliage);
      pass.draw(show, { trail: trail3, bloom: dark, look: { light, green: 1 } }, { count: 3 });
      for (const layer of bed.layers) {
        sheet(layer, leafShade);
        sheet(layer, foliage);
      }
      pass.draw(show, { trail: trail2, bloom: bloom2, look: { light, green: 1 } }, { count: 3 });
      pass.draw(
        shades,
        { world: world(dt), seats: bed.seats },
        { count: 4, instances: bed.flowers.length },
      );
      pass.draw(
        petals,
        { world: world(dt), seats: bed.seats },
        { count: 28 * 20 * 6, instances: 5 * bed.flowers.length },
      );
      pass.draw(show, { trail, bloom, look: { light, green: 0 } }, { count: 3 });
      pass.draw(
        sepals,
        { world: world(dt), seats: bed.seats },
        { count: 14 * 8 * 6, instances: 5 * bed.flowers.length },
      );
      pass.draw(
        stamens,
        { world: world(dt), seats: bed.seats },
        { count: 4, instances: GRAINS * bed.flowers.length },
      );
    });
    await f.submit();
    running = false;
    if (visible && (!still.matches || moving || clock < 2 || pointer.on)) wake();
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
    began = clock;
    closer.whole();
    wake();
  };
}
