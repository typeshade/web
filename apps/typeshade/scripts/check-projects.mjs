// The projects the Playground's Download writes (src/lib/project-export.ts), checked the way a
// reader uses one. For every example in the picker of the built site:
//
//   1. the Playground opens it and its Result frame is photographed with the clock held at 3 s:
//      the site runner's canvas (`data-result="site"`), or host.ts's sandboxed frame
//      (`data-result="host"`, src/scripts/playground-host-frame.ts);
//   2. Download is clicked, and the zip, a folder named after the project, is unpacked;
//   3. `npm install` installs the project, which fetches the compiler package from the site
//      being served (package.json names it by URL, scripts/compiler-package.mjs), and
//      `npm run typecheck` and `npm run build`, the project's own scripts, must pass;
//   4. the built project is served and opened with its clock held at 3 s, and its frame is
//      compared with the Playground's. A project that lists values instead of drawing them
//      (its index.html has `<main>` where a drawn one has `<canvas>`) has to list at least one
//      entry and show no error.
//
// A project that installs, checks and builds but draws another picture than the Playground is
// the thing a reader would meet and the site would not, so the comparison fails the check. A
// Download the Playground refuses, with a sentence under the file tabs, is counted as refused
// and printed with that sentence; it is not a failure.
//
//   pnpm build && node scripts/check-projects.mjs [id ...]
//
// PROJECTS_WORK names the folder the projects are unpacked into (a fresh temporary one).
// Every project is installed on its own; npm's own cache is what they share.
// PLAYGROUND_MONACO_VIA_NODE=1 fetches the editor from its CDN with Node, as
// scripts/check-playground.mjs does, for a sandbox whose browser has no route out.

import { execFile } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  readlinkSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
/** The clock both sides are held at, the one every build-time still is captured at. */
const SECONDS = 3;
/** The largest mean difference per channel, out of 255, between the 8 by 8 blocks of two frames
 *  of one program: the Playground and the project draw with the same shader on the same device,
 *  so what remains is the canvas's size and filtering. A block's mean, not a pixel, is what is
 *  held to it: a path tracer's noise or a fractal's edge moves a pixel with the canvas's size
 *  and leaves the block, where a wrong colour or a missing shape moves the block. */
const MEAN_LIMIT = 6;
/** The side of the blocks two frames are compared by. */
const BLOCK = 8;
const CDN = 'cdn.jsdelivr.net';
const VIA_NODE = process.env.PLAYGROUND_MONACO_VIA_NODE === '1';
const [SHARD_K, SHARD_N] = (process.env.PROJECTS_SHARD ?? '1/1').split('/').map(Number);
if (!(SHARD_N >= 1 && SHARD_K >= 1 && SHARD_K <= SHARD_N)) {
  console.error(
    `[projects] PROJECTS_SHARD is k/n with 1 <= k <= n, not ${process.env.PROJECTS_SHARD}`,
  );
  process.exit(2);
}
const EDITOR_TIMEOUT = Number(process.env.PLAYGROUND_TIMEOUT ?? 60_000);
/** How long a project page that requests no animation frame is given to draw once: a host.ts
 *  whose `run` draws a single frame and returns. */
const RUN_DRAW_WAIT = 10_000;
/** How long both sides keep drawing at the held clock before a photograph, for a draw started
 *  before the clock was held to land. */
const SETTLE_AFTER_HOLD = 1_500;
/** How long each npm step may take, in ms. */
const INSTALL_TIMEOUT = 10 * 60_000;
const STEP_TIMEOUT = 5 * 60_000;

// ── the zip ──────────────────────────────────────────────────────────────────────────────

/** The files of a stored zip (src/scripts/workspace-folder.ts `zipStored`), by name, read from
 *  the local headers: the sizes are in each header, since the zip has no data descriptors. */
export function unzip(bytes) {
  const files = new Map();
  let at = 0;
  while (at + 30 <= bytes.length && bytes.readUInt32LE(at) === 0x04034b50) {
    const method = bytes.readUInt16LE(at + 8);
    const size = bytes.readUInt32LE(at + 18);
    const nameLength = bytes.readUInt16LE(at + 26);
    const extra = bytes.readUInt16LE(at + 28);
    const name = bytes.subarray(at + 30, at + 30 + nameLength).toString('utf8');
    if (method !== 0) throw new Error(`${name} is compressed (method ${method}), not stored`);
    const start = at + 30 + nameLength + extra;
    files.set(name, bytes.subarray(start, start + size));
    at = start + size;
  }
  return files;
}

