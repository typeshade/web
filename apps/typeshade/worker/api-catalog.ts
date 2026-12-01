// /.well-known/api-catalog (RFC 9727): where an automated client finds the site's public API.
// The catalog lists one API, the read-only JSON under /data/ that public/openapi.json describes.
// The Worker answers it because a static asset with no extension cannot carry the
// application/linkset+json type the RFC asks for.

export const API_CATALOG_PATH = '/.well-known/api-catalog';

const PROFILE = 'https://www.rfc-editor.org/info/rfc9727';

export function apiCatalog(request: Request, url: URL): Response {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
  }
  const origin = url.origin;
  const body = JSON.stringify({
    linkset: [
      {
        anchor: `${origin}/data/`,
        'service-desc': [
          { href: `${origin}/openapi.json`, type: 'application/vnd.oai.openapi+json' },
        ],
        'service-doc': [
          {
            href: 'https://github.com/typeshade/web/blob/main/apps/typeshade/docs/cloudflare.md#what-serves-what',
            type: 'text/html',
          },
        ],
      },
    ],
  });
  return new Response(request.method === 'HEAD' ? null : body, {
    headers: {
      'content-type': `application/linkset+json; profile="${PROFILE}"`,
      'cache-control': 'public, max-age=3600',
      'access-control-allow-origin': '*',
      link: `<${origin}${API_CATALOG_PATH}>; rel="api-catalog"`,
    },
  });
}
