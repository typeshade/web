// How the reference reads the TSDoc of the compiler's declarations (compiler change 0201):
// the tags, the link to a page that is not built, and the pages' entries at this pin.
// Run from apps/typeshade: bun test scripts/declaration-docs.test.ts
import { expect, test } from 'bun:test';
import ts from 'typescript';
import {
  checkReferenceLinks,
  declarationDocs,
  markdownBlocks,
} from '../src/lib/declaration-docs.ts';
import { languageEntries, languageEntry } from '../src/lib/language-reference.ts';

const parse = (text: string): ts.SourceFile =>
  ts.createSourceFile('shade.d.ts', text, ts.ScriptTarget.ES2022, true);

const DECLARED = `/**
 * Blends.
 *
 * @typeParam V The vector type.
 * @param a The first value. WGSL names
 * it \`e1\`.
 * @returns The blend.
 * @remarks WGSL specification, § \`mix\`:
 *
 * * one item
 *   that goes on
 * * See [§
 * blending](https://gpuweb.github.io/gpuweb/wgsl/#blending).
 * @example
 * \`\`\`ts
 * const c = mix(a, a);
 * \`\`\`
 * @see {@link https://gpuweb.github.io/gpuweb/wgsl/#mix-float-builtin | WGSL specification}
 * @see {@link https://typeshade.dev/reference/functions/mix/ | TypeShade reference}
 */
declare function mix<V>(a: V): V
`;

test('the tags of a declaration', () => {
  const source = parse(DECLARED);
  const docs = declarationDocs(source.statements[0]!, source);
  expect(docs.params.get('a')).toBe('The first value. WGSL names it `e1`.');
  expect(docs.typeParams.get('V')).toBe('The vector type.');
  expect(docs.returns).toBe('The blend.');
  expect(docs.examples).toEqual(['const c = mix(a, a);']);
  expect(docs.see).toEqual([
    { url: 'https://gpuweb.github.io/gpuweb/wgsl/#mix-float-builtin', text: 'WGSL specification' },
    { url: 'https://typeshade.dev/reference/functions/mix/', text: 'TypeShade reference' },
  ]);
  const blocks = markdownBlocks(docs.remarks);
  expect(blocks.map((b) => b.kind)).toEqual(['p', 'ul']);
  expect(blocks[1]).toEqual({
    kind: 'ul',
    items: [
      [{ kind: 'text', value: 'one item that goes on' }],
      [
        { kind: 'text', value: 'See ' },
        {
          kind: 'link',
          value: '§ blending',
          href: 'https://gpuweb.github.io/gpuweb/wgsl/#blending',
        },
        { kind: 'text', value: '.' },
      ],
    ],
  });
});

test('a link to a reference page that is not built names the declaration', () => {
  const source = parse(DECLARED);
  expect(() => checkReferenceLinks(source, new Set(['/reference/functions/mix/']))).not.toThrow();
  expect(() => checkReferenceLinks(source, new Set())).toThrow(
    "'mix' links https://typeshade.dev/reference/functions/mix/",
  );
});

test('a member of an interface is named too', () => {
  const source = parse(
    'interface MathObject {\n  /** @see {@link https://typeshade.dev/reference/math/nope/ | x} */\n  nope(): void\n}\n',
  );
  expect(() => checkReferenceLinks(source, new Set())).toThrow("'nope' links");
});

test('a fence in a @remarks is refused, not run together', () => {
  expect(() => markdownBlocks('a\n\n```wgsl\nfn f() {}\n```')).toThrow('@remarks');
});

test('an entry carries what its declarations say', () => {
  const mix = languageEntry('function', 'mix');
  expect(mix.parameters.map((p) => p.name)).toEqual(['a', 'b', 't']);
  for (const p of mix.parameters) expect(p.docs.length).toBeGreaterThan(0);
  expect(mix.returnDocs.length).toBeGreaterThan(0);
  expect(mix.remarks[0]).toStartWith('WGSL specification, § `mix`');
  expect(mix.see.map((l) => l.text)).toEqual(['WGSL specification']);
  expect(languageEntry('function', 'textureSample').examples).toHaveLength(1);
  expect(languageEntry('math', 'max').see.map((l) => l.text)).toContain('ECMAScript (MDN)');
});

test('no parameter is named for its position and every @remarks reads', () => {
  for (const entry of languageEntries()) {
    expect(entry.parameters.filter((p) => /^a\d+$/.test(p.name))).toEqual([]);
    for (const remarks of entry.remarks) expect(markdownBlocks(remarks).length).toBeGreaterThan(0);
  }
});