/** Writes the files of the zip into `dir`, without the folder every name starts with
 *  (`zipStored(files, folder)`), and returns that folder. */
export function writeProject(files, dir) {
  const names = [...files.keys()];
  const folder = names[0]?.split('/')[0] ?? '';
  if (!folder || names.some((name) => !name.startsWith(`${folder}/`)))
    throw new Error(`the zip is not one folder: ${names.slice(0, 4).join(', ')}`);
  rmSync(dir, { recursive: true, force: true });
  for (const [name, bytes] of files) {
    const file = path.resolve(dir, name.slice(folder.length + 1));
    if (!file.startsWith(`${path.resolve(dir)}${path.sep}`))
      throw new Error(`the zip names a file outside its folder: ${name}`);
    mkdirSync(path.dirname(file), { recursive: true });
    writeFileSync(file, bytes);
  }
  return folder;
}

// ── the comparison ───────────────────────────────────────────────────────────────────────

/** The mean difference per channel, out of 255, between the `block` by `block` blocks of two
 *  raw pictures of one size, `channels` bytes a pixel: each block's mean colour on one side
 *  against the other's. Only the first three channels are compared, so alpha plays no part. */
export function blockMeanDifference(a, b, width, height, channels, block = BLOCK) {
  const across = Math.floor(width / block);
  const down = Math.floor(height / block);
  if (across === 0 || down === 0) return Number.NaN;
  const colours = Math.min(channels, 3);
  let sum = 0;
  for (let by = 0; by < down; by++)
    for (let bx = 0; bx < across; bx++)
      for (let c = 0; c < colours; c++) {
        let s1 = 0;
        let s2 = 0;
        for (let y = by * block; y < (by + 1) * block; y++)
          for (let x = bx * block; x < (bx + 1) * block; x++) {
            const i = (y * width + x) * channels + c;
            s1 += a[i];
            s2 += b[i];
          }
        sum += Math.abs(s1 - s2) / (block * block);
      }
  return sum / (across * down * colours);
}

/** Two photographs, decoded and brought to the smaller one's size, compared by block. */
async function compare(sharp, one, other) {
  const [p, q] = await Promise.all([sharp(one).metadata(), sharp(other).metadata()]);
  const width = Math.min(p.width, q.width);
  const height = Math.min(p.height, q.height);
  const raw = (png) =>
    sharp(png)
      .resize(width, height, { fit: 'fill' })
      .flatten({ background: '#000' })
      .removeAlpha()
      .raw()
      .toBuffer();
  const [a, b] = await Promise.all([raw(one), raw(other)]);
  return blockMeanDifference(a, b, width, height, 3);
}

// ── the clock ────────────────────────────────────────────────────────────────────────────

/** Installed before any script of a page runs: the page's clock reads `window.__clock`, ms, and
 *  every animation frame is handed it and counted in `window.__frames`. A program reads its
 *  start at 0; the check then sets `__clock` and waits for frames drawn at it. With
 *  `srcdocOnly`, only host.ts's frame (an `about:srcdoc` document) gets it, and the Playground
 *  page around it keeps its own clock, which `__playground.freeze` holds. With `__still` set, a
 *  frame asked for is never handed out, so the loop ends and the canvas keeps its last frame. */
function holdClock(srcdocOnly) {
  if (srcdocOnly && window.location.href !== 'about:srcdoc') return;
  window.__clock = 0;
  window.__frames = 0;
  window.__rafRequests = 0;
  performance.now = () => window.__clock;
  const raf = window.requestAnimationFrame.bind(window);
  window.requestAnimationFrame = (callback) => {
    window.__rafRequests += 1;
    return raf(() => {
      if (window.__still) return;
      window.__frames += 1;
      callback(window.__clock);
    });
  };
}

/** Installed before any script of a page runs: `window.__queue` is the GPU queue the page last
 *  submitted to. A software GPU can be seconds behind the frame callbacks, so a photograph waits
 *  for `drained` or it shows an earlier frame. */
