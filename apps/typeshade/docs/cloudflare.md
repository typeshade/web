# typeshade.dev on Cloudflare

The site is two things with two clocks:

- **The build.** `bun run build` turns the pinned compiler into `dist/`: every page, every
  example with its still, its goldens and both languages' words, checked against each other. A
  mismatch stops it, which is what keeps a built page true, and it moves when the pin moves.
- **The example data.** `scripts/publish-examples.ts` reads the compiler's examples at its
  `main`, gives each the site's words where the dictionaries have them, and uploads a release to
  R2. It fails soft where the build fails hard, and it moves when the compiler does.

A Cloudflare Worker serves both from one origin, so an example merged upstream is on the site
within the hour, before the pin bump and the build that make it a built page. Both Workers only
read: since 2026-12-01 they take nothing from a visitor (The Workers only read, below). A second Worker
serves the gallery at its own address, `gallery.typeshade.dev`, from the same build and the
same data (The gallery, below).

## What serves what

| Path                                         | Served by                                                             |
| -------------------------------------------- | --------------------------------------------------------------------- |
| everything in `dist/`                        | Workers static assets; the Worker never runs                          |
| a retired route (`dist/_redirects`)          | Workers static assets: a 301 to the page that replaced it             |
| `/data/examples/`                            | the Worker: the current release's index (`ReleaseIndex`)              |
| `/data/examples/<id>/`                       | the Worker: one example with its file and its emitted text            |
| `/data/releases/`                            | the Worker: the releases D1 records, newest first                     |
| `/data/shares/<id>/`                         | the Worker: a share's page, views, and when it was made and opened    |
| `/data/gallery/`                             | the Worker: the approved entries                                      |
| `/gallery/`, `/playground/gallery/`, `/ko/…` | the Worker: a redirect to `gallery.typeshade.dev`                     |
| `/data/notice/`                              | the Worker: the notice over every page, or null                       |
| `/data/issue-images/<name>`                  | the Worker: an image an earlier issue shows, from R2                  |
| `/.well-known/api-catalog`                   | the Worker: the RFC 9727 catalog that points to `/openapi.json`       |
| `/openapi.json`                              | static: the OpenAPI description of the read-only `/data/` routes      |
| any other method than `GET` or `HEAD`        | the Worker: 405, the Workers only read                                |
| `/s/<id>/`                                   | the Worker: a redirect to the share's page at `#share=<id>`           |
| `/guide/examples/<id>/`, `/ko/...` built     | the static page, through the Worker                                   |
| `/guide/examples/<id>/`, `/ko/...` not built | the Worker: the template page, filled in from the release (see below) |

`wrangler.jsonc` binds three things to the Worker (`worker/index.ts`):

- `ASSETS`: `dist/`.
- `DATA`: the R2 bucket `typeshade-data`. A release is `releases/<release>/index.json` and
  `releases/<release>/examples/<id>.json`, shaped by `src/lib/example-data.ts`; the images the
  issues filed through the former issue dialog show are under `issue-images/`, and the gallery's
  stills under the keys `galleryStillKey` names.
- `DB`: the D1 database `typeshade`. `releases` is the history and
  `settings.current_release` names the release the Worker serves
  (`worker/migrations/0001_releases.sql`); `shares` holds the Playground's short links
  (`0002_shares.sql`), with how often each was opened (`0003_share_views.sql`); `submissions` is the gallery's
  entries (`0004_gallery.sql`); `notices` holds the notice over every page (`0005_notices.sql`);
  `issues` holds the issues the former dialog opened (`0006_issues.sql`). The Worker no longer
  writes `shares`, `submissions` or `issues`; it reads them, and the cron below deletes old
  shares.

## What a page does with the data

- **The gallery** (`/guide/examples/`) ends with a hidden section. `src/scripts/examples-runtime.ts`
  fetches the index and adds a tile for each `.shade.ts` example no tile on the page links to
  yet. A release published before the `fn()` registry left the site still lists the registry's
  examples; their pages redirect (`src/lib/retired-examples.mjs`), so they get no tile, and
  `scripts/publish-examples.ts` no longer publishes them.
- **An example's page.** The build also renders `/guide/examples/runtime-example/`, a template:
  `ExamplePage.astro` with the dictionary's stand-in words, both corpora's halves, `noindex`
  and out of the sitemap and the search index. For an example the build does not have, the
  Worker serves that page through `HTMLRewriter`: the title, the meta description, the
  canonical and alternate URLs, the heading, the line under it, the file, and either the
  Playground seeded with the file (a `.shade.ts` example) or the source and emitted tabs (an
  `fn()` example). The template itself answers 404.
- **The Playground** adds the release's `.shade.ts` examples it does not have to its picker, in
  a group of their own, so `#example=<id>` opens one.

