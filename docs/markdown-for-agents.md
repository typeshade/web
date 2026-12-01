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

The rule is zone configuration and is not deployed by CI. URL rewrite rules are available on
every Cloudflare plan, including Free. Create it once in the dashboard under **Rules** >
**Overview** > **Create rule** > **URL Rewrite Rule**:

- **Rule name:** `Markdown for agents`
- **Custom filter expression:**

  ```txt
  (http.host in {"typeshade.dev" "cv.typeshade.dev" "nn.typeshade.dev" "audio.typeshade.dev"}
   and any(http.request.headers["accept"][*] contains "text/markdown")
   and http.request.uri.path wildcard r"*/")
  ```

- **Path:** Rewrite to, **Dynamic**: `concat(http.request.uri.path, "index.md")`
- **Query:** Preserve

Or with the API, using a token that can edit the zone's Transform Rules. This replaces the
whole `http_request_transform` entry point, so first read it
(`GET .../rulesets/phases/http_request_transform/entrypoint`) and include any rules that are
already there:

```bash
curl -X PUT "https://api.cloudflare.com/client/v4/zones/$ZONE_ID/rulesets/phases/http_request_transform/entrypoint" \
  -H "Authorization: Bearer $CLOUDFLARE_API_TOKEN" \
  -H "Content-Type: application/json" \
  --data '{
    "rules": [
      {
        "description": "Markdown for agents",
        "expression": "(http.host in {\"typeshade.dev\" \"cv.typeshade.dev\" \"nn.typeshade.dev\" \"audio.typeshade.dev\"} and any(http.request.headers[\"accept\"][*] contains \"text/markdown\") and http.request.uri.path wildcard r\"*/\")",
        "action": "rewrite",
        "action_parameters": {
          "uri": { "path": { "expression": "concat(http.request.uri.path, \"index.md\")" } }
        }
      }
    ]
  }'
```

Cloudflare's own Markdown for Agents setting (Pro plan and above) converts HTML at the edge
instead. It is not needed with this rule, and it adds `Content-Signal: ai-train=yes` to a
converted response unless the origin sends its own header, which would contradict the
`ai-train=no` signal in the sites' robots.txt.

## Checking it

Once a build with the copies is deployed and the rule is active:

```bash
curl -sI -H "Accept: text/markdown" https://typeshade.dev/guide/quick-start/
```

The response should be `200` with `content-type: text/markdown`. The same request without the
header should still return `text/html`. Before the rule exists, the copy is reachable at its own
address, for example `https://typeshade.dev/guide/quick-start/index.md`.
