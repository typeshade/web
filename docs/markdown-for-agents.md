# Markdown for agents

TypeShade, TypeCV, TypeNN and TypeAudio serve a Markdown copy of each page to clients that ask
for one with `Accept: text/markdown`. Browsers keep getting HTML. The copies are made at build
time, so serving them costs nothing beyond a static asset request.

## How it works

1. **Build.** After each site's build, `scripts/markdown-pages.mjs` writes a Markdown copy
   beside every published HTML page: `guide/quick-start/index.html` gets
   `guide/quick-start/index.md`. It adds `<link rel="alternate" type="text/markdown">` to the
   page's head, so the copy can also be found without content negotiation. The copy has
   front matter (title, description, canonical URL, language) followed by the page's `<main>`
   content. Navigation, scripts, form controls and hidden or `data-pagefind-ignore` content are
   left out. The 404 page, `noindex` pages (templates and previews) and redirect stubs get no
   copy.
2. **Request.** A URL rewrite rule on the `typeshade.dev` zone sends a request for a page
   (a path ending in `/`) whose `Accept` header names `text/markdown` to that page's
   `index.md`. Workers static assets serve it as `text/markdown`. The rule changes only the
   path the Worker sees: the address and the query string stay the same, and nothing is
   redirected.

A path without a trailing slash is first redirected to the slash form by the asset handler, as
it is for HTML, and the rule applies to the follow-up request. The gallery
(`gallery.typeshade.dev`) is left out because its Worker generates every page at request time.
Examples published after a build exist only as Worker-generated HTML, so they have no
Markdown copy until the next build.

Run the converter's tests with `pnpm test:markdown`. To convert one build by hand:

```bash
node scripts/markdown-pages.mjs apps/typenn/dist --origin https://nn.typeshade.dev
```

## Zone rule

The rule is zone configuration, so CI does not deploy it. It has been live on the
`typeshade.dev` zone (Free plan) since 2026-12-01:

| Field | Value |
| --- | --- |
| Zone | `typeshade.dev`, `4973bd1b5758a62df53fb84c616986fb` |
| Phase | `http_request_transform` (URL Rewrite Rules) |
| Ruleset | `89b91c28c3774e02be73265b56b47c95`, the zone's entry point for that phase |
| Rule | `fd39a98360ff4bcd9534447cafb0a709`, ref `markdown_for_agents` |
| Expression | below |
| Path rewrite | dynamic: `concat(http.request.uri.path, "index.md")` |
| Query | preserved |

```txt
(http.host in {"typeshade.dev" "cv.typeshade.dev" "nn.typeshade.dev" "audio.typeshade.dev"}
 and any(http.request.headers["accept"][*] contains "text/markdown")
 and http.request.uri.path wildcard r"*/")
```

In the dashboard it is under **Rules** > **Overview**, named `Markdown for agents (typeshade/web
docs/markdown-for-agents.md)`. The API reads it with a token that can read the zone's Transform Rules:

```bash
curl -s "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/rulesets/phases/http_request_transform/entrypoint" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN"
```

To turn the rule off or on, `PATCH .../rulesets/<ruleset>/rules/<rule>` with the rule's fields
and `"enabled": false` or `true`. Writing the entry point itself with `PUT` replaces every rule
in the phase, so a `PUT` must include the rules already there.

The rewrite only works when a site has its `.md` copies. Before the rule was turned on it was
tested and then turned off, because the deployed builds had no copies yet and every Markdown
request got a 404. A new host in the rule needs the same order: deploy the copies first, then add
the host.

Cloudflare's own Markdown for Agents setting (Pro plan and above) converts HTML at the edge
instead. It is not needed with this rule, and it adds `Content-Signal: ai-train=yes` to a
converted response unless the origin sends its own header, which would contradict the
`ai-train=no` signal in the sites' robots.txt.

## Checking it

```bash
curl -sI -H "Accept: text/markdown" https://typeshade.dev/guide/quick-start/
```

The response should be `200` with `content-type: text/markdown`. The same request without the
header should return `text/html`. A copy is also reachable at its own address, for example
`https://typeshade.dev/guide/quick-start/index.md`.

Last checked on 2026-12-01 after the deploys of `6ea1eb3` (typeshade/web#65). Markdown requests
to typeshade.dev (`/`, `/ko/`, `/guide/quick-start/`), `cv.typeshade.dev/docs/`,
`nn.typeshade.dev/` and `audio.typeshade.dev/docs/vision/` returned `text/markdown`, including
with `Accept: text/markdown, text/html;q=0.9`. The same pages without the header returned HTML.
`gallery.typeshade.dev` returned HTML, as intended. A path without its slash answered `301` to
the slash form. The isitagentready.com scan reported `markdownNegotiation` as `pass`.
