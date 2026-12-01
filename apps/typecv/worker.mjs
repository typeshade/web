// Cloudflare Worker in front of the static site. It reads the lab run records and probe records
// in KV and their result files in R2 for the maintainer's token, and serves the lab's video samples
// from R2 under /sample/. Every other path is served from the static assets binding. Since
// 2026-12-01 the collector accepts no records or files: the stores keep what it received before.
import { resultFileNameValid } from './src/lib/run-record.ts';

const RECORD_PREFIX = 'record/';
const LIST_LIMIT = 100;
const RECORD_ID = /^[0-9]{17}-[0-9a-f]{8}$/;
const FILE_PREFIX = 'records/';

const json = (status, body) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });

function authorized(request, env) {
  const token = env.RECORDS_READ_TOKEN;
  if (!token) return false;
  return request.headers.get('authorization') === `Bearer ${token}`;
}

async function listRecords(request, url, env) {
  if (!env.RECORDS) return json(503, { error: 'collector not configured' });
  if (!authorized(request, env)) return json(401, { error: 'token' });
  const limit = Math.min(LIST_LIMIT, Math.max(1, Number(url.searchParams.get('limit') ?? 50)));
  const page = await env.RECORDS.list({
    prefix: RECORD_PREFIX,
    limit,
    cursor: url.searchParams.get('cursor') ?? undefined,
  });
  return json(200, {
    records: page.keys.map((key) => ({
      id: key.name.slice(RECORD_PREFIX.length),
      ...key.metadata,
    })),
    cursor: page.list_complete ? null : page.cursor,
  });
}

async function getRecord(request, env, id) {
  if (!env.RECORDS) return json(503, { error: 'collector not configured' });
  if (!authorized(request, env)) return json(401, { error: 'token' });
  if (!RECORD_ID.test(id)) return json(404, { error: 'not found' });
  const value = await env.RECORDS.get(RECORD_PREFIX + id);
  if (value === null) return json(404, { error: 'not found' });
  return new Response(value, {
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' },
  });
}

/** `GET /api/records/<id>/files/`: the stored files of a record. Token required. */
async function listFiles(request, env, id) {
  if (!env.RECORD_FILES) return json(503, { error: 'file store not configured' });
  if (!authorized(request, env)) return json(401, { error: 'token' });
  if (!RECORD_ID.test(id)) return json(404, { error: 'not found' });
  const files = [];
  let cursor;
  do {
    const page = await env.RECORD_FILES.list({
      prefix: FILE_PREFIX + id + '/',
      ...(cursor ? { cursor } : {}),
    });
    files.push(
      ...page.objects.map((object) => ({
        name: object.key.slice((FILE_PREFIX + id + '/').length),
        bytes: object.size,
      })),
    );
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
  return json(200, { files });
}

/** `GET /api/records/<id>/files/<name>`: the bytes of one stored file. Token required. */
async function getFile(request, env, id, name) {
  if (!env.RECORD_FILES) return json(503, { error: 'file store not configured' });
  if (!authorized(request, env)) return json(401, { error: 'token' });
  if (!RECORD_ID.test(id) || !resultFileNameValid(name)) return json(404, { error: 'not found' });
  const object = await env.RECORD_FILES.get(FILE_PREFIX + id + '/' + name);
  if (!object) return json(404, { error: 'not found' });
  return new Response(object.body, {
    headers: {
      'content-type': 'application/octet-stream',
      'content-disposition': 'attachment; filename="' + name + '"',
      'cache-control': 'no-store',
    },
  });
}

/**
 * The byte range a `Range` header asks of an object of `size` bytes: `{ offset, length }` for a
 * satisfiable single range, `'unsatisfiable'` for a range outside the object, and undefined when
 * the header is absent or is not a single `bytes=` range (the Worker then answers 200 with the
 * whole object, which RFC 9110 allows). A range that ends past the object is cut to its end.
 */
export function parseRange(header, size) {
  if (header === null || header === undefined) return undefined;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header.trim());
  if (!match || (match[1] === '' && match[2] === '')) return undefined;
  if (match[1] === '') {
    // A suffix: the last N bytes.
    const suffix = Number(match[2]);
    if (suffix === 0 || size === 0) return 'unsatisfiable';
    const length = Math.min(suffix, size);
    return { offset: size - length, length };
  }
  const first = Number(match[1]);
  if (first >= size) return 'unsatisfiable';
  const last = match[2] === '' ? size - 1 : Math.min(Number(match[2]), size - 1);
  if (last < first) return undefined;
  return { offset: first, length: last - first + 1 };
}

