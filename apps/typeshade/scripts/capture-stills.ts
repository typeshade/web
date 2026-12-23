// public/stills/<example>.webp: one rendered frame per example the page mounts, captured from
// the built page in a headless browser, then re-encoded to WebP (quality 82) with sharp. The
// page shows these under each canvas, so a browser with no GPU API, a crawler or a social
// preview still sees the shader.
//
// Run: bun run capture:stills  (builds with STILLS_REBASELINE=1 first, then runs this)
// STILLS_ONLY=<id>,<id> captures those stills alone and leaves every other file as it is, for
// an example added upstream whose neighbours have not moved.
//
// An entry with `playground` is captured from the Playground's Result tab, by one of these kinds:
//   host     a learning-path step or a host example that its own host.ts runs. host.ts runs in a
//            sandboxed frame; the frame is photographed. The
//            capture hides navigator.gpu in that frame, so the runtime picks WebGL2, and it fixes the
//            animation clock at its first frame, so the capture repeats.
//   host-values  a host.ts that draws nothing and returns numbers: the frame plots them with the
//            Playground's own buffer plot. The runtime keeps WebGPU, so the compute runs there.
//   compute  a module whose only entry is `@compute`: the site's runner dispatches it on WebGPU and
//            the Result canvas plots the buffers it wrote (2D). The backend is the dispatch's.
//   webgl2   a render module drawn with `backend=webgl2` and the Bindings panel's own data.
//   webgpu   a render module with no GLSL ES 3.00 form, drawn on WebGPU with the Bindings panel's own
//            data. A headless WebGPU canvas cannot present, so the capture hands the page's canvas an
//            offscreen texture in place of the swap chain and reads that texture back with
//            copyTextureToBuffer. The pixels are the ones the page's own pipeline drew.
// Every kind fixes the Result frame at 400 x 300 CSS pixels. The Playground loads Monaco from jsDelivr; PLAYGROUND_MONACO_VIA_NODE=1 fetches it with Node, for a
// network that only Node can reach.
import { existsSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { launchChromium } from './playwright.mjs';
import { STILLS, writeHashed } from './artifacts.mjs';
import { serveDist } from './serve-dist.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
if (!existsSync(path.join(dist, 'index.html'))) {
  throw new Error(`[stills] ${dist}/index.html is missing; run the build first.`);
}

const HOST_FRAME_WIDTH = 400;
const HOST_FRAME_HEIGHT = 300;
const HOST_SETTLE_MS = 2500;

const hostFrameSetup = ({
  width,
  height,
  hideGpu,
}: {
  width: number;
  height: number;
  hideGpu: boolean;
}) => {
  const style = () => {
    const sheet = document.createElement('style');
    sheet.textContent = `.gpu-frame{inline-size:${width}px!important;block-size:${height}px!important;aspect-ratio:auto!important}`;
    document.documentElement.append(sheet);
  };
  if (window !== window.top) {
    const seen: { contexts: { type: string; ok: boolean }[] } = { contexts: [] };
    (window as unknown as { __capture: typeof seen }).__capture = seen;
    const wrap = (prototype: { getContext: unknown }) => {
      const original = prototype.getContext as (...args: unknown[]) => unknown;
      prototype.getContext = function (this: unknown, type: string, ...rest: unknown[]) {
        const context = original.call(this, type, ...rest);
        seen.contexts.push({ type, ok: context !== null });
        return context;
      };
    };
    wrap(HTMLCanvasElement.prototype);
    if (typeof OffscreenCanvas !== 'undefined') wrap(OffscreenCanvas.prototype);
    let first = true;
    window.requestAnimationFrame = (callback) => {
      if (!first) return 0;
      first = false;
      return window.setTimeout(() => callback(0), 0);
    };
    if (hideGpu) Object.defineProperty(Navigator.prototype, 'gpu', { get: () => undefined });
    else {
      const adapter = (
        window as unknown as { GPUAdapter?: { prototype: { requestDevice: unknown } } }
      ).GPUAdapter;
      if (adapter) {
        const request = adapter.prototype.requestDevice as (...args: unknown[]) => Promise<unknown>;
        adapter.prototype.requestDevice = async function (this: unknown, ...rest: unknown[]) {
          const device = await request.call(this, ...rest);
          seen.contexts.push({ type: 'webgpu', ok: device !== null });
          return device;
        };
      }
    }
  } else {
    document.addEventListener('DOMContentLoaded', style);
  }
};

const offscreenWebGpuSetup = () => {
  type Held = {
    device: GPUDevice | null;
    format: GPUTextureFormat | null;
    texture: GPUTexture | null;
  };
  const held: Held = { device: null, format: null, texture: null };
  const original = HTMLCanvasElement.prototype.getContext as (
    this: HTMLCanvasElement,
    type: string,
    ...rest: unknown[]
  ) => unknown;
  HTMLCanvasElement.prototype.getContext = function (
    this: HTMLCanvasElement,
    type: string,
    ...rest: unknown[]
  ) {
    if (type !== 'webgpu') return original.call(this, type, ...rest);
    const canvas = this;
    return {
      canvas,
      configure(config: { device: GPUDevice; format: GPUTextureFormat }) {
        held.device = config.device;
        held.format = config.format;
      },
      unconfigure() {},
      getCurrentTexture() {
        const { width, height } = canvas;
        if (held.texture?.width !== width || held.texture?.height !== height) {
          held.texture?.destroy();
          held.texture = held.device!.createTexture({
            size: [width, height],
            format: held.format!,
            usage:
              GPUTextureUsage.RENDER_ATTACHMENT |
              GPUTextureUsage.COPY_SRC |
              GPUTextureUsage.TEXTURE_BINDING,
          });
        }
        return held.texture;
      },
    };
  } as typeof HTMLCanvasElement.prototype.getContext;
  (window as unknown as { __readOffscreen: () => Promise<string> }).__readOffscreen = async () => {
    const { device, texture, format } = held;
    if (!device || !texture) throw new Error('the page drew no WebGPU frame');
    const { width, height } = texture;
    const rowBytes = Math.ceil((width * 4) / 256) * 256;
    const buffer = device.createBuffer({
      size: rowBytes * height,
      usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ,
    });
    const encoder = device.createCommandEncoder();
    encoder.copyTextureToBuffer({ texture }, { buffer, bytesPerRow: rowBytes }, [width, height]);
    device.queue.submit([encoder.finish()]);
    await buffer.mapAsync(GPUMapMode.READ);
    const source = new Uint8Array(buffer.getMappedRange());
    const swap = format!.startsWith('bgra');
    const rgba = new Uint8ClampedArray(width * height * 4);
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const from = y * rowBytes + x * 4;
        const to = (y * width + x) * 4;
        rgba[to] = source[from + (swap ? 2 : 0)]!;
        rgba[to + 1] = source[from + 1]!;
        rgba[to + 2] = source[from + (swap ? 0 : 2)]!;
        rgba[to + 3] = source[from + 3]!;
      }
    buffer.destroy();
    const scratch = new OffscreenCanvas(width, height);
    scratch.getContext('2d')!.putImageData(new ImageData(rgba, width, height), 0, 0);
    const blob = await scratch.convertToBlob({ type: 'image/png' });
    const bytes = new Uint8Array(await blob.arrayBuffer());
    let binary = '';
    for (const byte of bytes) binary += String.fromCharCode(byte);
    return btoa(binary);
  };
};

