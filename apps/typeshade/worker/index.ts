// typeshade.dev's Worker (docs/cloudflare.md). The site is the Astro build in dist/, served as
// static assets; wrangler.jsonc runs this Worker first on four prefixes only, and everything
// else never reaches it.
//
// /data/examples/         the current release's index: every example the compiler has, with
//                         the site's words for it (scripts/publish-examples.ts writes it)
// /data/examples/<id>/    one example: its file, its emitted WGSL and GLSL, its page meta
// /data/releases/         the releases the database records, newest first
// /data/shares/<id>/      one short link's page and fragment, its views and when it was made and
//                         last opened; the Playground opens #share=<id> from it
// /data/notice/           the notice over every page, or null (worker/migrations/0005)
// /data/gallery/          the approved gallery entries (worker/gallery.ts serves the gallery)
// /s/<id>/                the short link: a redirect to the page with #share=<id>, counted
// /guide/examples/<id>/   the built page where the build has one; otherwise, for an example
// /ko/guide/examples/...  the current release has, the prebuilt template page filled in with
//                         it, so an example merged upstream has a page before the next build
// /gallery/, /playground/gallery/, and their Korean twins: a redirect to the gallery's own
//                         address, gallery.typeshade.dev, which worker/gallery.ts serves
//
// The Worker only reads: it takes no share, submission, issue or benchmark record from a
// visitor (docs/cloudflare.md, The Workers only read).
//
// A daily cron (wrangler.jsonc) deletes the shares nobody has opened for SHARE_TTL_DAYS.
import {
  releaseKey,
  TEMPLATE_ID,
  type DataLocale,
  type ExampleRecord,
  type ReleaseIndex,
} from '../src/lib/example-data.ts';
import { GALLERY_ORIGIN, galleryStillPath } from '../src/lib/gallery-data.ts';
import { listEntries } from './gallery-store.ts';
import { cleanupBenchmarks } from './benchmarks.ts';
import { API_CATALOG_PATH, apiCatalog } from './api-catalog.ts';

export interface Env {
  readonly ASSETS: Fetcher;
  readonly DATA: R2Bucket;
  readonly DB: D1Database;
}

/** The current release's id, read from D1 at most once a minute per isolate. */
let current: { readonly release: string | null; readonly until: number } | undefined;
async function currentRelease(env: Env): Promise<string | null> {
  if (current && current.until > Date.now()) return current.release;
  const row = await env.DB.prepare(`SELECT value FROM settings WHERE key = 'current_release'`)
    .first<{ value: string }>()
    .catch(() => null);
  current = { release: row?.value ?? null, until: Date.now() + 60_000 };
  return current.release;
}

async function readJson<T>(env: Env, file: string): Promise<T | null> {
  const release = await currentRelease(env);
  if (!release) return null;
  const object = await env.DATA.get(releaseKey(release, file)).catch(() => null);
  return object ? ((await object.json()) as T) : null;
}

const ID = /^[a-z0-9][a-z0-9-]*$/;

const SHARE_ID = /^[A-Za-z0-9_-]{8,43}$/;
/** A share nobody opens for this long is deleted, unless it was sent to the gallery. */
const SHARE_TTL_DAYS = 365;
/** Entries the gallery lists. */
const GALLERY_LIST_MAX = 100;

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'content-type': 'application/json; charset=utf-8',
      // A release changes when the compiler does, a few times a day at most; a minute at the
      // edge keeps the reads off R2 without holding a new example back for long.
      'cache-control': 'public, max-age=60',
      'access-control-allow-origin': '*',
    },
  });
}