function keepQueue() {
  const queue = window.GPUQueue?.prototype;
  const submit = queue?.submit;
  if (submit)
    queue.submit = function (...args) {
      window.__queue = this;
      return submit.apply(this, args);
    };
}
const drained = (page) => page.evaluate(() => window.__queue?.onSubmittedWorkDone());

/** Polls `read` every 100 ms until it returns something truthy, or `timeout` ms pass. Polled on
 *  a timer from here, never on requestAnimationFrame in the page, which Playwright's default
 *  `waitForFunction` does and which would count as the program's frames. */
async function poll(read, timeout) {
  const end = Date.now() + timeout;
  for (;;) {
    const value = await read().catch(() => undefined);
    if (value) return value;
    if (Date.now() > end) return undefined;
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
}

// ── the Playground's side ────────────────────────────────────────────────────────────────

/** Waits until the Result tab shows the version the editor holds (scripts/check-playground.mjs,
 *  `settleResult`): the frame carries the version it last showed, and a site-runner backend
 *  has drawn a frame, plotted a dispatch, or said why it could not. host.ts's frame marks the
 *  version at once; `settleHost` waits for the frame itself. */
async function settle(page) {
  await page.waitForFunction(
    () => {
      const tool = document.querySelector('[data-playground]');
      const frame = document.querySelector('[data-gpu-frame]');
      if (!tool || !frame || frame.dataset.settled !== tool.dataset.version) return false;
      if (tool.dataset.result === 'host') return true;
      const canvas = document.querySelector('[data-gpu-canvas]');
      if (!canvas) return false;
      if (canvas.dataset.plotted === '1') return true;
      const backend = canvas.dataset.backend;
      if (backend && backend !== 'none') return (canvas.__shader?.frames ?? 0) > 0;
      return (document.querySelector('[data-gpu-note]')?.textContent ?? '').length > 0;
    },
    null,
    { timeout: 60_000, polling: 100 },
  );
}

const versionOf = (page) =>
  page.evaluate(() => Number(document.querySelector('[data-playground]')?.dataset.version ?? 0));

/** What host.ts reported in the Playground: the error lines of the Console tab's host block,
 *  and the line under the frame (`run() ...` once a run returned). */
const hostState = (page) =>
  page.evaluate(() => {
    const errors = [...document.querySelectorAll('[data-console-block="host"] li.error')].map(
      (li) => (li.textContent ?? '').replace(/\s+/g, ' ').trim(),
    );
    const line = document.querySelector('[data-host-result]');
    const shown = line && !line.hidden ? (line.textContent ?? '').replace(/\s+/g, ' ').trim() : '';
    return { errors, returned: shown.startsWith('run()'), shown };
  });

/** host.ts's frame, once it has started: the frame `holdClock` counts frames in. */
async function hostFrame(page) {
  return poll(async () => {
    const element = await page.$('iframe[data-host-frame]');
    const frame = await element?.contentFrame();
    if (!frame) return undefined;
    const ready = await frame.evaluate(() => typeof window.__frames === 'number');
    return ready ? { element, frame } : undefined;
  }, 30_000);
}

/** The box of an element on the page, scrolled into view, for a photograph clipped to it. An
 *  element photograph waits for the box to hold still across two animation frames, which a
 *  program that takes seconds a frame on a software GPU does not give it. */
async function boxOf(page, selector) {
  return page.evaluate((s) => {
    const node = document.querySelector(s);
    if (!node) return null;
    node.scrollIntoView({ block: 'center' });
    const r = node.getBoundingClientRect();
    return r.width >= 1 && r.height >= 1
      ? { x: r.x, y: r.y, width: r.width, height: r.height }
      : null;
  }, selector);
}

/** The Result frame's ground, black and square-cornered for a photograph: the canvas is
 *  transparent over it, and over black it reads the way the project's opaque page does, which
 *  shows what a pixel's colour is and not its alpha. `null` puts it back. */
const groundFrame = (page, black) =>
  page.evaluate((on) => {
    const frame = document.querySelector('[data-gpu-frame]');
    if (!frame) return;
    frame.style.background = on ? '#000' : '';
    frame.style.borderRadius = on ? '0' : '';
  }, black);

/** Takes `photograph` with the Playground's canvas at rest, its frame still up. A held clock
 *  does not stop the drawing loop, which draws the same frame again as soon as the last one
 *  lands: on a software GPU a heavy program leaves the GPU process no time to composite the
 *  photograph, and `page.screenshot` times out (path-tracer in CI, 2026-12-29). The queue is
 *  drained after the loop stops, so it stays empty, and drawing resumes however it ends. */
export async function atRest(page, photograph) {
  const idle = (on) =>
    page.evaluate(
      (value) => document.querySelector('[data-playground]').__playground.idle(value),
      on,
    );
  await idle(true);
  try {
    await drained(page);
    await page.waitForTimeout(200);
    return await photograph();
  } finally {
    await idle(false);
  }
}

/** The site runner's frame at the held clock (`data-result="site"`), or why there is none. */
async function photographSite(page) {
  const state = await page.evaluate(() => {
    const canvas = document.querySelector('[data-gpu-canvas]');
    return {
      backend: canvas?.dataset.backend ?? 'none',
      plotted: canvas?.dataset.plotted === '1',
      note: (document.querySelector('[data-gpu-note]')?.textContent ?? '').trim(),
    };
  });
  // A dispatch is plotted, and its project lists what it wrote; a frame on WebGL2 or on no
  // backend is not the WebGPU frame the project draws.
  if (state.plotted) return { why: 'a dispatch, plotted' };
  if (state.backend !== 'webgpu')
    return { why: `the Playground drew on ${state.backend}: ${state.note.slice(0, 80)}` };
  const framesAt = await page.evaluate((s) => {
    document.querySelector('[data-playground]').__playground.freeze(s);
    return document.querySelector('[data-gpu-canvas]').__shader?.frames ?? 0;
  }, SECONDS);
  await poll(
    () =>
      page.evaluate(
        (n) => (document.querySelector('[data-gpu-canvas]').__shader?.frames ?? 0) >= n + 2,
        framesAt,
      ),
    60_000,
  );
  try {
    return await atRest(page, async () => {
      await groundFrame(page, true);
      await page.waitForTimeout(100);
      const box = await boxOf(page, '[data-gpu-canvas]');
      if (!box) return { why: 'the canvas has no box' };
      return { shot: await page.screenshot({ clip: box, timeout: 15_000 }), size: box };
    });
  } finally {
    await page.evaluate(() =>
      document.querySelector('[data-playground]').__playground.freeze(null),
    );
    await groundFrame(page, false);
  }
}

/** host.ts's frame at the held clock (`data-result="host"`), or why there is none. An
 *  `animate` draws a frame each tick: the frame's clock is set and three frames drawn at it. A
 *  `run` draws once, if at all, and is photographed once it has returned. */
async function photographHost(page) {
  const found = await hostFrame(page);
  if (!found) return { problem: 'host.ts: no frame started within 30 s with its clock held' };
  const { frame } = found;
  const started = await poll(async () => {
    const host = await hostState(page);
    if (host.errors.length > 0 || host.returned) return host;
    const frames = await frame.evaluate(() => window.__frames);
    return frames > 1 ? { ...host, animating: true } : undefined;
  }, 40_000);
  if (!started) return { problem: 'host.ts: neither drew, returned nor failed within 40 s' };
  if (started.errors.length > 0) return { problem: `host.ts: ${started.errors[0]}` };
  if (started.animating) {
    await frame.evaluate((ms) => (window.__clock = ms), SECONDS * 1000);
    const at = await frame.evaluate(() => window.__frames);
    await poll(() => frame.evaluate((n) => window.__frames >= n + 3, at), 60_000);
    // A frame counts when it is requested, and an `animate` that starts an async draw each frame
    // (bouncing-balls) may still be drawing one from clock 0: the held clock's draws land after.
    await page.waitForTimeout(SETTLE_AFTER_HOLD);
  }
  await groundFrame(page, true);
  // The frame's own page has the ground the Result frame had when it started.
  await frame.evaluate(() => {
    document.documentElement.style.background = '#000';
    document.body.style.background = '#000';
  });
  try {
    await page.waitForTimeout(100);
    const box = await boxOf(page, 'iframe[data-host-frame]');
    // A run that drew nothing brings the Console tab to the front, and its value is listed.
    if (!box) return { why: `host.ts drew nothing: ${started.shown.slice(0, 80)}` };
    return { shot: await page.screenshot({ clip: box, timeout: 15_000 }), size: box };
  } finally {
    await groundFrame(page, false);
  }
}

/** Opens an example in the Playground, photographs its Result frame at the held clock, and
 *  clicks Download. */
async function fromPlayground(page, id) {
  const before = await versionOf(page);
  await page.selectOption('[data-example]', id);
  await page.waitForFunction(
    (b) => Number(document.querySelector('[data-playground]')?.dataset.version ?? 0) > b,
    before,
    { timeout: 20_000, polling: 100 },
  );
  await settle(page);
  const mode = await page.evaluate(
    () => document.querySelector('[data-playground]')?.dataset.result ?? 'site',
  );
  const picture = mode === 'host' ? await photographHost(page) : await photographSite(page);
  if (picture.problem) return { problem: picture.problem, mode };
  await page.evaluate(() => {
    const note = document.querySelector('[data-file-error]');
    if (note) note.textContent = '';
  });
  const download = await Promise.race([
    page.waitForEvent('download', { timeout: 30_000 }),
    page
      .waitForFunction(
        () => (document.querySelector('[data-file-error]')?.textContent ?? '').length > 0,
        null,
        { timeout: 30_000, polling: 100 },
      )
      .then(() => null),
    page.click('[data-download]').then(() => new Promise(() => {})),
  ]);
  if (download === null) {
    const why = await page.evaluate(
      () => document.querySelector('[data-file-error]')?.textContent ?? '',
    );
    return { refused: why.trim(), mode };
  }
  return { zip: readFileSync(await download.path()), mode, ...picture };
}

// ── the project's side ───────────────────────────────────────────────────────────────────

/** The environment npm runs in. The compiler package comes from the site on loopback, which a
 *  proxy the runner uses for the registry must not be asked for. */
function npmEnvironment() {
  const loopback = '127.0.0.1,localhost,::1';
  const noProxy = [process.env.NO_PROXY ?? process.env.no_proxy, loopback]
    .filter(Boolean)
    .join(',');
  return {
    ...process.env,
    NO_PROXY: noProxy,
    no_proxy: noProxy,
    npm_config_update_notifier: 'false',
    npm_config_fund: 'false',
    npm_config_audit: 'false',
  };
}

/** Runs a command in `cwd` without blocking this process: the site server below lives in it,
 *  and `npm install` fetches the compiler package from that server. */
const run = (cwd, command, args, timeout) =>
  new Promise((resolve, reject) => {
    let exited = false;
    let timedOut;
    const child = execFile(
      command,
      args,
      { cwd, env: npmEnvironment(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 },
      (error, stdout, stderr) => {
        clearTimeout(timer);
        if (!error && !timedOut) return resolve(stdout);
        reject(Object.assign(error ?? new Error('timed out'), { stdout, stderr, timedOut }));
      },
    );
    child.on('exit', () => (exited = true));
    // A timer of its own, where execFile has one: what is still alive is read before anything
    // is killed. A step can have finished and still not end, when a process it started holds
    // its output open.
    const timer = setTimeout(() => {
      const left = processesIn(cwd);
      timedOut = { after: timeout, exited, left: left.map((p) => `${p.pid} ${p.command}`) };
      for (const { pid } of left) kill(pid);
      child.kill('SIGKILL');
      child.stdout?.destroy();
      child.stderr?.destroy();
    }, timeout);
  });

/** The processes whose working directory is `dir` or under it. Linux only, where CI runs. */
function processesIn(dir) {
  if (!existsSync('/proc')) return [];
  const root = realpathSync(dir);
  return readdirSync('/proc')
    .filter((name) => /^\d+$/.test(name))
    .flatMap((pid) => {
      try {
        const at = readlinkSync(`/proc/${pid}/cwd`);
        if (at !== root && !at.startsWith(root + path.sep)) return [];
        const command = readFileSync(`/proc/${pid}/cmdline`, 'utf8').replaceAll('\0', ' ').trim();
        return [{ pid: Number(pid), command }];
      } catch {
        // The process ended, or is another user's.
        return [];
      }
    });
}

function kill(pid) {
  try {
    process.kill(pid, 'SIGKILL');
  } catch {
    // It ended on its own.
  }
}

/** The first lines of what a failed step printed, without npm's own `> script` lines. A step
 *  that ran out of time says so, with what was still alive: its output tells nothing. */
function failureText(error) {
  if (error.timedOut) {
    const { after, exited, left } = error.timedOut;
    const state = exited ? 'the command itself had ended' : 'the command was still running';
    const alive = left.length > 0 ? left.join(' | ') : 'none found';
    return `timed out after ${after / 60_000} min; ${state}; alive in the project: ${alive}`;
  }
  const text = `${error.stdout ?? ''}\n${error.stderr ?? ''}`
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line && !line.startsWith('> '))
    .slice(0, 6)
    .join(' | ');
  return text || String(error.message ?? error).split('\n')[0];
}

/** A page of the built project, served on its own port, with its errors collected: uncaught
 *  ones, console errors, and the `<p>` main.ts puts at the foot of the page when it fails. */
async function openProject(browser, dir, viewport) {
  const { serveDist } = await import('./serve-dist.mjs');
  const server = await serveDist(path.join(dir, 'dist'), 0);
  const page = await browser.newPage(viewport ? { viewport } : {});
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on(
    'console',
    (m) => m.type() === 'error' && !/favicon/.test(m.text()) && errors.push(m.text()),
  );
  const shown = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('body > p')].map((p) => (p.textContent ?? '').trim()),
    );
  const close = async () => {
    await page.close();
    server.close();
  };
  return { page, server, errors, shown, close };
}

