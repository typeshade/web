// The code blocks colour a TypeShade attribute (`@fragment`, `@compute`, `@location(0)`) the
// way they colour `@workgroup_size(64)`: the `@` in the plain text colour and the name in the
// function colour, in the light and the dark theme. TypeScript's grammar colours only a
// decorator that is called, so a bare `@fragment` gets its colour from the TypeShade injection
// (src/lib/typeshade-syntax.mjs). That injection once loaded without effect for months, and the
// build stayed green. This check renders samples through the site's Expressive Code options
// (ec.config.mjs) and fails when:
//
// - the attribute list of the grammar differs from the compiler's (DECORATOR_NAMES of the
//   pinned compiler, the names its editor support offers after `@`);
// - an attribute name in a `ts`, `typescript`, `tsx` or `gpu-types` block does not take the
//   colours of `workgroup_size` in `@workgroup_size(64)`;
// - any other token changes colour against the same block without the injection, including a
//   name that only starts like an attribute and one in a comment or a string.
import { ExpressiveCode, loadShikiTheme } from 'expressive-code';
import type { Element, ElementContent } from 'expressive-code/hast';
import ecConfig from '../ec.config.mjs';
import {
  TYPESHADE_ATTRIBUTES,
  gpuTypesSyntax,
  typeshadeInjection,
} from '../src/lib/typeshade-syntax.mjs';
import { DECORATOR_NAMES } from '../vendor/shader-dsl/src/language-service/completions/decorator-names.ts';

const failures: string[] = [];

// 1. The names come from the pinned compiler.
const ours = [...TYPESHADE_ATTRIBUTES].sort();
const compiler = [...DECORATOR_NAMES].sort();
if (ours.join() !== compiler.join()) {
  const missing = compiler.filter((n) => !ours.includes(n));
  const extra = ours.filter((n) => !compiler.includes(n));
  failures.push(
    "TYPESHADE_ATTRIBUTES in src/lib/typeshade-syntax.mjs differs from the compiler's " +
      'DECORATOR_NAMES (vendor/shader-dsl/src/language-service/completions/decorator-names.ts).' +
      (missing.length ? `\n  missing: ${missing.map((n) => `@${n}`).join(', ')}` : '') +
      (extra.length ? `\n  not in the compiler: ${extra.map((n) => `@${n}`).join(', ')}` : ''),
  );
}

// 2. Render the samples with the site's options, and with the same options minus the injection.
// Astro's integration loads the themes ec.config.mjs names; the engine takes them loaded.
const { shiki, themes, ...rest } = ecConfig as {
  shiki: { langs: unknown[] };
  themes: string[];
} & Record<string, unknown>;
const options = {
  ...rest,
  themes: await Promise.all(themes.map((t) => loadShikiTheme(t as never))),
};
const site = new ExpressiveCode({ ...options, shiki } as never);
const plain = new ExpressiveCode({
  ...options,
  shiki: { ...shiki, langs: shiki.langs.filter((l) => l !== typeshadeInjection) },
} as never);
if (!shiki.langs.includes(typeshadeInjection) || !shiki.langs.includes(gpuTypesSyntax)) {
  failures.push('ec.config.mjs no longer passes gpuTypesSyntax and typeshadeInjection to Shiki.');
}

/** Every attribute, bare and called, on the sites the compiler reads it from. */
const SAMPLE = `"use typeshade";
// @fragment in a comment stays a comment.
const label = "@vertex in a string stays a string"; /* @compute in a block comment */
@fragment
export function shade(@location(0) uv: vec2f, @builtin(position) p: vec4f): vec4f {
  return vec4f(uv, 0.0, 1.0);
}
@compute @workgroup_size(64)
export function step(xs: array<f32>): void {}
@compute([8, 8]) export function tile(xs: array<f32>): void {}
@vertex export function lift(): vec4f { return vec4f(0.0); }
class VsOut {
  @invariant @builtin(position) pos!: vec4f;
  @interpolate(flat) @location(1) id!: u32;
  @blend_src(0) a!: vec4f;
}
@fragmentation export function notAnAttribute(): void {}
`;

type Run = { text: string; style: string };

