// Which of typeshade.dev's slow browser checks a change owes. The compiler's own repository
// holds the compiler to its pictures (its compile, render and journey gates), so this site
// checks what is its own:
//
//   demos     the Playground, the function demos and the labs. Every change owes them but one
//             that touches only the pages in PAGES_ONLY, which none of those load.
//   projects  the examples downloaded as projects (check-projects.mjs). A new compiler pin owes
//             the whole picker, in parts. Any other change that owes `demos` owes the sample:
//             one example for each kind of project the Download writes.
//
// A path this file does not know owes the checks, so a new directory is never skipped by
// default.
import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const SITE = "apps/typeshade/";
const COMPILER = `${SITE}vendor/`;
const PAGES_ONLY =
  /^(src\/pictures\/|src\/components\/home\/|src\/pages\/(ko\/)?index\.astro$|[^/]+\.md$)/;
const OTHER = /^(apps|sources)\/(?!typeshade\/|typeshade$)|^[^/]+\.md$|^docs\//;

export const PARTS = ["1/4", "2/4", "3/4", "4/4"];
export const SAMPLE = ["sample"];

export function checks(paths) {
  const owed = paths.filter(
    (path) =>
      !OTHER.test(path) &&
      !(path.startsWith(SITE) && PAGES_ONLY.test(path.slice(SITE.length))),
  );
  if (owed.length === 0) return { demos: false, projects: [] };
  const pin = owed.some((path) => path.startsWith(COMPILER));
  return { demos: true, projects: pin ? PARTS : SAMPLE };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [base, head = "HEAD"] = process.argv.slice(2);
  // Without a base (a manual run) nothing says what changed, so everything runs.
  const { demos, projects } = base
    ? checks(
        execFileSync(
          "git",
          ["diff", "--name-only", "--no-renames", base, head],
          { encoding: "utf8" },
        )
          .trim()
          .split("\n")
          .filter(Boolean),
      )
    : { demos: true, projects: PARTS };
  const text = `demos=${demos}\nprojects=${JSON.stringify(projects)}\n`;
  process.stdout.write(text);
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, text);
}