async function api(request: Request, url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  if (request.method !== 'GET' && request.method !== 'HEAD')
    return new Response(JSON.stringify({ error: 'read-only' }), {
      status: 405,
      headers: {
        'content-type': 'application/json; charset=utf-8',
        allow: 'GET, HEAD',
        ...noStore,
      },
    });
  const parts = url.pathname.split('/').filter(Boolean); // ['data', 'examples', id?]
  if (parts[1] === 'examples' && parts.length === 2) {
    const index = await readJson<ReleaseIndex>(env, 'index.json');
    return index ? json(index) : json({ error: 'no release is current' }, 503);
  }
  if (parts[1] === 'examples' && parts.length === 3 && ID.test(parts[2]!)) {
    const record = await readJson<ExampleRecord>(env, `examples/${parts[2]}.json`);
    return record ? json(record) : json({ error: `no example '${parts[2]}'` }, 404);
  }
  if (parts[1] === 'notice' && parts.length === 2) return currentNotice(url, env, ctx);
  if (parts[1] === 'gallery' && parts.length === 2) return listGallery(env);
  if (parts[1] === 'shares' && parts.length === 3 && SHARE_ID.test(parts[2]!)) {
    const row = await env.DB.prepare(
      `SELECT id, path, fragment, views, created_at, last_opened_at FROM shares WHERE id = ?`,
    )
      .bind(parts[2])
      .first<{
        id: string;
        path: string;
        fragment: string;
        views: number;
        created_at: string;
        last_opened_at: string | null;
      }>();
    if (!row) return json({ error: `no share '${parts[2]}'` }, 404);
    return new Response(
      JSON.stringify({
        id: row.id,
        path: row.path,
        // What the Playground opens: its short link carries only the id (openShare).
        fragment: row.fragment,
        views: row.views,
        createdAt: row.created_at,
        lastOpenedAt: row.last_opened_at,
      }),
      { headers: { 'content-type': 'application/json; charset=utf-8', ...noStore } },
    );
  }
  if (parts[1] === 'issue-images' && parts.length === 3 && IMAGE_NAME.test(parts[2]!)) {
    return issueImage(parts[2]!, env);
  }
  if (parts[1] === 'releases' && parts.length === 2) {
    const { results } = await env.DB.prepare(
      `SELECT id, compiler_commit, compiler_date, site_commit, example_count, created_at
       FROM releases ORDER BY created_at DESC LIMIT 50`,
    ).all();
    return json({ current: await currentRelease(env), releases: results });
  }
  return json({ error: 'not found' }, 404);
}

const noStore = { 'cache-control': 'no-store' };

/** The images the issues filed through the former issue dialog show, under issue-images/ in the
 *  bucket, named by their content. The issues on GitHub link them here, so they stay readable. */
const IMAGE_NAME = /^[A-Za-z0-9_-]{22}\.(?:png|jpg|gif|webp)$/;

/** GET /data/issue-images/<name>: a picture an issue shows. Its name is its content, so it is
 *  kept for a year and never looked up again. */
async function issueImage(name: string, env: Env): Promise<Response> {
  const object = await env.DATA.get(`issue-images/${name}`).catch(() => null);
  if (!object) return json({ error: `no image '${name}'` }, 404);
  return new Response(object.body, {
    headers: {
      'content-type': object.httpMetadata?.contentType ?? 'application/octet-stream',
      'cache-control': 'public, max-age=31536000, immutable',
      'x-content-type-options': 'nosniff',
      'content-security-policy': "default-src 'none'",
    },
  });
}

