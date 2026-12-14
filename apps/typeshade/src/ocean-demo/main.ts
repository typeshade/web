// The ocean tech demo page (src/components/pages/OceanDemoPage.astro). It starts a WebGPU device
// with the runtime's WebGPU tier, loads the baked sea floor, warms up the simulation and then
// draws the renderer of ./renderer/ every animation frame. The page's words arrive as JSON in the
// `data-messages` attribute of #ocean-demo; this file writes none of its own.
//
// Provenance of ./renderer/ is in ./README.md.
import { createDevice, createSim, DEFAULTS } from './renderer/sim.ts';
import { createScene, frameSubmissions, waterBands } from './renderer/scene.ts';
import { TERRAIN, TERRAIN_N } from './renderer/settings.ts';
import {
  clampCamera,
  dragAnchor,
  groundAt,
  keySpeed,
  LIMITS,
  moveOnGround,
  zoomToward,
  type Camera,
} from './camera.ts';
import terrainUrl from './assets/terrain.bin?url';

interface Messages {
  noGpu: string;
  noAdapter: string;
  noAdapterName: string;
  noDevice: string;
  lost: string;
  starting: string;
  terrain: string;
  warming: string;
  compiling: string;
  readout: string;
  error: string;
  pause: string;
  play: string;
}

interface Preset {
  wind: number;
  sunElevation: number;
  sunAzimuth: number;
  cam: Camera;
  shore: boolean;
}

const nearShore: Camera = {
  tx: -484.54,
  tz: 404.84,
  azimuth: 0.9727,
  elevation: 0.02,
  radius: 20,
  height: 3,
  fov: 0.9,
};
const openSea: Camera = {
  tx: -900,
  tz: -900,
  azimuth: 4.114,
  elevation: 0.05,
  radius: 20,
  height: 3,
  fov: 0.9,
};
const PRESETS: Record<string, Preset> = {
  A: { wind: 12, sunElevation: 0.5, sunAzimuth: 2.9, cam: nearShore, shore: true },
  B: { wind: 12, sunElevation: 0.5, sunAzimuth: 2.9, cam: openSea, shore: false },
  C: { wind: 18, sunElevation: 1, sunAzimuth: 2.9, cam: openSea, shore: false },
  D: {
    wind: 8,
    sunElevation: 0.08,
    sunAzimuth: -2.169,
    cam: { ...openSea, elevation: 0, height: 2 },
    shore: false,
  },
};

/** Display exposure by sun elevation: 6 at the low sun of preset D, 14 from 0.5 rad up. */
function exposureFor(sunElevation: number) {
  const f = Math.min(Math.max((sunElevation - 0.08) / 0.42, 0), 1);
  return 6 + 8 * f * f * (3 - 2 * f);
}

/** Foam scale of a running sea: a line through the cached seas at wind 8, 12 and 18 m/s. */
function foamScaleFor(wind: number) {
  const [low, high] =
    wind < 12
      ? [
          [8, 0.75],
          [12, 0.84],
        ]
      : [
          [12, 0.84],
          [18, 1.47],
        ];
  const f = (Math.min(Math.max(wind, 8), 18) - low![0]!) / (high![0]! - low![0]!);
  return low![1]! + f * (high![1]! - low![1]!);
}

/** Marine haze for a meteorological range in km (Koschmieder: extinction 3.912 / range). */
const hazeFor = (km: number) => 3.912 / (km * 1000);
const VISIBILITY_KM = 50;

/** Temporal anti-aliasing blend, as on the measured frames. */
const root = document.getElementById('ocean-demo')!;
const $ = <T extends HTMLElement>(selector: string) => root.querySelector<T>(selector)!;
const messages = JSON.parse(root.dataset.messages ?? '{}') as Messages;
const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
const params = new URLSearchParams(location.search);
const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));
const stage = $('[data-stage]');
const status = $('[data-status]');

function showFallback(reason: string) {
  stage.classList.add('is-fallback');
  $('[data-fallback-reason]').textContent = reason;
  console.warn(reason);
}

function showFailure(message: string) {
  const notice = $('[data-notice]');
  notice.hidden = false;
  notice.textContent = message;
  stage.classList.add('is-failed');
}

/** A reason to show the still image instead of the live view. */
class Unsupported extends Error {}

