// The TSDoc of the ambient declarations, as the reference pages read it (compiler change 0201):
// `@param`, `@typeParam`, `@returns`, `@remarks`, `@example` and `@see`. The compiler writes a
// `@param` with no hyphen after the name. Nothing here imports the compiler, so a test hands
// each function a declaration file of its own (scripts/declaration-docs.test.ts).
import ts from 'typescript';

export interface DeclarationLink {
  readonly url: string;
  readonly text: string;
}

/** What one declaration's TSDoc says. A tag the declaration does not carry is empty. */
export interface DeclarationDocs {
  readonly params: ReadonlyMap<string, string>;
  readonly typeParams: ReadonlyMap<string, string>;
  readonly returns: string;
  /** Markdown, as `markdownBlocks` reads it. */
  readonly remarks: string;
  /** The code of each `@example`, without its fence. */
  readonly examples: readonly string[];
  readonly see: readonly DeclarationLink[];
}

const oneLine = (text: string): string => text.replace(/\s+/g, ' ').trim();

/** The lines of a tag's source text without the comment's margin. */
const unmargined = (text: string): string => text.replace(/\n[ \t]*\*(?!\/) ?/g, '\n');

const LINK = /\{@link(?:code|plain)?\s+([^\s|}]+)\s*\|?\s*([^}]*)\}|(https?:\/\/[^\s}|]+)/g;

export function declarationDocs(node: ts.Node, source: ts.SourceFile): DeclarationDocs {
  const params = new Map<string, string>();
  const typeParams = new Map<string, string>();
  const examples: string[] = [];
  const see: DeclarationLink[] = [];
  let returns = '';
  let remarks = '';
  for (const tag of ts.getJSDocTags(node)) {
    const comment = (ts.getTextOfJSDocComment(tag.comment) ?? '').trim();
    switch (tag.tagName.text) {
      case 'param':
        if (ts.isJSDocParameterTag(tag)) params.set(tag.name.getText(source), oneLine(comment));
        break;
      case 'typeParam': {
        // TypeScript has no tag of this name, so the parameter's name opens the comment.
        const [, name, text] = /^(\S+)\s+([\s\S]*)$/.exec(comment) ?? [];
        if (name && text) typeParams.set(name, oneLine(text));
        break;
      }
      case 'returns':
        returns = oneLine(comment);
        break;
      case 'remarks':
        remarks = comment;
        break;
      case 'example': {
        const fenced = /^```[a-z]*\n([\s\S]*?)\n```$/.exec(comment);
        examples.push(fenced ? fenced[1]! : comment);
        break;
      }
      case 'see':
        // Read off the source text: TypeScript takes the first word of a `@see` for a name.
        for (const m of oneLine(unmargined(tag.getText(source))).matchAll(LINK)) {
          const url = m[1] ?? m[3]!;
          see.push({ url, text: m[2]?.trim() || url });
        }
        break;
    }
  }
  return { params, typeParams, returns, remarks, examples, see };
}

const REFERENCE_LINK = /https?:\/\/typeshade\.dev(\/reference\/[^\s}|)#]*)/g;

const declarationName = (node: ts.Node): string => {
  if (ts.isVariableStatement(node))
    return node.declarationList.declarations.map((d) => d.name.getText()).join(', ');
  const name = (node as { name?: ts.Node }).name;
  return name ? name.getText() : ts.SyntaxKind[node.kind]!;
};

/** Stops the build on a link of a declaration's TSDoc to a reference page that is not built,
 *  naming the declaration and the link. `pages` holds the paths that are, each with its
 *  trailing slash. */
export function checkReferenceLinks(source: ts.SourceFile, pages: ReadonlySet<string>): void {
  const missing = new Set<string>();
  const visit = (node: ts.Node): void => {
    for (const doc of ts.getJSDocCommentsAndTags(node))
      for (const m of doc.getText(source).matchAll(REFERENCE_LINK))
        if (!pages.has(m[1]!)) missing.add(`'${declarationName(node)}' links ${m[0]}`);
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (missing.size > 0)
    throw new Error(
      `[language-reference] a declaration links a reference page that is not built: ${[...missing].join('; ')}`,
    );
}

export type Span =
  | { readonly kind: 'text'; readonly value: string }
  | { readonly kind: 'code'; readonly value: string }
  | { readonly kind: 'link'; readonly value: string; readonly href: string };

export type Block =
  | { readonly kind: 'p'; readonly spans: readonly Span[] }
  | { readonly kind: 'ul' | 'ol'; readonly items: readonly (readonly Span[])[] };

/** A code span, then a link, whose label may hold `§ ` and a line break. */
const SPAN = /`([^`]+)`|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g;

export function markdownSpans(text: string): Span[] {
  const spans: Span[] = [];
  let last = 0;
  for (const m of text.matchAll(SPAN)) {
    if (m.index > last) spans.push({ kind: 'text', value: text.slice(last, m.index) });
    spans.push(
      m[1] !== undefined
        ? { kind: 'code', value: m[1] }
        : { kind: 'link', value: m[2]!, href: m[3]! },
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) spans.push({ kind: 'text', value: text.slice(last) });
  return spans;
}

/** The part of Markdown a `@remarks` is written in: paragraphs, lists, code spans and links.
 *  A fence, a table or a heading would come out as running text, so one stops the build. */
export function markdownBlocks(text: string): Block[] {
  const other = /^\s*(?:```|\||#{1,6} )/m.exec(text);
  if (other)
    throw new Error(
      `[language-reference] a @remarks holds Markdown the pages do not set: ${other[0]}`,
    );
  const blocks: Block[] = [];
  let paragraph: string[] = [];
  let list: { kind: 'ul' | 'ol'; items: string[] } | undefined;
  const close = (): void => {
    if (paragraph.length > 0) blocks.push({ kind: 'p', spans: markdownSpans(paragraph.join(' ')) });
    if (list) blocks.push({ kind: list.kind, items: list.items.map(markdownSpans) });
    paragraph = [];
    list = undefined;
  };
  for (const line of text.split('\n')) {
    const item = /^\s*(?:([-*])|\d+\.) +(.*)$/.exec(line);
    if (item) {
      const kind = item[1] ? 'ul' : 'ol';
      if (list?.kind !== kind) {
        close();
        list = { kind, items: [] };
      }
      list.items.push(item[2]!);
    } else if (line.trim() === '') close();
    // A line that follows an item's goes on with that item, indented or not.
    else if (list) list.items[list.items.length - 1] += ` ${line.trim()}`;
    else paragraph.push(line.trim());
  }
  close();
  return blocks;
}