/** A notice's link: a path on the site or an https address, and nothing else. */
const NOTICE_HREF = /^(\/(?!\/)|https:\/\/)[^\s"'<>]*$/;

/** GET /data/notice/: the newest active notice whose window holds the current time, or
 *  null. Every page asks for it, so the answer is kept in the edge cache for its minute and
 *  D1 is read at most once a minute per location. */
async function currentNotice(url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  const key = new Request(new URL('/data/notice/', url).toString());
  const cache = caches.default;
  const hit = await cache.match(key);
  if (hit) return hit;
  const now = new Date().toISOString();
  const row = await env.DB.prepare(
    `SELECT id, text_en, text_ko, href FROM notices
     WHERE active = 1 AND (starts_at IS NULL OR starts_at <= ?) AND (ends_at IS NULL OR ends_at > ?)
     ORDER BY id DESC LIMIT 1`,
  )
    .bind(now, now)
    .first<{ id: number; text_en: string; text_ko: string; href: string | null }>()
    .catch(() => null);
  const response = json({
    notice: row
      ? {
          id: row.id,
          text: { en: row.text_en, ko: row.text_ko || row.text_en },
          href: row.href && NOTICE_HREF.test(row.href) ? row.href : null,
        }
      : null,
  });
  ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}

/** GET /data/gallery/: the approved submissions, the most recently approved first. Each names
 *  its page on the gallery and its still there, when it has one. */
async function listGallery(env: Env): Promise<Response> {
  const rows = await listEntries(env.DB, 'recent', GALLERY_LIST_MAX);
  return json({
    entries: rows.map((row) => ({
      id: row.id,
      title: row.title,
      author: row.author,
      path: row.path,
      views: row.views,
      approvedAt: row.approvedAt,
      url: `/s/${row.id}/`,
      page: `${GALLERY_ORIGIN}/${row.id}/`,
      still: row.still
        ? `${GALLERY_ORIGIN}${galleryStillPath('/stills', row.id, row.still)}`
        : null,
    })),
  });
}

/** GET /s/<id>/: the page the share opens, with its fragment. The open is counted after the
 *  answer is sent, so the redirect does not wait on the write. */
async function openShare(url: URL, env: Env, ctx: ExecutionContext): Promise<Response> {
  const id = /^\/s\/([^/]+)\/?$/.exec(url.pathname)?.[1];
  const row =
    id && SHARE_ID.test(id)
      ? await env.DB.prepare(`SELECT path, fragment FROM shares WHERE id = ?`)
          .bind(id)
          .first<{ path: string; fragment: string }>()
          .catch(() => null)
      : null;
  // /s/ is no page of the build's, so the asset handler answers it with the 404 page.
  if (!row) return env.ASSETS.fetch(new Request(new URL('/s/', url)));
  ctx.waitUntil(
    env.DB.prepare(`UPDATE shares SET views = views + 1, last_opened_at = ? WHERE id = ?`)
      .bind(new Date().toISOString(), id)
      .run()
      .catch(() => undefined),
  );
  // Not cached, so every open reaches the Worker and is counted.
  return new Response(null, {
    status: 302,
    // The id alone, which the page resolves through /data/shares/<id>/. The file itself once rode
    // in this address, and a large one made a redirect of tens of kilobytes that did not open.
    headers: { location: `${url.origin}${row.path}#share=${id}`, ...noStore },
  });
}

/** The daily cron: the shares nobody has opened for SHARE_TTL_DAYS. */
async function expireShares(env: Env): Promise<void> {
  const cutoff = new Date(Date.now() - SHARE_TTL_DAYS * 86_400_000).toISOString();
  const { meta } = await env.DB.prepare(
    `DELETE FROM shares WHERE COALESCE(last_opened_at, created_at) < ?
     AND id NOT IN (SELECT share_id FROM submissions)
     AND id NOT IN (SELECT share_id FROM issues WHERE share_id IS NOT NULL)`,
  )
    .bind(cutoff)
    .run();
  console.log(`expired ${meta.changes} shares not opened since ${cutoff}`);
}

const escapeHtml = (text: string): string =>
  text.replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!,
  );

/** The dictionaries' inline marks, as src/components/Rich.astro renders the two a blurb uses:
 *  a code span, and a link, which keeps its text only unless it points at a page. */