- **Share** in the Playground writes the file and its options into the page's fragment and
  copies that long link, which carries the whole file and opens with no service at all. Until
  2026-12-01 Share also stored the link in D1 and copied a short link, `typeshade.dev/s/<id>/`;
  the Worker no longer stores new ones.
- **A short link opens by its id.** The short links made before then keep working. `/s/<id>/`
  redirects to the share's page at `#share=<id>`, and the Playground fetches the stored fragment
  from `/data/shares/<id>/` before it opens. The file never rides in the redirect: a large one
  once made a `Location` of 20 KB that did not open.
- **A short link's views.** Each open of `/s/<id>/` adds one to the share's `views` and sets
  `last_opened_at`, after the redirect is sent; the redirect is `no-store`, so a browser that
  opens it again is counted again. `/data/shares/<id>/` answers the count. A cron
  (`triggers.crons` in `wrangler.jsonc`, daily at 03:17 UTC) deletes the shares nobody has
  opened for a year (`SHARE_TTL_DAYS`); a link never opened counts from the day
  it was made. The shares most opened:

  ```bash
  bunx wrangler d1 execute typeshade --remote \
    --command "SELECT id, path, views, last_opened_at FROM shares ORDER BY views DESC LIMIT 20"
  ```

- **The gallery** (`gallery.typeshade.dev`, below) lists the approved entries. Readers no
  longer send entries in; a share in the gallery is never expired by the cron.

Without the Worker (`astro dev`, `astro preview`), `/data/` does not answer JSON
and every page shows what its build has.

A page filled in from the data compiles in the reader's browser with the compiler the build
pinned. A new example that needs a compiler change the pin does not have yet shows that
compiler's diagnostics until the pin moves. The emitted tabs of an `fn()` example are the
compiler's own goldens at the published commit, so they are right either way.

## The notice

A notice is one line under the header of every page, in the reader's language, changed with a
row in D1 and no build (`src/components/SiteNotice.astro`). The Worker serves the newest row
that is active and whose window holds the current time, and keeps that answer in the edge cache
for a minute, so a change shows within a minute. A reader who closes a notice does not see it
again in that browser; the next notice shows. Post one, with an optional link (a path on the site
or an `https://` address) and an optional window:

```bash
bunx wrangler d1 execute typeshade --remote --command \
  "INSERT INTO notices (text_en, text_ko, href, ends_at) VALUES ('TypeShade 0.1.0 is out.', 'TypeShade 0.1.0을 공개했습니다.', 'https://github.com/typeshade/typeshade/releases', '2026-10-31T00:00:00Z')"
```

Take it down, or list what is there:

```bash
bunx wrangler d1 execute typeshade --remote --command "UPDATE notices SET active = 0 WHERE active = 1"
bunx wrangler d1 execute typeshade --remote --command "SELECT id, text_en, href, starts_at, ends_at, active FROM notices ORDER BY id DESC"
```

## The gallery

`gallery.typeshade.dev` is a Worker of its own, `typeshade-gallery` (`wrangler.gallery.jsonc`,
`worker/gallery.ts`). It serves the same `dist/` and binds the same bucket and database, and it
runs before the assets on every request:

| Path                          | Served by                                                                 |
| ----------------------------- | ------------------------------------------------------------------------- |
| `/`, `/ko/`                   | the approved entries, each card opening it in the Playground; `?sort=`    |
| `/<id>/`, `/ko/<id>/`         | an entry's old page: a redirect to `typeshade.dev/s/<id>/`, where it runs |
| `/stills/<id>.webp`           | an approved entry's still, from R2 (`gallery/<id>`)                       |
| `/sitemap.xml`, `/robots.txt` | the gallery's own                                                         |
| a file of the build's         | the static asset, as the site serves it (the CSS, the scripts, the fonts) |
| anything else                 | a redirect to the same path on `typeshade.dev`                            |

The list is built as a template on the site, `/gallery/` in both languages
(`GalleryPage.astro`), with `noindex` and out of the sitemap and the search index. The site's
Worker redirects that route, and the gallery's old address `/playground/gallery/`, to
`gallery.typeshade.dev`. The gallery's Worker fills the template in with `HTMLRewriter` and
writes every link to the address it answers at: the gallery's route becomes its own path, and
every other link on the page goes to `typeshade.dev`. An entry's id is its share's. A card opens
the entry in the Playground through its short link, `typeshade.dev/s/<id>/`, where it runs.
There is no page per entry: an entry once had one, which only repeated the card and sent the
reader on to the Playground, and its address now redirects there. The views an entry shows are
the times it was opened through the short link.
The notice on the gallery's pages comes from the site (`/data/notice/` redirects there, with
CORS).

