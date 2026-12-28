// The picture of the home page is asked for in the head of the page, before the style sheets. Otherwise
// the browser finds its files one after the other: the page's script, the chunk of the picture, what that
// chunk imports, and only then the GPU. The names of the files are known when the build is done.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** Runs in the page. Each theme has its picture, the worker of that picture and what the picture imports. */
const early = (files) => {
  if (!navigator.gpu) return;
  const { theme } = document.documentElement.dataset;
  const night = theme ? theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  window.earlyGpu = navigator.gpu
    .requestAdapter()
    .then((adapter) => adapter?.requestDevice())
    .catch(() => null);
  const { picture, worker, rest } = files[night ? 1 : 0];
  // The worker can be done before the picture listens, so its message is kept here.
  if (worker)
    window.earlyStrokes = new Promise((resolve) => {
      const early = new Worker(worker, { type: 'module' });
      early.onmessage = ({ data }) => resolve(data);
      early.onerror = () => resolve(null);
    });
  const add = (tag, how) =>
    document.head.append(
      Object.assign(document.createElement(tag), { fetchPriority: 'high', ...how }),
    );
  for (const href of rest) add('link', { rel: 'modulepreload', href });
  add('script', { type: 'module', src: picture });
};

/** The first load of a home page, or of a page with a live shader, holds none of the compiler's
 *  runtime: the pictures and the live shaders have their own host code (scripts/picture-shaders.mjs,
 *  src/lib/shader-runtime.ts). It reads every script the page names, the pictures' chunks among
 *  them, with what each imports at once. */
export function checkNoRuntime(page, html, chunks, pictures) {
  const seen = new Set();
  const walk = (file) => {
    const chunk = chunks.get(file);
    if (!chunk || seen.has(file)) return;
    seen.add(file);
    const bad = chunk.moduleIds.find((id) => /vendor\/shader-dsl\/src\/runtime/.test(id));
    if (bad)
      throw new Error(
        `[early-picture] the first load of ${page} holds the runtime: ${file} (${bad})`,
      );
    for (const next of chunk.imports) walk(next);
  };
  for (const [, file] of html.matchAll(/["'(]\/(_astro\/[^"'()\s]+\.js)/g)) walk(file);
  for (const file of pictures) walk(file);
}

export function earlyPicture() {
  const chunks = new Map();
  const find = (end) =>
    [...chunks.values()].find((c) => c.facadeModuleId?.split('?')[0].endsWith(end));
  const all = (file, seen = new Set()) => {
    if (!seen.has(file)) {
      seen.add(file);
      for (const next of chunks.get(file)?.imports ?? []) all(next, seen);
    }
    return seen;
  };
  return {
    name: 'typeshade:early-picture',
    hooks: {
      'astro:config:setup': ({ updateConfig }) =>
        updateConfig({
          vite: {
            plugins: [
              {
                name: 'typeshade:picture-chunks',
                generateBundle(_options, bundle) {
                  if (
                    !Object.values(bundle).some((c) =>
                      c.facadeModuleId?.endsWith('/pictures/mugunghwa/run.ts'),
                    )
                  )
                    return;
                  for (const chunk of Object.values(bundle))
                    if (chunk.type === 'chunk') chunks.set(chunk.fileName, chunk);
                },
              },
            ],
          },
        }),
      'astro:build:done': ({ dir }) => {
        const files = ['mugunghwa', 'ilwol'].map((name) => {
          const picture = find(`/pictures/${name}/run.ts`);
          if (!picture) throw new Error(`[early-picture] the build has no chunk for ${name}`);
          // They run before the page is read, so none of them may hold a script of the page.
          for (const file of all(picture.fileName))
            if (chunks.get(file)?.moduleIds.some((id) => id.includes('astro&type=script')))
              throw new Error(`[early-picture] ${file} holds a script of the page`);
          const [own, ...rest] = [...all(picture.fileName)].map((file) => `/${file}`);
          const worker = /[\w./-]*\.worker-[\w-]+\.js/.exec(picture.code)?.[0];
          return { picture: own, worker: worker && `/_astro/${worker.split('/').pop()}`, rest };
        });
        for (const page of ['index.html', 'ko/index.html']) {
          const path = fileURLToPath(new URL(page, dir));
          const html = readFileSync(path, 'utf8');
          const at = html.indexOf('<link rel="stylesheet"');
          if (at < 0 || at > html.indexOf('</head>'))
            throw new Error(`[early-picture] ${page} has no style sheet in its head`);
          const script = `<script>(${early})(${JSON.stringify(files)})</script>`;
          const written = html.slice(0, at) + script + html.slice(at);
          checkNoRuntime(
            page,
            written,
            chunks,
            files.map((f) => f.picture.slice(1)),
          );
          writeFileSync(path, written);
        }
        // A word of a runtime part in a live shader's code brings the part into its page.
        const out = fileURLToPath(dir);
        let live = 0;
        for (const page of readdirSync(out, { recursive: true })) {
          if (!page.endsWith('index.html')) continue;
          const html = readFileSync(`${out}${page}`, 'utf8');
          if (!html.includes('id="live-payload-')) continue;
          checkNoRuntime(page, html, chunks, []);
          live++;
        }
        if (live === 0) throw new Error('[early-picture] the build has no page with a live shader');
      },
    },
  };
}
