// A check that is wired only into a workflow GitHub never runs is a check that never runs. The
// TypeShade site's browser checks lived in apps/typeshade/.github/workflows/deploy.yml after the
// move into this repository (2026-10-28); GitHub runs only the root .github/workflows/, so for a
// month nothing opened the Playground in a browser, and five broken examples reached
// typeshade.dev. This test reads the workflows as text and fails when that can happen again.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const read = (path) => readFileSync(join(ROOT, path), "utf8");
const yamlFiles = (dir) =>
  existsSync(join(ROOT, dir))
    ? readdirSync(join(ROOT, dir))
        .filter((name) => /\.ya?ml$/.test(name))
        .map((name) => `${dir}/${name}`)
    : [];

const ROOT_WORKFLOWS = yamlFiles(".github/workflows");
const ROOT_WORKFLOW_TEXT = ROOT_WORKFLOWS.map(read).join("\n");
/** The root workflows reach an app's scripts through the root package.json too: the `site` job
 *  runs `pnpm check:${{ matrix.site }}`, which is `pnpm --filter typeshade-site check:types`.
 *  A root script counts when a workflow names it, or names its prefix with a matrix value. */
const ROOT_SCRIPTS = JSON.parse(read("package.json")).scripts ?? {};
const ROOT_TEXT = [
  ROOT_WORKFLOW_TEXT,
  ...Object.entries(ROOT_SCRIPTS)
    .filter(([name]) => {
      const prefix = name.slice(0, name.indexOf(":") + 1);
      return (
        ROOT_WORKFLOW_TEXT.includes(name) ||
        (prefix !== "" && ROOT_WORKFLOW_TEXT.includes(`${prefix}\${{ matrix.`))
      );
    })
    .map(([, command]) => command),
].join("\n");

/** The steps of one job of a workflow, as text: from `  <job>:` to the next job at that indent. */
function jobText(workflow, job) {
  const lines = read(workflow).split("\n");
  const start = lines.findIndex((line) => line === `  ${job}:`);
  assert.notEqual(start, -1, `${workflow} has no job "${job}"`);
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => /^ {2}[A-Za-z0-9_-]+:\s*$/.test(line));
  return rest.slice(0, end === -1 ? undefined : end).join("\n");
}

/** The browser checks of typeshade.dev that must run in the required job `site (typeshade)`. */
const REQUIRED_IN_SITE_JOB = [
  "pnpm check:${{ matrix.site }}",
  "pnpm build:${{ matrix.site }}",
  "check-reference-notes.ts --dist",
  "qa:seo",
  "check:docs-navigation",
  "check:operation-models",
];

/** The browser checks that run in a job of their own, behind `TypeShade browser gate`. */
const REQUIRED_IN_GATED_JOB = {
  "typeshade-site-browser": "scripts/check-live.mjs",
  "typeshade-playground": "scripts/check-playground.mjs",
  "typeshade-function-demos": "scripts/check-function-demos.mjs",
  "typeshade-playground-floors": "check-playground.mjs --merge",
  "typeshade-projects": "scripts/check-projects.mjs",
};

/** Checks the legacy apps/*\/.github workflows ran that no root workflow runs yet. Each entry is
 *  a known gap with its reason. The list may only shrink: wiring one makes its entry stale, and
 *  the test below fails until the entry goes. A new gap fails the test until it is wired or
 *  listed here on purpose. */
const NOT_WIRED_YET = {};

/** The check scripts a legacy workflow of `app` runs: `bun run x` / `pnpm x` / `npm run x` with a
 *  check: or qa: name, and `node|bun scripts/check-*.{mjs,ts}`. Each comes back as the package
 *  script name when it has one, so it can be found under either spelling. */