A still is a 640 by 360 picture of the entry's canvas, of at most 256 KB
(`src/lib/gallery-data.ts`), kept under `gallery/<id>` in the bucket with its type in
`submissions.thumbnail` (`worker/migrations/0007_gallery_pages.sql`). The Playground once sent
one with each submission; now only the job below makes them. An entry with no still shows a
panel in two colours from its id.
`gallery-setup.yml` (Actions > gallery-setup > Run workflow, task `stills`) gives every
approved entry without one a still. The job builds the site, and `scripts/gallery-stills.ts`
opens each share on that build in Chromium, at its page and fragment, photographs the canvas
and puts it in R2. It does not open `typeshade.dev`: Cloudflare answers a headless browser on a
CI runner with its challenge page ("Just a moment..."). No view is counted.

Deploying the gallery is the second step of `deploy.yml`'s `cloudflare` job
(`wrangler deploy -c wrangler.gallery.jsonc`). Its route makes `gallery.typeshade.dev` the
Worker's custom domain, which creates the DNS record and the certificate on the first deploy;
the API token's Workers Routes edit and DNS edit on the zone cover it.

## Changing an entry by hand

The review page is gone with the submissions (The Workers only read, below). The entries already
in the database stay, and the maintainer can still change them in D1. An entry shows on the
gallery when its status is `approved`, within a minute (its pages carry a minute of edge cache):

```bash
bunx wrangler d1 execute typeshade --remote --command \
  "SELECT share_id, title, author, status, created_at FROM submissions ORDER BY created_at DESC"
bunx wrangler d1 execute typeshade --remote --command \
  "UPDATE submissions SET status = 'rejected', reviewed_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE share_id = '<share_id>'"
```

## The Workers only read

Since 2026-12-01 the site's Worker and the gallery's take nothing from a visitor. The routes that
once wrote are gone from the code: `POST /data/shares/` (Share's short links),
`POST /data/gallery/` (gallery submissions and their stills), `/data/issues/` (the issue
dialog), `POST /data/benchmarks/records/` (benchmark records) and the gallery's review page,
`/review/`. A request with any method other than `GET` or `HEAD` under `/data/` answers 405.
TypeCV's collector at `cv.typeshade.dev/api/` stopped taking records the same day
(`apps/typecv/docs-overrides/lab-run-records.md`).

What the visitors once wrote stays readable: the short links open, the approved entries and
their stills show, and the images of the issues filed through the dialog are served at
`/data/issue-images/<name>`, where those issues show them from. The daily cron still deletes
the shares nobody opened for a year and the benchmark records past their expiry.

Two layers keep writes out:

- **The zone's WAF.** A custom rule on `typeshade.dev` blocks every method other than `GET`,
  `HEAD` and `OPTIONS` on `typeshade.dev`, `cv.typeshade.dev`, `nn.typeshade.dev` and
  `audio.typeshade.dev`, apart from `/cdn-cgi/`. It answers 403 at the edge, before a Worker
  runs, and it went in before the code that removes the routes was deployed.
- **The Workers.** The code has no write route left, and neither Worker has a `workers.dev`
  address or version preview URLs (`workers_dev` and `preview_urls` false), so nothing answers
  outside the zone's rules.

Since 2026-12-02 the zone also adds security headers to every response of `typeshade.dev`,
`gallery.typeshade.dev`, `nn.typeshade.dev`, `cv.typeshade.dev` and `audio.typeshade.dev`, the
Workers' own included: a response header transform rule sets `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin` and a
`Permissions-Policy` that turns off camera, microphone, geolocation and payment. The static files
also send `Content-Security-Policy: frame-ancestors 'none'` from each site's `public/_headers`;
the rule leaves CSP alone so a route's own policy (the issue images' `default-src 'none'`) stays.
HSTS (six months, without subdomains) is on for `typeshade.dev` and `typeshade.com` in the zones'
edge certificates settings.

"Report a problem" links go to GitHub's own new-issue form. Gallery stills are made only by
`gallery-setup.yml` (`scripts/gallery-stills.ts`), which builds the site, photographs each
approved entry without a still and puts it in R2.

## Headers