/** Whether the project's own code draws again and again, as opposed to a `run` that draws once. */
const asksForFrames = (dir) =>
  readFileSync(path.join(dir, 'src', 'main.ts'), 'utf8').includes('requestAnimationFrame(draw)');

/** A drawn project's frame, with the clock held at `SECONDS`: the page's clock reads 0 while
 *  the program starts, then `SECONDS`, and a few frames are drawn at it. A page that asks for
 *  no frame (a host.ts `run` that draws once) is photographed once it has had time to draw. */
async function projectFrame(browser, dir, size) {
  const viewport = { width: Math.round(size.width), height: Math.round(size.height) };
  const project = await openProject(browser, dir, viewport);
  const { page, errors } = project;
  await page.addInitScript(holdClock, false);
  await page.addInitScript(keepQueue);
  try {
    await page.goto(project.server.url);
    const animating = await poll(
      () => page.evaluate(() => window.__frames > 1 || document.querySelector('body > p') !== null),
      // A heavy shader can take more than ten seconds for two frames on a software GPU. One that
      // was taken for a page that draws once was photographed at clock 0.
      asksForFrames(dir) ? 60_000 : RUN_DRAW_WAIT,
    );
    errors.push(...(await project.shown()));
    if (errors.length > 0) return { errors };
    if (animating) {
      await page.evaluate((ms) => (window.__clock = ms), SECONDS * 1000);
      const at = await page.evaluate(() => window.__frames);
      const drawn = await poll(() => page.evaluate((n) => window.__frames >= n + 3, at), 60_000);
      if (!drawn) errors.push('drew no frame at the held clock within 60 s');
      await drained(page);
      await page.waitForTimeout(SETTLE_AFTER_HOLD);
      // Stopped for the photograph, as the Playground's canvas is (`atRest`).
      await page.evaluate(() => (window.__still = true));
      await drained(page);
    }
    errors.push(...(await project.shown()));
    if (errors.length > 0) return { errors };
    return { shot: await page.screenshot(), errors };
  } catch (error) {
    return { errors: [...errors, String(error?.message ?? error).split('\n')[0]] };
  } finally {
    await project.close();
  }
}