function legacyChecks(app) {
  const pkg = JSON.parse(read(`${app}/package.json`));
  const scripts = pkg.scripts ?? {};
  const byFile = new Map();
  for (const [name, command] of Object.entries(scripts)) {
    const file = /\bscripts\/[\w./-]+\.(?:mjs|ts|mts|js)\b/.exec(command)?.[0];
    if (file && !byFile.has(file)) byFile.set(file, name);
  }
  const found = new Map();
  for (const workflow of yamlFiles(`${app}/.github/workflows`)) {
    for (const line of read(workflow).split("\n")) {
      if (!/^\s*(?:-\s*)?run:/.test(line)) continue;
      for (const m of line.matchAll(
        /\b(?:bun run|pnpm(?: run)?|npm run)\s+((?:check|qa):[\w:-]+)/g,
      ))
        found.set(m[1], {
          name: m[1],
          file: /scripts\/[\w./-]+/.exec(scripts[m[1]] ?? "")?.[0],
        });
      for (const m of line.matchAll(
        /\b(?:node|bun)\s+(scripts\/check-[\w.-]+\.(?:mjs|ts|mts))/g,
      )) {
        const name = byFile.get(m[1]) ?? m[1];
        if (!found.has(name)) found.set(name, { name, file: m[1] });
      }
    }
  }
  return [...found.values()];
}

const runsInRoot = ({ name, file }) =>
  ROOT_TEXT.includes(name) || (file !== undefined && ROOT_TEXT.includes(file));

test("the checks that need the build tree run in the required job site (typeshade)", () => {
  const site = jobText(".github/workflows/ci.yml", "site");
  for (const check of REQUIRED_IN_SITE_JOB)
    assert.ok(
      site.includes(check),
      `the site job of .github/workflows/ci.yml does not run ${check}`,
    );
});

test("the Playground and the function demos run in their own jobs, and the gate waits on both", () => {
  const ci = ".github/workflows/ci.yml";
  const gate = jobText(ci, "typeshade-browser-gate");
  const site = jobText(ci, "site");
  for (const [job, script] of Object.entries(REQUIRED_IN_GATED_JOB)) {
    const text = jobText(ci, job);
    assert.ok(text.includes(script), `${job} does not run ${script}`);
    if (job !== "typeshade-playground-floors")
      assert.ok(
        text.includes("name: site-typeshade"),
        `${job} does not take the built site`,
      );
    if (job === "typeshade-site-browser") {
      assert.ok(
        text.includes("check:null-values"),
        `${job} does not run check:null-values`,
      );
      assert.ok(
        text.includes("pnpm test:ui apps/typeshade/dist"),
        `${job} does not run test:ui`,
      );
    }
    assert.ok(
      !site.includes(script),
      `${script} still runs in the site job too`,
    );
    assert.ok(
      gate.includes(`needs.${job}.result`),
      `the gate does not read ${job}`,
    );
    assert.ok(gate.includes(job), `the gate does not wait on ${job}`);
  }
});

test("the sharded jobs run every part, and the Playground parts are merged against the floors", () => {
  const ci = ".github/workflows/ci.yml";
  const playground = jobText(ci, "typeshade-playground");
  assert.ok(
    playground.includes("shard: [1, 2, 3]") &&
      playground.includes("PLAYGROUND_SHARD: ${{ matrix.shard }}/3"),
  );
  const demos = jobText(ci, "typeshade-function-demos");
  assert.ok(
    demos.includes("shard: [1, 2, 3, 4]") &&
      demos.includes("FUNCTION_DEMOS_SHARD: ${{ matrix.shard }}/4"),
  );
  assert.ok(
    jobText(ci, "typeshade-playground-floors").includes("playground-report-*"),
  );
  const projects = jobText(ci, "typeshade-projects");
  assert.ok(
    projects.includes("part: ${{ fromJSON(needs.scope.outputs.projects) }}") &&
      projects.includes(
        'PROJECTS_SHARD="$PART" node scripts/check-projects.mjs',
      ),
  );
});

