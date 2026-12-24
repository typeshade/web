// The compiler inside the pages' own build. Astro bundles what a page imports into chunks under
// dist/ and runs them on Node to write the HTML. The compiler starts TypeScript 7.1's native
// program there, which TypeScript looks for beside its own files, and the compiler looks for
// TypeScript beside its own. A chunk is beside neither: from dist/ the name `typescript` even
// finds the site's 5.9.3. So in the server's chunks these modules keep the address of the file
// they were written in.
import { pathToFileURL } from 'node:url';

const FINDS_FILES =
  /\/node_modules\/typescript\/(dist|lib)\/|\/vendor\/shader-dsl\/src\/compiler\/ts\/program\//;

export function compilerOnNode() {
  return {
    name: 'typeshade:compiler-on-node',
    apply: 'build',
    applyToEnvironment: (environment) => environment.config.consumer === 'server',
    resolveImportMeta(property, { moduleId }) {
      if (property !== 'url' || !FINDS_FILES.test(moduleId)) return null;
      return JSON.stringify(pathToFileURL(moduleId).href);
    },
  };
}
