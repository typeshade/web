// The notices of the third-party material in the Playground's scripts: the compiler's own
// NOTICE at the pin, served as it is. The W3C licence of the specification's text in the
// declarations asks every copy to carry it (compiler change 0201).
import type { APIRoute } from 'astro';
import notice from '../../../vendor/shader-dsl/NOTICE?raw';

export const GET: APIRoute = () =>
  new Response(notice, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
