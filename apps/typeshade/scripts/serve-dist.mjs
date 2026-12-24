// A static server for dist/ on loopback, for the capture scripts. Loopback is a secure
// context, so navigator.gpu exists.
//
// `requests` holds the path of every request, a worker's own among them, which a page's events may
// leave out. `before`, when a check sets it, runs ahead of each answer; false refuses the request.
import { createReadStream, existsSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
import path from 'node:path';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.json': 'application/json',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml',
  // The compiler package a downloaded project installs (scripts/compiler-package.mjs).
  '.tgz': 'application/gzip',
};

export async function serveDist(dist, port) {
  const requests = [];
  const served = { requests, before: undefined };
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    requests.push(url.pathname);
    if ((await served.before?.(url.pathname)) === false) {
      res.writeHead(503).end('refused by the check');
      return;
    }
    let file = path.join(dist, decodeURIComponent(url.pathname));
    if (existsSync(file) && statSync(file).isDirectory()) file = path.join(file, 'index.html');
    if (!file.startsWith(dist) || !existsSync(file)) {
      res.writeHead(404).end('not found');
      return;
    }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
    createReadStream(file).pipe(res);
  });
  // Port 0 asks the system for a free port. A port in use is an error the caller sees, where it
  // was an unhandled 'error' event that ended the process.
  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  return Object.assign(served, {
    url: `http://127.0.0.1:${server.address().port}`,
    close: () => server.close(),
  });
}