const backendOf = (contexts: { type: string; ok: boolean }[]): string => {
  const made = new Set(contexts.filter((c) => c.ok).map((c) => c.type));
  if (made.has('webgpu')) return 'webgpu';
  if (made.has('webgl2')) return 'webgl2';
  if (made.has('2d')) return 'cpu';
  return 'none';
};

async function capturePlaygroundStill(
  context: import('playwright').BrowserContext,
  id: string,
  route: string,
  kind: string,
  expected: string | undefined,
): Promise<void> {
  const hostPage = await context.newPage();
  await hostPage.addInitScript(hostFrameSetup, {
    width: HOST_FRAME_WIDTH,
    height: HOST_FRAME_HEIGHT,
    hideGpu: kind === 'host',
  });
  if (kind === 'webgpu') await hostPage.addInitScript(offscreenWebGpuSetup);
  try {
    const forced = kind === 'webgl2' ? '&backend=webgl2' : '';
    await hostPage.goto(`${server.url}${route}#example=${id}${forced}`, { waitUntil: 'load' });
    if (kind === 'compute' || kind === 'webgl2' || kind === 'webgpu') {
      const wanted = expected ?? 'none';
      await hostPage.waitForFunction(
        (backend) =>
          document.querySelector('[data-gpu-frame]')?.getAttribute('data-settled') != null &&
          document.querySelector('[data-gpu-canvas]')?.getAttribute('data-backend') === backend,
        wanted,
        { timeout: 180_000 },
      );
      await hostPage.waitForTimeout(HOST_SETTLE_MS);
      const backend = await hostPage.locator('[data-gpu-canvas]').getAttribute('data-backend');
      if (kind === 'webgpu') {
        const encoded = await hostPage.evaluate(() =>
          (window as unknown as { __readOffscreen: () => Promise<string> }).__readOffscreen(),
        );
        await writeStill(id, Buffer.from(encoded, 'base64'), backend ?? 'none');
        return;
      }
      const png = (await hostPage
        .locator('[data-gpu-frame]')
        .screenshot({ type: 'png' })) as Buffer;
      await writeStill(id, png, backend ?? 'none');
      return;
    }
    const frame = await hostPage
      .waitForSelector('iframe[data-host-frame]', { timeout: 180_000 })
      .then((handle) => handle.contentFrame());
    if (!frame) throw new Error(`[stills] '${id}' has no host frame`);
    await frame.waitForFunction(
      (wanted) =>
        (
          window as unknown as { __capture?: { contexts: { type: string; ok: boolean }[] } }
        ).__capture?.contexts.some((c) => c.ok && (wanted === '' || c.type === wanted)),
      kind === 'host-values' ? '2d' : '',
      // Not 'raf': the frame holds requestAnimationFrame at its first call.
      { timeout: 180_000, polling: 100 },
    );
    await hostPage.waitForTimeout(HOST_SETTLE_MS);
    const errors = await hostPage.$$eval('[data-console-block="host"] li.error', (nodes) =>
      nodes.map((node) => node.textContent ?? ''),
    );
    if (errors.length > 0)
      throw new Error(`[stills] '${id}' host.ts reported ${errors.join(' | ')}`);
    const contexts = await frame.evaluate(
      () =>
        (window as unknown as { __capture: { contexts: { type: string; ok: boolean }[] } })
          .__capture.contexts,
    );
    const backend = backendOf(contexts);
    if (backend === 'none') throw new Error(`[stills] '${id}' did not draw on any backend`);
    if (expected && backend !== expected)
      throw new Error(`[stills] '${id}' was drawn on ${backend}; its entry says ${expected}`);
    const png = (await hostPage
      .locator('iframe[data-host-frame]')
      .screenshot({ type: 'png' })) as Buffer;
    await writeStill(id, png, backend);
  } finally {
    await hostPage.close();
  }
}