/**
 * A lab sample file from the R2 bucket (`website/samples/remote-videos.json`), or undefined when
 * the bucket does not hold it: then the static assets answer, so the samples kept in the
 * repository keep working and a sample not published yet is a 404 from the assets.
 *
 * The route answers a single-range `Range` request with 206 and `Content-Range`, and 416 for a
 * range outside the object, so a browser reads a source video by byte ranges. Every answer
 * carries `Accept-Ranges: bytes`. HEAD answers the headers of GET.
 */
async function sampleObject(env, request, path) {
  const key = path.slice(1);
  if (key.includes('..')) return undefined;
  const ranged = request.method === 'GET' && request.headers.has('range');
  const head = request.method === 'HEAD' || ranged;
  const meta = head ? await env.SAMPLES.head(key) : undefined;
  if (head && !meta) return undefined;
  const range = ranged ? parseRange(request.headers.get('range'), meta.size) : undefined;
  const headers = new Headers();
  const finish = (object) => {
    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    headers.set('accept-ranges', 'bytes');
    if (!headers.has('cache-control')) headers.set('cache-control', 'public, max-age=86400');
  };
  if (range === 'unsatisfiable') {
    finish(meta);
    headers.set('content-range', `bytes */${meta.size}`);
    return new Response(null, { status: 416, headers });
  }
  if (request.method === 'HEAD') {
    finish(meta);
    headers.set('content-length', String(meta.size));
    return new Response(null, { status: 200, headers });
  }
  const object = await env.SAMPLES.get(key, range ? { range } : undefined);
  if (!object) return undefined;
  finish(object);
  if (!range) return new Response(object.body, { headers });
  const end = range.offset + range.length - 1;
  headers.set('content-range', `bytes ${range.offset}-${end}/${meta.size}`);
  headers.set('content-length', String(range.length));
  return new Response(object.body, { status: 206, headers });
}

/** Route one request. Exported for tests; `fetch` below is the Worker entry. */
export async function handle(request, env) {
  const url = new URL(request.url);
  // The host redirects every path without a trailing slash to the path with one (a 301 the
  // browser follows as a GET); both spellings route alike.
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/api/records') {
    if (request.method === 'GET') return listRecords(request, url, env);
    return json(405, { error: 'method' });
  }
  const fileRoute = path.match(/^\/api\/records\/([^/]+)\/files(?:\/([^/]+))?$/);
  if (fileRoute) {
    const [, id, name] = fileRoute;
    if (name === undefined && request.method === 'GET') return listFiles(request, env, id);
    if (name !== undefined && request.method === 'GET') return getFile(request, env, id, name);
    return json(405, { error: 'method' });
  }
  const single = path.match(/^\/api\/records\/([^/]+)$/);
  if (single) {
    if (request.method !== 'GET') return json(405, { error: 'method' });
    return getRecord(request, env, single[1]);
  }
  if (path.startsWith('/api')) return json(404, { error: 'not found' });
  // Historical JPEG sequences are no longer runnable or public sample inputs.
  if (/^\/sample\/[^/]+\/frame-\d+\.jpg$/.test(path)) return json(404, { error: 'not found' });
  if (
    path.startsWith('/sample/') &&
    env.SAMPLES &&
    (request.method === 'GET' || request.method === 'HEAD')
  ) {
    const sample = await sampleObject(env, request, path);
    if (sample) return sample;
  }
  if (!env.ASSETS) return json(404, { error: 'not found' });
  return env.ASSETS.fetch(request);
}

export default { fetch: handle };