`public/_headers` sets the cache the static assets get: a year, immutable, for the files whose
names carry their content hash (`/_astro/`, Pagefind's fragments and index), and a week for the
fonts. Everything else keeps the asset handler's default, `max-age=0, must-revalidate`, so a
page is never older than the last deploy.

It also gives the home pages, `/` and `/ko/`, a `Link` header for agent discovery (RFC 8288,
RFC 9727 section 3). The header points to `/.well-known/api-catalog`, `/openapi.json`, this
file's "What serves what" table on GitHub, `/llms.txt` and the page's Markdown copy.

## The compiler's wasm build

A static asset is 25 MiB at most. TypeScript's `tsc.wasm` is 53.7 MB, so the build ships it with
gzip, as `/_astro/tsc.wasm.<hash>.gz` of about 13.5 MB (`scripts/compiler-wasm.mjs`). The browser
unpacks it in a worker (`src/scripts/compiler-start.ts`). It works in the same way if a server
names the gzip encoding and the browser unpacks the file first. The name carries the content hash,
so a reader downloads it once for each TypeScript version. `scripts/check-asset-sizes.mjs` ends the
build when a file is over the limit. `vendor/package.json` names the TypeScript of the pinned
compiler, and the build stops when a pin move leaves it behind.

## Publishing a release

`.github/workflows/publish-examples.yml` runs at :23 and :53 every hour, on
`repository_dispatch: compiler-updated`, and by hand (Actions > publish-examples > Run
workflow, with a compiler ref). By hand, from a checkout with the Cloudflare variables set:

```bash
git -C vendor/shader-dsl fetch origin main && git -C vendor/shader-dsl checkout FETCH_HEAD
bun scripts/publish-examples.ts read      # the examples, at the compiler's main
git submodule update vendor/shader-dsl
bun scripts/publish-examples.ts words     # the site's words and page meta, at the pin
bun scripts/publish-examples.ts upload    # R2, then settings.current_release in D1
```

`read` finds the examples the way the build does, through `src/lib/example-index.ts`: each
directory of `examples/gallery/` and `examples/path/`, with its `<id>.shade.ts` and its
`example.json`. If it finds no examples, it stops and uploads nothing. An empty release would
empty the Worker's pages, and an empty read means the compiler's layout has moved again. The
releases from compiler `3b3e9367d48a` (2026-11-24) to 2026-12-01 were empty for this reason:
the compiler had moved its examples into those directories, and `read` still looked for
`examples/*.shade.ts`.

A release is named `<compiler commit>-<site commit>`, so a run whose two commits have not moved
uploads nothing (`--force` uploads anyway). To go back to an earlier release:

```bash
bunx wrangler d1 execute typeshade --remote \
  --command "UPDATE settings SET value = '<release>' WHERE key = 'current_release'"
```

The Worker reads the pointer at most once a minute, and `/data/` answers carry a minute of
edge cache.

## Deploying

`deploy.yml`'s `cloudflare` job deploys `dist/` and the Worker on every push to `main`
(`wrangler d1 migrations apply`, then `wrangler deploy`), and `cloudflare-preview` uploads a
version of each pull request under a preview URL of its own (the job summary has it).

The jobs need one secret, `CLOUDFLARE_API_TOKEN`: the account is `account_id` in
`wrangler.jsonc`, and the publisher reaches R2 and D1 through the same API wrangler does. It is
an organization secret of `typeshade` shared with this repository (Organization settings >
Secrets and variables > Actions); a repository secret of the same name would do as well.

The API token needs: Workers Scripts edit, Workers R2 Storage edit, D1 edit, and, for the
domain, Workers Routes edit and DNS edit on the `typeshade.dev` zone.

## The domain

`typeshade.dev` is the Worker's custom domain (Workers > typeshade-site > Settings > Domains &
Routes). It moved from GitHub Pages on 2026-09-28: the A and AAAA records that pointed at
GitHub Pages were removed and the custom domain attached in their place. The
`_github-pages-challenge-typeshade` TXT record stays, since it keeps the domain verified to the
organization on GitHub.

The Worker has no `workers.dev` address of its own (`workers_dev: false` in `wrangler.jsonc`),
so no second copy of the site answers outside the domain, and `preview_urls: false` keeps
version preview URLs off for the same reason. Pull request previews run as Workers of their own
(`preview.yml`, `scripts/deploy-preview-config.mjs`).

## Locally

```bash
bun run build
bunx wrangler d1 migrations apply typeshade --local
bunx wrangler dev          # http://localhost:8787, with a local D1 and R2
```

The gallery runs beside it with `bunx wrangler dev -c wrangler.gallery.jsonc --port 8788`, on
the same local database.

`wrangler dev` starts with an empty local bucket and database; put a release in them with
`wrangler r2 object put --local` and `wrangler d1 execute --local`, or run it with `--remote`
against the real ones.

## Performance records

The benchmark page runs in the reader's browser and offers its results as a download; it sends
nothing. Until 2026-12-01 a reader could also send a consented record, which the Worker stored
in `DB` (`0008_benchmarks.sql`). The Worker no longer takes records, and the daily cron deletes
the stored ones and their rate entries as they expire. Maintainers read what is left through
authenticated Wrangler D1 access ([benchmarks.md](benchmarks.md)).
