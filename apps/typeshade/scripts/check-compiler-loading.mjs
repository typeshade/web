// When a page loads the compiler, and what a reader sees when it does not start. The compiler is
// a wasm build of about 13.5 MB with gzip, so where it loads is a promise to every reader who only
// reads (compiler decision OD-21). This opens dist/ in Chromium and checks that:
//
//   1. a page of text, an example page, a page with a live example and the Playground's gallery
//      load no wasm build and no compiler worker
//   2. the Playground says that the compiler loads, then says what to do when it cannot, and
//      "Try again" starts it: the sample compiles, wrong code gets an error, a name answers hover
//   3. a live example whose compiler does not load says so and keeps its frame, and the next edit
//      loads it and compiles
//
// Run: node scripts/check-compiler-loading.mjs (after a build). Monaco comes from jsdelivr;
// PLAYGROUND_MONACO_VIA_NODE=1 fetches it with Node, as for scripts/check-playground.mjs.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchChromium } from './playwright.mjs';
import { serveDist } from './serve-dist.mjs';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const TIMEOUT = Number(process.env.COMPILER_TIMEOUT ?? 60_000);
const CDN = '**://cdn.jsdelivr.net/**';
const COMPILER = /\.wasm|(language|live-shader)-worker/;
const READ_ONLY = [
  '/',
  '/ko/',
  '/guide/introduction/',
  '/guide/quick-start/',
  '/guide/examples/',
  '/reference/functions/sin/',
  '/playground/',
  '/ko/playground/',
];

const problems = [];
const say = (route, problem) => problems.push(`${route}: ${problem}`);
const server = await serveDist(dist, Number(process.env.COMPILER_PORT ?? 4476));
const browser = await launchChromium();

async function open(route) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 1000 } });
  page.on('pageerror', (error) => say(route, `the page threw ${error.message}`));
  if (process.env.PLAYGROUND_MONACO_VIA_NODE === '1')
    await page.route(CDN, async (request) => {
      const response = await fetch(request.request().url());
      await request.fulfill({
        status: response.status,
        headers: { 'content-type': response.headers.get('content-type') ?? 'text/javascript' },
        body: Buffer.from(await response.arrayBuffer()),
      });
    });
  return page;
}

async function readOnly(route) {
  const page = await open(route);
  try {
    await page.goto(`${server.url}${route}`, { waitUntil: 'load' });
    // A reader who scrolls and looks, and edits nothing.
    await page.mouse.wheel(0, 2_000);
    await page.waitForTimeout(3_000);
  } finally {
    await page.close();
  }
}

async function playground() {
  const route = '/playground/#example=julia-twin';
  const page = await open(route);
  try {
    let blocked = 0;
    server.before = (name) => {
      if (!name.includes('.wasm')) return true;
      blocked += 1;
      return false;
    };
    await page.goto(`${server.url}${route}`);
    const retry = page.locator('[data-compiler-retry]');
    await retry.waitFor({ timeout: TIMEOUT });
    const said = await page.locator('[data-diagnostics]').innerText();
    if (!/try again/i.test(said)) say(route, `a failed start names no next step: ${said}`);
    if (blocked === 0) say(route, 'no wasm build was asked for');

    let release;
    const held = new Promise((resolve) => {
      release = resolve;
    });
    server.before = async (name) => {
      if (name.includes('.wasm')) await held;
      return true;
    };
    await page.waitForSelector('.monaco-editor .view-line', { timeout: TIMEOUT });
    await retry.click();
    await page.waitForFunction(
      () => /MB/.test(document.querySelector('[data-status]')?.textContent ?? ''),
      undefined,
      { timeout: TIMEOUT },
    );
    release();
    const done = (name) =>
      page.waitForFunction(
        (state) => document.querySelector('[data-playground]')?.classList.contains(state),
        name,
        { timeout: TIMEOUT },
      );
    await done('has-output');
    await page.click('[data-target="wgsl"]');
    if (!(await page.locator('[data-output]').textContent())?.includes('fn '))
      say(route, 'the sample compiled and the output pane holds no WGSL');

    // Hover on a parameter: `f32` is the compiler's answer, and Monaco's own is `number`.
    const write = (text) =>
      page.evaluate((value) => window.monaco.editor.getEditors()[0].setValue(value), text);
    await write(
      '"use typeshade";\nexport function half(weight: f32): f32 {\n  return weight * 0.5;\n}',
    );
    await page.evaluate(async () => {
      const editor = window.monaco.editor.getEditors()[0];
      editor.setPosition({ lineNumber: 3, column: 12 });
      editor.focus();
      await editor.getAction('editor.action.showHover').run();
    });
    const hover = page.locator('.monaco-hover:visible').first();
    await hover.waitFor({ timeout: TIMEOUT });
    if (!/weight: f32/.test(await hover.innerText()))
      say(route, `hover on a parameter answers: ${await hover.innerText()}`);

    await write('"use typeshade";\nexport function wrong(): f32 {\n  return vec2(1.0, 2.0);\n}');
    await done('has-errors');
    const errors = await page.locator('[data-diagnostics]').innerText();
    if (!/TS\d+/.test(errors)) say(route, `wrong code gets no compiler error: ${errors}`);
    console.log(`[compiler] ${route} recovers, compiles, hovers and reports: ${errors.trim()}`);
  } finally {
    await page.close();
  }
}