async function writeStill(id: string, png: Buffer, backend: string): Promise<void> {
  const width = png.readUInt32BE(16);
  const height = png.readUInt32BE(20);
  const webp = await sharp(png).webp({ quality: 82 }).toBuffer();
  const digest = writeHashed(root, `stills/${id}.webp`, webp);
  console.log(
    `public/stills/${id}.webp  ${width} x ${height}  ${webp.length} B  ${backend}  sha256 ${digest.slice(0, 16)}`,
  );
}

const server = await serveDist(dist, Number(process.env.STILLS_PORT ?? 4472));
const browser = await launchChromium();
try {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 2,
    // One frame at a fixed clock, so the capture is repeatable.
    reducedMotion: 'reduce',
  });
  if (process.env.PLAYGROUND_MONACO_VIA_NODE === '1') {
    await context.route('https://cdn.jsdelivr.net/**', async (route) => {
      try {
        const response = await fetch(route.request().url());
        return route.fulfill({
          status: response.status,
          headers: { 'content-type': response.headers.get('content-type') ?? 'text/javascript' },
          body: Buffer.from(await response.arrayBuffer()),
        });
      } catch {
        return route.abort();
      }
    });
  }
  const page = await context.newPage();
  let current = '';
  const only = (process.env.STILLS_ONLY ?? '').split(',').filter(Boolean);
  const wanted = only.length > 0 ? STILLS.filter((s) => only.includes(s.id)) : STILLS;
  if (only.length > 0 && wanted.length !== only.length)
    throw new Error(`[stills] STILLS_ONLY names a still STILLS does not have: ${only.join(', ')}`);
  for (const {
    id,
    example,
    live,
    playground,
    page: route,
    forceWebGl2,
    backend: expected,
  } of wanted) {
    if (playground) {
      await capturePlaygroundStill(context, id, route, playground, expected);
      current = '';
      continue;
    }
    if (route !== current) {
      await page.goto(`${server.url}${route}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForFunction(
        () =>
          [...document.querySelectorAll('canvas')].every(
            (c) => (c as { __shader?: unknown }).__shader != null,
          ),
        undefined,
        { timeout: 30_000 },
      );
      // Hide the previous stills so the screenshot is the canvas alone.
      await page.addStyleTag({
        content: '.figure-frame > img, .figure-split, .live-axes { visibility: hidden }',
      });
      current = route;
    }
    const forced = forceWebGl2 ? '[data-force-webgl2]' : ':not([data-force-webgl2])';
    // A live example is one canvas inside its own figure; a registry example is a mount that
    // may appear twice on a page, once per backend.
    const frame = live
      ? page.locator(`[data-live-shader][data-live-id="${id}"] .figure-frame`).first()
      : page.locator(`[data-shader-canvas][data-example="${example}"]${forced}`).first();
    const backend = await frame.locator('canvas').getAttribute('data-backend');
    if (backend === 'none') throw new Error(`[stills] '${id}' did not draw on any backend`);
    if (expected && backend !== expected) {
      throw new Error(`[stills] '${id}' was drawn on ${backend}; its caption says ${expected}`);
    }
    const png = (await frame.screenshot({ type: 'png' })) as Buffer;
    const width = png.readUInt32BE(16);
    const height = png.readUInt32BE(20);
    const webp = await sharp(png).webp({ quality: 82 }).toBuffer();
    const digest = writeHashed(root, `stills/${id}.webp`, webp);
    console.log(
      `public/stills/${id}.webp  ${width} x ${height}  ${webp.length} B  ${backend}  sha256 ${digest.slice(0, 16)}`,
    );
  }
} finally {
  await browser.close();
  server.close();
}

rmSync(path.join(dist, 'og'), { recursive: true, force: true });