/** A project page that lists values: the titles of what it lists, once it has listed them. */
async function projectListing(browser, dir) {
  const project = await openProject(browser, dir);
  const { page, errors } = project;
  try {
    await page.goto(project.server.url);
    await poll(
      () =>
        page.evaluate(
          () =>
            document.querySelectorAll('main h2').length > 0 ||
            document.querySelector('body > p') !== null,
        ),
      30_000,
    );
    await page.waitForTimeout(300);
    const titles = await page.$$eval('main h2', (nodes) =>
      nodes.map((n) => (n.textContent ?? '').trim()),
    );
    return { titles, errors: [...errors, ...(await project.shown())] };
  } catch (error) {
    return { titles: [], errors: [...errors, String(error?.message ?? error).split('\n')[0]] };
  } finally {
    await project.close();
  }
}

/** Installs, checks and builds the project in `dir` with its own scripts; the first step that
 *  fails is the problem. An install that runs out of time is printed and tried once more: one
 *  did not end in CI after npm had installed everything, and the cause is not known. */
async function buildProject(dir) {
  for (const [step, args, timeout] of [
    ['npm install', ['install', '--prefer-offline', '--loglevel', 'error'], INSTALL_TIMEOUT],
    ['npm run typecheck', ['run', 'typecheck'], STEP_TIMEOUT],
    ['npm run build', ['run', 'build'], STEP_TIMEOUT],
  ]) {
    try {
      await run(dir, 'npm', args, timeout);
    } catch (error) {
      if (step !== 'npm install' || !error.timedOut) return `${step}: ${failureText(error)}`;
      console.error(
        `[projects] ${path.basename(dir)}: ${step}: ${failureText(error)}; trying once more`,
      );
      try {
        await run(dir, 'npm', args, timeout);
      } catch (again) {
        return `${step}: ${failureText(again)}`;
      }
    }
  }
  return undefined;
}