async function live() {
  const route = '/guide/quick-start/';
  const at = '[data-live-id="quick-start-stripes"]';
  const page = await open(route);
  try {
    server.before = (name) => !name.includes('.wasm');
    await page.goto(`${server.url}${route}`, { waitUntil: 'load' });
    const figure = page.locator(at);
    await figure.locator('[data-live-edit]').click();
    const area = figure.locator('textarea[data-live-input]');
    await area.waitFor({ timeout: TIMEOUT });
    const source = await area.inputValue();
    const state = (name) =>
      page.waitForFunction(
        ([where, wanted]) => document.querySelector(where)?.dataset.liveState === wanted,
        [at, name],
        { timeout: TIMEOUT },
      );
    await area.fill(`${source}\n`);
    await state('error');
    const said = await page.evaluate(
      (where) => document.querySelector(where).__liveShader.diagnostics().join(' '),
      at,
    );
    if (!/did not start/.test(said)) say(route, `a failed start says: ${said}`);
    server.before = undefined;
    await area.fill(`${source}\n// again`);
    await page.waitForFunction(
      (where) => document.querySelector(where).__liveShader.compiles > 0,
      at,
      { timeout: TIMEOUT },
    );
    const after = await page.evaluate(
      (where) => document.querySelector(where).__liveShader.diagnostics(),
      at,
    );
    await page
      .waitForFunction(
        (where) =>
          document.querySelector(`${where} [data-live-diagnostics]`)?.textContent.trim() === '',
        at,
        { timeout: 10_000 },
      )
      .catch(() => say(route, 'the loading message stays up after a clean compile'));
    if (after.length > 0) say(route, `the edit after a failed start reports: ${after.join(' ')}`);
    console.log(`[compiler] ${route} says that the compiler did not start, and the next edit runs`);
  } finally {
    await page.close();
  }
}

const step = (route, run) =>
  run().catch((error) => say(route, error instanceof Error ? error.message : String(error)));
try {
  await Promise.all(READ_ONLY.map((route) => step(route, () => readOnly(route))));
  const loaded = server.requests.filter((name) => COMPILER.test(name));
  if (loaded.length > 0) say(READ_ONLY.join(' '), `loaded the compiler: ${loaded.join(', ')}`);
  else console.log(`[compiler] ${READ_ONLY.length} pages that only show examples load no compiler`);
  await step('/playground/', playground);
  await step('/guide/quick-start/', live);
} finally {
  await browser.close();
  server.close();
}
for (const problem of problems) console.error(`[compiler] ${problem}`);
process.exit(problems.length > 0 ? 1 : 0);
