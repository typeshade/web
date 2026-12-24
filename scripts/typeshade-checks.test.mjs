import { test } from "node:test";
import assert from "node:assert/strict";
import { checks, PARTS, SAMPLE } from "./typeshade-checks.mjs";

const NONE = { demos: false, projects: [] };

test("the pictures and the home page owe no demo and no project", () =>
  assert.deepEqual(
    checks([
      "apps/typeshade/src/pictures/ilwol/run.ts",
      "apps/typeshade/src/components/home/Pictures.astro",
      "apps/typeshade/src/pages/ko/index.astro",
      "apps/typeshade/DESIGN.md",
    ]),
    NONE,
  ));
test("another site and the root documents owe nothing here", () =>
  assert.deepEqual(
    checks([
      "apps/typecv/src/pages/index.astro",
      "sources/typeaudio",
      "README.md",
    ]),
    NONE,
  ));
test("a new compiler pin owes the whole picker", () =>
  assert.deepEqual(
    checks(["apps/typeshade/vendor/shader-dsl", "apps/typeshade/DESIGN.md"]),
    { demos: true, projects: PARTS },
  ));
for (const path of [
  "apps/typeshade/src/lib/project-export.ts",
  "apps/typeshade/src/scripts/playground.ts",
  "apps/typeshade/src/components/SiteHeader.astro",
  "apps/typeshade/content/guide/start.md",
  "apps/typeshade/some-new-directory/file.ts",
  "packages/ui/styles/tokens.css",
  "pnpm-lock.yaml",
  ".github/workflows/ci.yml",
])
  test(`${path} owes the demos and the sample`, () =>
    assert.deepEqual(checks([path]), { demos: true, projects: SAMPLE }));
test("one page beside one other file owes what the other file owes", () =>
  assert.deepEqual(
    checks([
      "apps/typeshade/src/pictures/view.ts",
      "apps/typeshade/src/scripts/playground.ts",
    ]),
    { demos: true, projects: SAMPLE },
  ));