function inline(text: string): string {
  return escapeHtml(text)
    .replace(/`([^`]*)`/g, '<code>$1</code>')
    .replace(/\[([^\]]*)\]\(([^)]+)\)/g, (_m, label: string, href: string) =>
      /^(https:\/\/|\/)/.test(href) ? `<a href="${href}">${label}</a>` : label,
    );
}

/** The template page, filled in with one example. The template is a built page
 *  (src/components/pages/RuntimeExamplePage.astro): the markup, the scripts and the styles are
 *  the build's, and only the example's own text is written in here. */
function fill(template: Response, record: ExampleRecord, locale: DataLocale, path: string) {
  const templatePath = `/guide/examples/${TEMPLATE_ID}/`;
  const { title, description } = record.page[locale];
  const name = record.title[locale];
  const retarget = (value: string): string => value.split(templatePath).join(path);
  // The template's own title and description, as the JSON-LD block repeats them.
  let templateTitle = '';
  let templateDescription = '';
  let ld = '';

  const panes: Record<string, string | undefined> = {
    source: record.source,
    wgsl: record.emitted.wgsl,
    vertex: record.emitted.glsl?.vertex,
    fragment: record.emitted.glsl?.fragment,
  };
  // The pane whose text the next [data-runtime-code] takes: the handlers run in document
  // order, and each code slot sits inside its pane.
  let pane: string | undefined;
  const playgroundExample = {
    id: record.id,
    source: record.source,
    title: name,
    description: record.blurb[locale],
  };

  return (
    new HTMLRewriter()
      .on('title', {
        text(chunk) {
          templateTitle += chunk.text;
          chunk.remove();
          if (chunk.lastInTextNode) chunk.after(escapeHtml(title), { html: true });
        },
      })
      .on('meta[name="description"]', {
        element(e) {
          templateDescription = e.getAttribute('content') ?? '';
          e.setAttribute('content', description);
        },
      })
      .on('meta[property="og:title"], meta[name="twitter:title"]', {
        element(e) {
          e.setAttribute('content', title);
        },
      })
      .on('meta[property="og:description"], meta[name="twitter:description"]', {
        element(e) {
          e.setAttribute('content', description);
        },
      })
      // The template keeps itself out of the index; the page it becomes is an example page.
      .on('meta[name="robots"]', {
        element(e) {
          e.remove();
        },
      })
      .on('[href*="/guide/examples/"], [content*="/guide/examples/"]', {
        element(e) {
          for (const attr of ['href', 'content']) {
            const value = e.getAttribute(attr);
            if (value?.includes(templatePath)) e.setAttribute(attr, retarget(value));
          }
        },
      })
      .on('script[type="application/ld+json"]', {
        text(chunk) {
          ld += chunk.text;
          chunk.remove();
          if (!chunk.lastInTextNode) return;
          const js = (s: string): string => JSON.stringify(s).slice(1, -1);
          let out = retarget(ld);
          if (templateTitle) out = out.split(js(templateTitle)).join(js(title));
          if (templateDescription) out = out.split(js(templateDescription)).join(js(description));
          chunk.after(out.replace(/</g, '\\u003c'), { html: true });
          ld = '';
        },
      })
      .on('[data-runtime="name"]', {
        element(e) {
          e.setInnerContent(name);
        },
      })
      .on('[data-runtime="blurb"]', {
        element(e) {
          e.setInnerContent(inline(record.blurb[locale]), { html: true });
        },
      })
      .on('[data-runtime="source-link"]', {
        element(e) {
          e.setAttribute('href', record.sourceHref);
        },
      })
      .on('[data-runtime="file-name"]', {
        element(e) {
          e.setInnerContent(record.file);
        },
      })
      .on('[data-runtime-corpus]', {
        element(e) {
          if (e.getAttribute('data-runtime-corpus') !== record.corpus) e.remove();
        },
      })
      .on('[data-runtime-tab]', {
        element(e) {
          const key = e.getAttribute('data-runtime-tab')!;
          if (panes[key] === undefined) e.remove();
          else if (key === 'source') e.setInnerContent(record.file);
        },
      })
      .on('[data-runtime-pane]', {
        element(e) {
          const key = e.getAttribute('data-runtime-pane')!;
          pane = panes[key];
          if (pane === undefined) e.remove();
          else if (key === 'source') e.setAttribute('data-entry-line', String(record.entryLine));
        },
      })
      .on('[data-runtime-code]', {
        element(e) {
          // One span per line, so the pane can open on the line the shader starts at
          // (src/scripts/example-stage.ts), as a built pane does.
          const lines = (pane ?? '').split('\n');
          e.setInnerContent(
            lines
              .map(
                (line, i) =>
                  `<span class="runtime-line">${escapeHtml(line)}${i < lines.length - 1 ? '\n' : ''}</span>`,
              )
              .join(''),
            { html: true },
          );
        },
      })
      .on('[data-playground]', {
        element(e) {
          e.setAttribute('data-examples', JSON.stringify([playgroundExample]));
          e.setAttribute('data-default-example', record.id);
        },
      })
      .on('[data-gpu-frame]', {
        element(e) {
          if (!record.still) return;
          // Astro scopes the Playground's styles by an attribute on each of its elements, so
          // the still carries the frame's own.
          const scope = [...e.attributes].find(([n]) => n?.startsWith('data-astro-cid-'));
          e.prepend(
            `<img src="/stills/${record.id}.webp" alt="" loading="eager" decoding="async"${scope ? ` ${scope[0]}` : ''}>`,
            { html: true },
          );
        },
      })
      .transform(template)
  );
}

/** /guide/examples/<id>/ and its Korean twin. */
async function examplePage(request: Request, url: URL, env: Env): Promise<Response> {
  const match = /^(\/ko)?\/guide\/examples\/([^/]+)\/$/.exec(url.pathname);
  const built = await env.ASSETS.fetch(request);
  // The routes end in a slash, and the asset handler redirects a path without one only when
  // the build has the page; a newer example's page gets the same redirect here.
  if (built.status === 404 && /^(\/ko)?\/guide\/examples\/[a-z0-9-]+$/.test(url.pathname))
    return Response.redirect(`${url.origin}${url.pathname}/${url.search}`, 307);
  if (!match || built.status !== 404) {
    // The template is not a page of its own.
    if (match?.[2] === TEMPLATE_ID)
      return env.ASSETS.fetch(new Request(new URL(`${match[1] ?? ''}/guide/examples/-/`, url)));
    return built;
  }
  const [, prefix = '', id = ''] = match;
  if (!ID.test(id) || request.method !== 'GET') return built;
  const record = await readJson<ExampleRecord>(env, `examples/${id}.json`);
  if (!record) return built;
  const template = await env.ASSETS.fetch(
    new Request(new URL(`${prefix}/guide/examples/${TEMPLATE_ID}/`, url)),
  );
  if (!template.ok) return built;
  const page = fill(template, record, prefix ? 'ko' : 'en', `/guide/examples/${id}/`);
  const headers = new Headers(page.headers);
  headers.set('cache-control', 'public, max-age=60');
  headers.set('x-typeshade-example', 'release');
  return new Response(page.body, { status: 200, headers });
}

/** The gallery's routes on the site: its old page under the Playground, and the pages the build
 *  writes for worker/gallery.ts to fill in, which are no pages of the site's own. */
const GALLERY_PATH = /^(\/ko)?\/(?:playground\/)?gallery(?:\/|$)/;

/** The gallery's list, in the language the path asked for. Permanent, so a bookmark or a link
 *  elsewhere moves with it. */
function galleryRedirect(prefix: string, url: URL): Response {
  return new Response(null, {
    status: 301,
    headers: {
      location: `${GALLERY_ORIGIN}${prefix}/${url.search}`,
      'cache-control': 'public, max-age=3600',
    },
  });
}

export default {
  async fetch(request, env, ctx): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/data/')) return api(request, url, env, ctx);
    if (url.pathname === API_CATALOG_PATH) return apiCatalog(request, url);
    if (url.pathname.startsWith('/s/')) return openShare(url, env, ctx);
    if (/^(\/ko)?\/guide\/examples\//.test(url.pathname)) return examplePage(request, url, env);
    const gallery = GALLERY_PATH.exec(url.pathname);
    if (gallery) return galleryRedirect(gallery[1] ?? '', url);
    return env.ASSETS.fetch(request);
  },
  async scheduled(_controller, env, ctx): Promise<void> {
    ctx.waitUntil(expireShares(env));
    ctx.waitUntil(cleanupBenchmarks(env.DB));
  },
} satisfies ExportedHandler<Env>;