/** The gate's own shell step, run with the results the workflow would hand it. */
function gate(env) {
  const text = jobText(".github/workflows/ci.yml", "typeshade-browser-gate");
  const script = text
    .slice(text.indexOf("run: |") + "run: |".length)
    .replace(/^ {10}/gm, "");
  return spawnSync("bash", ["-e", "-c", script], {
    env: {
      PATH: process.env.PATH,
      SCOPE_RESULT: "success",
      SITES: '["typeshade"]',
      ...env,
    },
  }).status;
}
const results = (demos, projects, site = "success") => ({
  SITE_BROWSER_RESULT: site,
  BROWSER_RESULT: demos,
  PLAYGROUND_RESULT: demos,
  FLOORS_RESULT: demos,
  DEMOS_RESULT: demos,
  PROJECTS_RESULT: projects,
});

test("the gate takes a skipped job only where the change does not owe it", () => {
  const page = { DEMOS: "false", PROJECTS: "[]" };
  const site = { DEMOS: "true", PROJECTS: '["sample"]' };
  assert.equal(gate({ ...page, ...results("skipped", "skipped") }), 0);
  assert.equal(
    gate({ ...page, ...results("skipped", "skipped", "failure") }),
    1,
  );
  assert.equal(gate({ ...site, ...results("success", "success") }), 0);
  assert.equal(gate({ ...site, ...results("skipped", "success") }), 1);
  assert.equal(gate({ ...site, ...results("success", "skipped") }), 1);
  assert.equal(gate({ ...site, ...results("success", "failure") }), 1);
  // Outputs that never came owe everything.
  assert.equal(gate(results("skipped", "skipped")), 1);
});

test("every check a legacy app workflow ran runs in a root workflow, or is a listed gap", () => {
  const apps = readdirSync(join(ROOT, "apps")).map((name) => `apps/${name}`);
  const missing = [];
  const stale = [];
  for (const app of apps) {
    if (!existsSync(join(ROOT, app, "package.json"))) continue;
    const gaps = NOT_WIRED_YET[app] ?? {};
    const checks = legacyChecks(app);
    for (const check of checks) {
      if (runsInRoot(check)) {
        if (check.name in gaps)
          stale.push(
            `${app} ${check.name} runs now; remove it from NOT_WIRED_YET`,
          );
      } else if (!(check.name in gaps)) {
        missing.push(
          `${app}: ${check.name}${check.file ? ` (${check.file})` : ""}`,
        );
      }
    }
    for (const name of Object.keys(gaps))
      if (!checks.some((check) => check.name === name))
        stale.push(
          `${app} ${name} is in NOT_WIRED_YET, and no legacy workflow runs it`,
        );
  }
  assert.deepEqual(
    missing,
    [],
    `these checks ran only in an apps/*/.github workflow, which GitHub never runs:\n  ${missing.join("\n  ")}`,
  );
  assert.deepEqual(stale, [], stale.join("\n"));
});

test("the reader of a job finds a job that is there, and stops at the next one", () => {
  const site = jobText(".github/workflows/ci.yml", "site");
  assert.ok(site.includes("matrix"));
  assert.ok(!site.includes("\n  scope:"));
  assert.throws(
    () => jobText(".github/workflows/ci.yml", "no-such-job"),
    /no job/,
  );
});

test("TypeShade browser gate reports always and reads the browser matrix, not the links job", () => {
  const ci = ".github/workflows/ci.yml";
  const gate = jobText(ci, "typeshade-browser-gate");
  assert.ok(gate.includes("name: TypeShade browser gate"));
  assert.ok(gate.includes("if: always()"));
  assert.ok(/needs:\n\s+- scope\n\s+- typeshade-browser\n/.test(gate));
  assert.ok(!gate.includes("typeshade-links"));
  const browser = jobText(ci, "typeshade-browser");
  assert.ok(
    !browser.includes("links"),
    "the links check must stay out of the gated matrix",
  );
  assert.ok(jobText(ci, "typeshade-links").includes("qa:links"));
});