async function run() {
  if (!('gpu' in navigator)) throw new Unsupported(messages.noGpu);
  if (!(await navigator.gpu.requestAdapter())) throw new Unsupported(messages.noAdapter);
  const canvas = $<HTMLCanvasElement>('[data-canvas]');
  const context = canvas.getContext('webgpu');
  if (!context) throw new Unsupported(messages.noAdapter);

  status.textContent = messages.starting;
  let device;
  try {
    device = await createDevice({ prefer: ['webgpu'] });
  } catch (e) {
    throw new Unsupported(fill(messages.noDevice, { reason: (e as Error).message }));
  }
  const native = device.native as GPUDevice;
  native.addEventListener('uncapturederror', (e) =>
    console.error(`WebGPU: ${(e as GPUUncapturedErrorEvent).error.message}`),
  );
  void native.lost.then((info) =>
    showFailure(fill(messages.lost, { reason: info.message || info.reason })),
  );
  const format = navigator.gpu.getPreferredCanvasFormat();
  const small = matchMedia('(pointer: coarse)').matches || innerWidth < 600;
  const W = Number(params.get('w') ?? (small ? 960 : 1280));
  const H = Number(params.get('h') ?? (small ? 540 : 720));
  canvas.width = W;
  canvas.height = H;
  context.configure({ device: native, format, alphaMode: 'opaque' });

  status.textContent = messages.terrain;
  const response = await fetch(terrainUrl);
  if (!response.ok) throw new Error(`terrain.bin: HTTP ${response.status}`);
  const terrainTexels = new Uint16Array(await response.arrayBuffer());
  const terrain = device.texture({
    size: [TERRAIN_N, TERRAIN_N],
    format: 'rgba16float',
    storage: true,
  });
  native.queue.writeTexture(
    { texture: terrain.texture as GPUTexture },
    terrainTexels,
    { bytesPerRow: TERRAIN_N * 8 },
    [TERRAIN_N, TERRAIN_N],
  );

  const sim = await createSim(device);
  const scene = await createScene(device, context, W, H, format, terrain);
  let settings = { ...DEFAULTS, wind: PRESETS.A!.wind };
  let cam: Camera = { ...PRESETS.A!.cam };
  const light = {
    sunElevation: 0.5,
    sunAzimuth: 2.9,
    exposure: exposureFor(0.5),
    chlorophyll: 0.2,
    haze: hazeFor(VISIBILITY_KM),
    foamScale: foamScaleFor(settings.wind),
  };
  let shore = true;
  let time = 0;
  let surfaceSince = 0;
  const textures = () => ({ disp: sim.disp, slope: sim.slope, foam: sim.foamTexture });
  const idle = () => native.queue.onSubmittedWorkDone();

  status.textContent = fill(messages.warming, { done: 0, total: 1 });
  await sim.bake(settings);
  const warmSteps = Number(params.get('warm') ?? 32);
  const step = 0.25;
  for (let i = 0; i < warmSteps; i++) {
    time += step;
    await sim.step(settings, time, step);
    await scene.surfStep(settings, time, step, { disp: sim.disp, slope: sim.slope });
    status.textContent = fill(messages.warming, { done: i + 1, total: warmSteps });
  }
  await scene.wetInit(settings);
  for (let i = warmSteps; i >= 1; i--) await scene.wetStep(settings, time - (i - 1) * step, step);

  // Draw each kind of submission once, so the pipelines compile before the first visible frame.
  status.textContent = messages.compiling;
  const drawParts = (parts: object) =>
    scene.frameParts(cam, light, settings, time, textures(), { post: 'taa', ...parts });
  const horizon = () => scene.horizonOf(cam, light, settings);
  const warmUp = [
    { sky: false, terrain: false, blit: false, water: false },
    { terrain: false, water: false, blit: false },
    { water: false, blit: false },
    { scenePass: false, water: false },
    { scenePass: false, waterCount: 6 * 320 },
    { scenePass: false, waterCount: 6 * 320 * 60 },
    ...waterBands(horizon()).map((band) => ({ scenePass: false, ...band })),
  ];
  for (const parts of warmUp) {
    await (await drawParts({ ...parts, postPass: false })).submit();
    await idle();
    await sleep(30);
  }
  await (await drawParts({ scenePass: false, screenPass: false })).submit();
  await idle();
  scene.resetHistory();

  const windOut = $('[data-wind-out]');
  const sunOut = $('[data-sun-out]');
  const windInput = $<HTMLInputElement>('[data-wind]');
  const sunInput = $<HTMLInputElement>('[data-sun]');
  const syncLabels = () => {
    windOut.textContent = `${settings.wind.toFixed(0)} m/s`;
    sunOut.textContent = `${((light.sunElevation * 180) / Math.PI).toFixed(0)}°`;
  };
  let bakeTimer = 0;
  const rebake = () => {
    clearTimeout(bakeTimer);
    bakeTimer = window.setTimeout(() => void sim.bake(settings), 150);
  };
  const applyPreset = (key: string) => {
    const p = PRESETS[key]!;
    settings = { ...settings, wind: p.wind };
    light.sunElevation = p.sunElevation;
    light.sunAzimuth = p.sunAzimuth;
    light.exposure = exposureFor(p.sunElevation);
    light.foamScale = foamScaleFor(p.wind);
    cam = { ...p.cam };
    settleZoom();
    held.clear();
    shore = p.shore;
    windInput.value = String(p.wind);
    sunInput.value = String(p.sunElevation);
    syncLabels();
    root
      .querySelectorAll<HTMLElement>('[data-preset]')
      .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.preset === key)));
    void sim.bake(settings);
    scene.resetHistory();
  };
  root
    .querySelectorAll<HTMLElement>('[data-preset]')
    .forEach((b) => b.addEventListener('click', () => applyPreset(b.dataset.preset!)));
  windInput.addEventListener('input', () => {
    settings = { ...settings, wind: Number(windInput.value) };
    light.foamScale = foamScaleFor(settings.wind);
    syncLabels();
    rebake();
  });
  sunInput.addEventListener('input', () => {
    light.sunElevation = Math.round(Number(sunInput.value) * 50) / 50;
    light.exposure = exposureFor(light.sunElevation);
    syncLabels();
  });

  let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pauseButton = $<HTMLButtonElement>('[data-pause]');
  const syncPause = () => {
    pauseButton.textContent = paused ? messages.play : messages.pause;
    pauseButton.setAttribute('aria-pressed', String(paused));
  };
  pauseButton.addEventListener('click', () => {
    paused = !paused;
    syncPause();
  });
  syncPause();

  // Map-style camera: the target point moves over the water, the view rotates around it.
  const limits = { ...LIMITS, halfExtent: (TERRAIN_N * TERRAIN.cell) / 2 };
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const aspect = () => canvas.width / canvas.height;
  const ndcOf = (x: number, y: number): [number, number] => {
    const r = canvas.getBoundingClientRect();
    return [((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2];
  };
  const ground = (x: number, y: number) => {
    const [nx, ny] = ndcOf(x, y);
    return groundAt(cam, nx, ny, aspect(), limits.maxPick);
  };
  const moved = () => {
    stage.classList.add('has-moved');
    scene.resetHistory();
  };

  // Wheel and pinch set a goal radius that the frame loop eases toward.
  let zoomGoal = cam.radius;
  let zoomCursor: [number, number] = [0, 0];
  let zoomAnchor: [number, number] | null = null;
  const settleZoom = () => {
    zoomGoal = cam.radius;
    zoomAnchor = null;
  };
  const zoomBy = (factor: number, clientX?: number, clientY?: number) => {
    zoomGoal = Math.min(limits.maxRadius, Math.max(limits.minRadius, zoomGoal * factor));
    if (clientX === undefined || clientY === undefined) {
      zoomAnchor = null;
      zoomCursor = [0, 0];
    } else {
      zoomCursor = ndcOf(clientX, clientY);
      zoomAnchor = groundAt(cam, zoomCursor[0], zoomCursor[1], aspect(), limits.maxPick);
    }
    if (reducedMotion.matches) {
      cam = zoomToward(cam, zoomGoal, zoomAnchor, zoomCursor[0], zoomCursor[1], aspect(), limits);
      settleZoom();
    }
    moved();
  };

  const pointers = new Map<number, { x: number; y: number }>();
  let mode: 'none' | 'pan' | 'rotate' | 'gesture' = 'none';
  let anchor: [number, number] | null = null;
  let gesture = { distance: 1, angle: 0 };
  const pair = () => {
    const [a, b] = [...pointers.values()] as [{ x: number; y: number }, { x: number; y: number }];
    return {
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
      distance: Math.hypot(b.x - a.x, b.y - a.y) || 1,
      angle: Math.atan2(b.y - a.y, b.x - a.x),
    };
  };
  const beginGesture = () => {
    const p = pair();
    gesture = { distance: p.distance, angle: p.angle };
    anchor = ground(p.x, p.y);
    mode = 'gesture';
  };
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  canvas.addEventListener('pointerdown', (e) => {
    if (pointers.size >= 2) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    canvas.setPointerCapture(e.pointerId);
    settleZoom();
    if (pointers.size === 2) beginGesture();
    else {
      const secondary = e.pointerType === 'mouse' && (e.button !== 0 || e.shiftKey || e.ctrlKey);
      mode = secondary ? 'rotate' : 'pan';
      anchor = ground(e.clientX, e.clientY);
    }
    stage.classList.add('has-moved');
  });
  const release = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size === 1 && mode === 'gesture') {
      const rest = [...pointers.values()][0]!;
      mode = 'pan';
      anchor = ground(rest.x, rest.y);
    } else if (pointers.size === 0) mode = 'none';
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointermove', (e) => {
    const before = pointers.get(e.pointerId);
    if (!before) return;
    const dx = e.clientX - before.x;
    const dy = e.clientY - before.y;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (mode === 'rotate') {
      cam = clampCamera(
        { ...cam, azimuth: cam.azimuth - dx * 0.006, elevation: cam.elevation + dy * 0.004 },
        limits,
      );
    } else if (mode === 'pan') {
      anchor ??= ground(e.clientX, e.clientY);
      if (anchor) {
        const [nx, ny] = ndcOf(e.clientX, e.clientY);
        cam = dragAnchor(cam, anchor, nx, ny, aspect(), limits);
      }
    } else if (mode === 'gesture' && pointers.size === 2) {
      const p = pair();
      let turn = p.angle - gesture.angle;
      if (turn > Math.PI) turn -= 2 * Math.PI;
      else if (turn < -Math.PI) turn += 2 * Math.PI;
      cam = clampCamera(
        {
          ...cam,
          azimuth: cam.azimuth + turn,
          radius: cam.radius * (gesture.distance / p.distance),
        },
        limits,
      );
      gesture = { distance: p.distance, angle: p.angle };
      if (anchor) {
        const [nx, ny] = ndcOf(p.x, p.y);
        cam = dragAnchor(cam, anchor, nx, ny, aspect(), limits);
      }
    } else return;
    settleZoom();
    moved();
  });
  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const lines = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      const delta = Math.max(-120, Math.min(120, e.deltaY * lines));
      zoomBy(Math.exp(delta * 0.0015), e.clientX, e.clientY);
    },
    { passive: false },
  );

  // Keys move while held. With reduced motion each key press is one fixed step instead.
  const held = new Set<string>();
  let fast = false;
  const KEYS = new Set([
    'KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'KeyQ', 'KeyE', 'KeyR', 'KeyF', 'PageUp', 'PageDown', 'KeyT', 'KeyG', 'Equal', 'Minus',
    'NumpadAdd', 'NumpadSubtract',
  ]); // prettier-ignore
  const down = (...codes: string[]) => codes.some((c) => held.has(c));
  const axis = (plus: string[], minus: string[]) => Number(down(...plus)) - Number(down(...minus));
  const applyKeys = (dt: number, fast: boolean) => {
    const boost = fast ? 3 : 1;
    const forward = axis(['KeyW', 'ArrowUp'], ['KeyS', 'ArrowDown']);
    const right = axis(['KeyD', 'ArrowRight'], ['KeyA', 'ArrowLeft']);
    const turn = axis(['KeyQ'], ['KeyE']);
    const lift = axis(['KeyR', 'PageUp'], ['KeyF', 'PageDown']);
    const tilt = axis(['KeyT'], ['KeyG']);
    const zoom = axis(['Minus', 'NumpadSubtract'], ['Equal', 'NumpadAdd']);
    if (!(forward || right || turn || lift || tilt || zoom)) return false;
    if (forward || right) {
      const reach = keySpeed(cam) * boost * dt;
      const length = Math.hypot(forward, right);
      cam = moveOnGround(cam, (forward / length) * reach, (right / length) * reach, limits);
    }
    cam = clampCamera(
      {
        ...cam,
        azimuth: cam.azimuth + turn * 1.1 * boost * dt,
        height: cam.height + lift * Math.max(2, cam.height) * 0.9 * boost * dt,
        elevation: cam.elevation + tilt * 0.6 * dt,
      },
      limits,
    );
    if (zoom) zoomBy(Math.exp(zoom * 1.2 * boost * dt));
    return true;
  };
  canvas.addEventListener('keydown', (e) => {
    fast = e.shiftKey;
    if (e.ctrlKey || e.metaKey || e.altKey || !KEYS.has(e.code)) return;
    e.preventDefault();
    if (reducedMotion.matches) {
      held.clear();
      held.add(e.code);
      applyKeys(0.15, e.shiftKey);
      held.clear();
      settleZoom();
      moved();
    } else held.add(e.code);
    stage.classList.add('has-moved');
  });
  canvas.addEventListener('keyup', (e) => {
    fast = e.shiftKey;
    held.delete(e.code);
  });
  canvas.addEventListener('blur', () => held.clear());

  /** Called once per frame: keys, then the zoom easing. Returns true when the view changed. */
  const moveCamera = (dt: number) => {
    let changed = !reducedMotion.matches && held.size > 0 && applyKeys(dt, fast);
    if (Math.abs(Math.log(zoomGoal / cam.radius)) > 1e-3) {
      const next = cam.radius * (zoomGoal / cam.radius) ** (1 - Math.exp(-dt * 12));
      cam = zoomToward(cam, next, zoomAnchor, zoomCursor[0], zoomCursor[1], aspect(), limits);
      changed = true;
    } else if (zoomAnchor) zoomAnchor = null;
    if (changed) scene.resetHistory();
    return changed;
  };

  applyPreset('A');
  stage.classList.add('is-ready');
  status.textContent = '';
  await sleep(0);

  let visible = true;
  new IntersectionObserver((entries) => {
    visible = entries.some((entry) => entry.isIntersecting);
  }).observe(stage);

  const info = (native as unknown as { adapterInfo?: GPUAdapterInfo }).adapterInfo;
  const adapterName = info
    ? [info.vendor, info.architecture, info.device || info.description].filter(Boolean).join(' ')
    : '';
  const frameTimes: number[] = [];
  const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? 0;
  let frames = 0;
  (window as unknown as { __ocean: unknown }).__ocean = {
    get frames() {
      return frames;
    },
    get times() {
      return frameTimes;
    },
    size: [W, H],
  };
  const readout = $('[data-readout]');
  let last = performance.now();
  let lastReadout = 0;
  let surfaceBusy = false;
  surfaceSince = time;

  for (;;) {
    const now = await nextFrame();
    if (document.hidden || !visible) {
      last = now;
      continue;
    }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    moveCamera(dt);
    if (!paused) {
      time += dt;
      await sim.step(settings, time, dt);
      light.foamScale = foamScaleFor(settings.wind);
      if (shore && !surfaceBusy && time - surfaceSince >= step) {
        surfaceBusy = true;
        surfaceSince = time;
        void scene
          .surfStep(settings, time, step, { disp: sim.disp, slope: sim.slope })
          .then(() => scene.wetStep(settings, time, step))
          .finally(() => (surfaceBusy = false));
      }
    }
    const started = performance.now();
    for (const submission of frameSubmissions(horizon()))
      await (await drawParts({ ...submission, index: frames })).submit();
    scene.endFrame(cam, light, settings);
    frames++;
    frameTimes.push(performance.now() - started);
    if (frameTimes.length > 90) frameTimes.shift();
    if (now - lastReadout > 500) {
      lastReadout = now;
      readout.textContent = fill(messages.readout, {
        ms: median(frameTimes).toFixed(1),
        w: W,
        h: H,
        gpu: adapterName || messages.noAdapterName,
      });
    }
  }
}

run().catch((e: unknown) => {
  if (e instanceof Unsupported) showFallback(e.message);
  else {
    console.error(e);
    showFailure(fill(messages.error, { reason: (e as Error).message }));
  }
});