// ── the run ──────────────────────────────────────────────────────────────────────────────

async function main() {
  if (!existsSync(path.join(dist, 'playground', 'index.html'))) {
    console.error('[projects] dist/ has no Playground: run `pnpm build` first.');
    return 2;
  }
  if (!existsSync(path.join(dist, 'packages'))) {
    console.error(
      '[projects] dist/packages/ holds no compiler package: the build runs scripts/compiler-package.mjs last.',
    );
    return 2;
  }
  const { launchChromium } = await import('./playwright.mjs');
  const { serveDist } = await import('./serve-dist.mjs');
  // A WebGPU canvas is not readable through getImageData, so the frames are photographed and
  // the pixels compared here.
  const sharp = createRequire(import.meta.url)('sharp');
  const only = process.argv.slice(2);
  const work = process.env.PROJECTS_WORK
    ? path.resolve(process.env.PROJECTS_WORK)
    : mkdtempSync(path.join(tmpdir(), 'typeshade-projects-'));
  mkdirSync(work, { recursive: true });

  // The site stays up until the last project is installed: each one fetches the compiler
  // package from it.
  const site = await serveDist(dist, 0);
  const browser = await launchChromium();
  const results = [];
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.on('pageerror', (e) => console.error(`[projects] the Playground threw: ${e.message}`));
    const cdnFailures = [];
    page.on('requestfailed', (request) => {
      if (request.url().includes(CDN))
        cdnFailures.push(`${request.url()} (${request.failure()?.errorText ?? 'failed'})`);
    });
    if (VIA_NODE)
      await page.route(`**://${CDN}/**`, async (route) => {
        const response = await fetch(route.request().url());
        return route.fulfill({
          status: response.status,
          headers: { 'content-type': response.headers.get('content-type') ?? 'text/javascript' },
          body: Buffer.from(await response.arrayBuffer()),
        });
      });
    // host.ts's frame keeps its clock where this script puts it; the page's own is held by
    // `__playground.freeze`.
    await page.addInitScript(holdClock, true);
    await page.addInitScript(keepQueue);
    await page.goto(`${site.url}/playground/#example=hello`, { waitUntil: 'load' });
    try {
      await page.waitForSelector('.monaco-editor', { timeout: EDITOR_TIMEOUT });
    } catch {
      console.error(
        `[projects] the editor did not mount, so nothing can be downloaded.${cdnFailures.length > 0 ? ` Requests to ${CDN} that failed:\n  ${cdnFailures.join('\n  ')}` : ''}`,
      );
      if (!VIA_NODE)
        console.error('Set PLAYGROUND_MONACO_VIA_NODE=1 to fetch the editor with Node instead.');
      return 2;
    }
    await settle(page);
    const offered = await page.$$eval('[data-example] option', (options) =>
      options.map((o) => o.value),
    );
    // An example named on the command line and gone from the picker would leave the check with
    // less than it was asked for.
    const gone = only.filter((id) => !offered.includes(id));
    if (gone.length > 0) {
      console.error(`[projects] the picker does not offer: ${gone.join(', ')}`);
      return 2;
    }
    const ids = offered
      .filter((id) => id && (only.length === 0 || only.includes(id)))
      // PROJECTS_SHARD=k/n takes every n-th example from the k-th, as check-playground.mjs's
      // PLAYGROUND_SHARD does, so CI runs the picker in parts.
      .filter((_, i) => i % SHARD_N === SHARD_K - 1);
    if (ids.length === 0) {
      console.error(`[projects] the picker offers none of: ${only.join(', ') || 'anything'}`);
      return 2;
    }
    for (const id of ids) {
      const result = { id, problems: [] };
      results.push(result);
      await checkExample(result, id);
      console.log(line(result));
    }
    async function checkExample(result, id) {
      let from;
      try {
        from = await fromPlayground(page, id);
      } catch (error) {
        result.problems.push(`the Playground: ${String(error?.message ?? error).split('\n')[0]}`);
        return;
      }
      result.mode = from.mode;
      if (from.problem) {
        result.problems.push(`the Playground: ${from.problem}`);
        return;
      }
      if (from.refused !== undefined) {
        result.refused = from.refused;
        return;
      }
      const dir = path.join(work, id);
      try {
        writeProject(unzip(from.zip), dir);
      } catch (error) {
        result.problems.push(`the zip: ${error.message}`);
        return;
      }
      const failed = await buildProject(dir);
      if (failed) {
        result.problems.push(failed);
        return;
      }
      // A project that lists what `run` returned or a dispatch wrote has `<main>` where a drawn
      // one has a canvas: it has to run, and list at least one entry.
      if (readFileSync(path.join(dir, 'index.html'), 'utf8').includes('<main></main>')) {
        const listed = await projectListing(browser, dir);
        if (listed.errors.length > 0)
          result.problems.push(`the page: ${listed.errors.slice(0, 2).join(' | ')}`);
        else if (listed.titles.length === 0) result.problems.push('the page lists nothing');
        else result.note = `lists ${listed.titles.join(', ')}`;
        return;
      }
      if (!from.shot) {
        result.note = from.why;
        return;
      }
      // The Playground's page is still open and shares the GPU process with the project's.
      const frame = await atRest(page, () => projectFrame(browser, dir, from.size));
      if (frame.errors.length > 0)
        result.problems.push(`the page: ${frame.errors.slice(0, 2).join(' | ')}`);
      if (!frame.shot) return;
      writeFileSync(path.join(dir, 'playground.png'), from.shot);
      writeFileSync(path.join(dir, 'project.png'), frame.shot);
      result.mean = await compare(sharp, from.shot, frame.shot);
      if (!(result.mean <= MEAN_LIMIT))
        result.problems.push(
          `its frame differs from the Playground's: ${result.mean.toFixed(1)} per channel, by ${BLOCK}x${BLOCK} block`,
        );
    }
  } finally {
    await browser.close();
    site.close();
  }

  const refused = results.filter((r) => r.refused !== undefined);
  const failed = results.filter((r) => r.problems.length > 0);
  for (const r of failed) console.log(line(r));
  const passed = results.length - refused.length - failed.length;
  console.log(
    `[projects] ${results.length} examples${SHARD_N > 1 ? ` (part ${SHARD_K}/${SHARD_N})` : ''}: ${passed} passed (installed, checked, built and drew or listed what the Playground shows); ${refused.length} refused; ${failed.length} failed. Projects in ${work}`,
  );
  return failed.length > 0 ? 1 : 0;
}

/** One example's result, on a line of its own. */
function line(r) {
  const status =
    r.refused !== undefined
      ? `refused: ${r.refused}`
      : r.problems.length > 0
        ? `FAIL ${r.problems.join('; ')}`
        : `ok${r.mean !== undefined ? ` (${r.mean.toFixed(2)})` : ''}${r.note ? ` ${r.note}` : ''}`;
  return `  ${r.id}${r.mode ? ` [${r.mode}]` : ''}: ${status}`;
}

// Run as a script; imported, it only lends its helpers.
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = await main();
