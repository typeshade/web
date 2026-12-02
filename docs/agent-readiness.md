# Agent readiness

The sites publish machine-readable signals and resources for AI agents and crawlers. This page
lists each one, where it is defined and how to check it. The work landed in typeshade/web#65
(`6ea1eb3`), deployed to all four sites on 2026-12-01.

| What | Where it is served | Defined in |
| --- | --- | --- |
| Content Signals | `robots.txt` on every host | see below |
| Markdown copies of pages | `<page>/index.md`, and the page URL with `Accept: text/markdown` | [markdown-for-agents.md](markdown-for-agents.md) |
| API catalog (RFC 9727) | `https://typeshade.dev/.well-known/api-catalog` | `apps/typeshade/worker/api-catalog.ts` |
| OpenAPI description | `https://typeshade.dev/openapi.json` | `apps/typeshade/public/openapi.json` |
| Link headers (RFC 8288) | `https://typeshade.dev/` and `/ko/` | `apps/typeshade/public/_headers` |
| llms.txt | `https://typeshade.dev/llms.txt`, `/llms-full.txt` | `apps/typeshade/src/pages/llms*.txt.ts` |

## Content Signals

Every robots.txt declares, inside its `User-agent: *` group:

```txt
Content-Signal: ai-train=no, search=yes, ai-input=yes
```

Search indexing and use as input to AI answers (retrieval and agents) are allowed. Training
models is not. See [contentsignals.org](https://contentsignals.org/). Each host's robots.txt
comes from a different place, and all of them must change together:

| Host | Source |
| --- | --- |
| typeshade.dev | `apps/typeshade/public/robots.txt` |
| gallery.typeshade.dev | `ROBOTS` in `apps/typeshade/worker/gallery.ts` |
| cv.typeshade.dev | `apps/typecv/scripts/prepare.mjs`, written at build |
| audio.typeshade.dev | `apps/typeaudio/scripts/site-docs.ts`, written at build |
| nn.typeshade.dev | `apps/typenn/public/robots.txt` |

## API catalog and OpenAPI

`/.well-known/api-catalog` lists one API, anchored at `https://typeshade.dev/data/`. Its
`service-desc` is `/openapi.json` and its `service-doc` is the "What serves what" table in
`apps/typeshade/docs/cloudflare.md`. There is no `status` link, because the site has no health
endpoint. The site's Worker answers the catalog (`run_worker_first` in
`apps/typeshade/wrangler.jsonc`), because a static file without an extension cannot carry the
`application/linkset+json` type.

`openapi.json` describes only the read-only routes other clients may use: `GET /data/examples/`,
`/data/examples/{id}/`, `/data/releases/`, `/data/gallery/` and `/data/notice/`. Its schemas
follow `apps/typeshade/src/lib/example-data.ts`, `apps/typeshade/worker/gallery-store.ts` and
the responses in `apps/typeshade/worker/index.ts`. When one of those changes, change the
description in the same pull request. The write routes (shares, gallery submissions, issues,
benchmark records) serve the site's own pages and are left out on purpose.

## Link headers

`apps/typeshade/public/_headers` gives the two home pages a `Link` header with `api-catalog`,
`service-desc`, `service-doc`, `describedby` (llms.txt) and `alternate` (the page's Markdown
copy). The static asset handler adds it, so no Worker runs.

## Checking

The scan at isitagentready.com covers all of the above:

```bash
curl -s -X POST https://isitagentready.com/api/scan \
  -H "Content-Type: application/json" \
  --data '{"url": "https://typeshade.dev"}'
```

On 2026-12-01 it reported `contentSignals`, `markdownNegotiation`, `apiCatalog` and
`linkHeaders` as `pass`, with the site at level 4, "Agent-Integrated". The checks it still
reports as failing (MCP Server Card, A2A Agent Card, Agent Skills index, OAuth discovery,
auth.md, DNS-AID, Search for Agents) describe services the sites do not offer. They are not
open work unless the owner asks for them.
