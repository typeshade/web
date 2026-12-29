/**
 * TypeShade syntax shared by TypeScript and the docs' `gpu-types` code fences.
 */

/**
 * The attributes TypeShade reads, as the pinned compiler lists them: its stage decorators and
 * its parameter and field attributes (DECORATOR_NAMES in
 * vendor/shader-dsl/src/language-service/completions/decorator-names.ts).
 * scripts/check-code-colours.ts fails the build when the two lists differ.
 */
export const TYPESHADE_ATTRIBUTES = [
  'vertex',
  'fragment',
  'compute',
  'workgroup_size',
  'builtin',
  'location',
  'interpolate',
  'invariant',
  'blend_src',
  'pure',
];

const typeshadePatterns = [
  { name: 'keyword.control.typeshade.directive', match: '"use typeshade"|\'use typeshade\'' },
  { name: 'storage.type.typeshade.resource', match: '\\b(?:uniform|storage|array)\\b' },
  {
    name: 'support.type.typeshade.gpu',
    match:
      '\\b(?:f(?:16|32|64)|i(?:8|16|32|64)|u(?:8|16|32|64)|vec[234](?:[fiu]|f16|f32|f64|i8|i16|i32|i64|u8|u16|u32|u64)?|mat[234](?:x[234])?|bool)\\b',
  },
  { name: 'storage.modifier.typeshade.declare', match: '\\bdeclare\\b(?=\\s+(?:const|let)\\b)' },
];

/**
 * Colours a TypeShade attribute name the way TypeScript's grammar colours a called decorator.
 * The grammar reads `@workgroup_size(64)` as a call and gives `workgroup_size` the function
 * colour, but it reads a bare `@fragment` as a variable, which the themes leave plain. The
 * injection gives the name after `@` the function scope inside the grammar's own decorator
 * scope, so the `@`, the arguments, comments and strings keep their colours.
 *
 * Shiki applies an injection only to the grammars its `injectTo` names. The object has no `id`:
 * vscode-textmate reads `id` on an injection as a compiled rule id and fails on a string.
 */
export const typeshadeInjection = {
  name: 'typeshade-attributes',
  scopeName: 'source.typeshade.attributes',
  injectTo: ['source.ts', 'source.tsx', 'source.gpu-types'],
  injectionSelector: 'L:meta.decorator.ts, L:meta.decorator.tsx',
  patterns: [
    {
      name: 'entity.name.function.decorator.typeshade',
      match: `(?<=@)(?:${TYPESHADE_ATTRIBUTES.join('|')})(?![\\w$])`,
    },
  ],
};

/**
 * Standalone grammar for GPU Types code fences. TypeScript's patterns come first and match every
 * word the patterns after them name, so a `gpu-types` block is coloured as TypeScript.
 */
export const gpuTypesSyntax = {
  id: 'gpu-types',
  name: 'GPU Types',
  scopeName: 'source.gpu-types',
  aliases: ['gpu', 'gputypes', 'gpu-types', 'types-gpu'],
  patterns: [{ include: 'source.ts' }, ...typeshadePatterns],
};

export default typeshadeInjection;