/** The text of a rendered block as runs of one style each, line by line. */
function runs(node: ElementContent | Element, style = '', out: Run[] = []): Run[] {
  if (node.type === 'text') {
    out.push({ text: node.value, style });
    return out;
  }
  if (node.type !== 'element') return out;
  const own = typeof node.properties?.style === 'string' ? node.properties.style : '';
  const cls = node.properties?.className;
  if (Array.isArray(cls) && cls.includes('ec-line') && out.length)
    out.push({ text: '\n', style: '' });
  for (const child of node.children) runs(child, own || style, out);
  return out;
}

async function render(ec: ExpressiveCode, language: string): Promise<Run[]> {
  const { renderedGroupAst } = await ec.render({ code: SAMPLE, language });
  const pre = findPre(renderedGroupAst as Element);
  if (!pre) throw new Error(`no <pre> rendered for ${language}`);
  return runs(pre);
}

function findPre(node: Element): Element | undefined {
  if (node.tagName === 'pre') return node;
  for (const child of node.children ?? [])
    if (child.type === 'element') {
      const found = findPre(child);
      if (found) return found;
    }
  return undefined;
}

/** Split the runs at the characters so two renderings compare position by position. */
const chars = (rs: Run[]) => rs.flatMap((r) => [...r.text].map((c) => ({ c, style: r.style })));

/** The colour of the name that follows `@name` on the given line, as rendered. */
function styleOf(rs: Run[], lineStart: string, name: string): string | undefined {
  const text = rs.map((r) => r.text).join('');
  const at = text.indexOf(`\n${lineStart}`);
  if (at < 0) return undefined;
  const i = text.indexOf(`@${name}`, at) + 1;
  return chars(rs)[i]?.style;
}

const attributeAt = new RegExp(`(?<=@)(?:${TYPESHADE_ATTRIBUTES.join('|')})(?![\\w$])`, 'g');

for (const language of ['ts', 'typescript', 'tsx', 'gpu-types']) {
  const withInjection = await render(site, language);
  const without = await render(plain, language);
  // The reference is TypeScript's own colour for a called decorator, read without the injection.
  const reference = styleOf(without, '@compute @workgroup_size', 'workgroup_size');
  if (!reference || !/--0:#[0-9A-F]{6}/i.test(reference) || !/--1:#[0-9A-F]{6}/i.test(reference)) {
    failures.push(
      `${language}: \`workgroup_size\` in @workgroup_size(64) has no light and dark colour.`,
    );
    continue;
  }
  // Every attribute name takes the reference colours.
  const text = withInjection.map((r) => r.text).join('');
  const a = chars(withInjection);
  const b = chars(without);
  const expected = new Set<number>();
  // Comments and strings are excluded: only names after `@` in code are attributes.
  const lines = text.split('\n');
  let offset = 0;
  for (const line of lines) {
    // Comments and strings are blanked: only names after `@` in code are attributes.
    const code = line.replace(/\/\/.*$|\/\*.*?\*\/|"[^"]*"|'[^']*'|`[^`]*`/g, (m) =>
      ' '.repeat(m.length),
    );
    for (const m of code.matchAll(attributeAt)) {
      for (let k = 0; k < m[0].length; k++) expected.add(offset + m.index! + k);
      const got = a[offset + m.index!]?.style;
      if (got !== reference)
        failures.push(
          `${language}: \`${m[0]}\` in "${line.trim()}" is ${got || 'plain text'}, ` +
            `not the colours of workgroup_size (${reference}).`,
        );
    }
    offset += line.length + 1;
  }
  // Nothing else changes colour.
  if (a.length !== b.length) {
    failures.push(`${language}: the injection changed the text of the block.`);
    continue;
  }
  for (let i = 0; i < a.length; i++) {
    if (expected.has(i) || a[i].style === b[i].style || /\s/.test(a[i].c)) continue;
    const lineNo = text.slice(0, i).split('\n').length;
    failures.push(
      `${language}: line ${lineNo} "${lines[lineNo - 1].trim()}": "${a[i].c}" changed from ` +
        `${b[i].style || 'plain'} to ${a[i].style || 'plain'}; only attribute names may change.`,
    );
    break;
  }
}

if (failures.length) {
  console.error(`check-code-colours: ${failures.length} failure(s)\n\n${failures.join('\n\n')}`);
  process.exit(1);
}
console.log(
  `check-code-colours: ${TYPESHADE_ATTRIBUTES.length} attributes match the compiler; ` +
    'ts, typescript, tsx and gpu-types colour them as @workgroup_size, and nothing else changes.',
);
