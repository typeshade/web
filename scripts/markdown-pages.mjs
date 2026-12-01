#!/usr/bin/env node
// Writes a Markdown copy of every published HTML page in a build directory, for agents that ask
// for `Accept: text/markdown` (docs/markdown-for-agents.md).
//
//   node scripts/markdown-pages.mjs <dist> --origin https://typeshade.dev
//
// `foo/index.html` gets `foo/index.md` beside it, and `foo.html` gets `foo.md`. The page's head
// gains `<link rel="alternate" type="text/markdown">` pointing at its copy. A zone URL rewrite
// rule serves the copy for a request whose Accept header names text/markdown; browsers keep
// getting the HTML. The 404 page, `noindex` pages (templates and previews) and redirect stubs
// get no copy.
//
// The conversion keeps the page's <main> (or <article>, then <body>) and drops navigation,
// scripts, forms and anything hidden or marked `data-pagefind-ignore`. It has no dependencies:
// the sites' builds emit well-formed HTML, and only a small set of elements needs a Markdown
// form.

import { readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// ---------------------------------------------------------------------------------------------
// HTML parsing

const VOID = new Set(
  'area base br col embed hr img input link meta param source track wbr'.split(' '),
);
const RAW = new Set(['script', 'style', 'textarea', 'title', 'template']);
// Elements whose opening implicitly closes an open <p>.
const CLOSES_P = new Set(
  'address article aside blockquote details dialog div dl fieldset figcaption figure footer form h1 h2 h3 h4 h5 h6 header hgroup hr main menu nav ol p pre section table ul'.split(
    ' ',
  ),
);
// An opening tag that closes an open sibling of one of these names.
const SIBLINGS = {
  li: ['li'],
  dt: ['dt', 'dd'],
  dd: ['dt', 'dd'],
  tr: ['tr', 'td', 'th'],
  td: ['td', 'th'],
  th: ['td', 'th'],
  option: ['option'],
};

const ENTITIES = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: '\u00a0', shy: '',
  mdash: '—', ndash: '–', hellip: '…', middot: '·', bull: '•', times: '×', minus: '−',
  rarr: '→', larr: '←', uarr: '↑', darr: '↓', harr: '↔', rArr: '⇒',
  lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', laquo: '«', raquo: '»',
  copy: '©', reg: '®', trade: '™', deg: '°', plusmn: '±', le: '≤', ge: '≥', ne: '≠',
};

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#[0-9]+|[a-z][a-z0-9]*);/gi, (whole, name) => {
    if (name[0] === '#') {
      const code = name[1] === 'x' || name[1] === 'X' ? parseInt(name.slice(2), 16) : parseInt(name.slice(1), 10);
      return Number.isFinite(code) && code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : whole;
    }
    return ENTITIES[name] ?? whole;
  });
}

const ATTR = /([^\s"'>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;

function parseAttrs(source) {
  const attrs = {};
  for (const m of source.matchAll(ATTR)) {
    attrs[m[1].toLowerCase()] = decodeEntities(m[2] ?? m[3] ?? m[4] ?? '');
  }
  return attrs;
}

/** Parses an HTML document into a tree of { name, attrs, children } and { text } nodes. */
export function parseHtml(html) {
  const root = { name: '#root', attrs: {}, children: [] };
  const stack = [root];
  const top = () => stack[stack.length - 1];
  const closeTo = (index) => {
    stack.length = index;
  };
  const indexOf = (names, stopAt) => {
    for (let i = stack.length - 1; i > 0; i--) {
      if (names.includes(stack[i].name)) return i;
      if (stopAt?.includes(stack[i].name)) return -1;
    }
    return -1;
  };
  const tag = /<!--[\s\S]*?-->|<![^>]*>|<\?[^>]*>|<(\/?)([a-zA-Z][\w:-]*)((?:\s+[^\s"'>\/=]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s"'=<>`]+))?)*)\s*(\/?)>/g;
  let last = 0;
  let m;
  while ((m = tag.exec(html))) {
    if (m.index > last) top().children.push({ text: decodeEntities(html.slice(last, m.index)) });
    last = tag.lastIndex;
    if (!m[2]) continue; // comment, doctype or processing instruction
    const name = m[2].toLowerCase();
    if (m[1]) {
      const at = indexOf([name]);
      if (at > 0) closeTo(at);
      else if (name === 'p') top().children.push({ name: 'p', attrs: {}, children: [] });
      continue;
    }
    if (CLOSES_P.has(name)) {
      const p = indexOf(['p'], ['button', 'li', 'td', 'th', 'dd', 'blockquote', 'div', 'section', 'article', 'main']);
      if (p > 0) closeTo(p);
    }
    const siblings = SIBLINGS[name];
    if (siblings) {
      const scope = name === 'li' ? ['ul', 'ol', 'menu'] : name === 'tr' ? ['table', 'thead', 'tbody', 'tfoot'] : ['dl', 'tr', 'select', 'table'];
      const open = indexOf(siblings, scope);
      if (open > 0) closeTo(open);
    }
    const node = { name, attrs: parseAttrs(m[3]), children: [] };
    top().children.push(node);
    if (RAW.has(name)) {
      const end = html.toLowerCase().indexOf(`</${name}`, last);
      const stop = end < 0 ? html.length : end;
      const raw = html.slice(last, stop);
      if (raw) node.children.push({ text: name === 'textarea' || name === 'title' ? decodeEntities(raw) : raw });
      const close = html.indexOf('>', stop);
      last = tag.lastIndex = close < 0 ? html.length : close + 1;
      continue;
    }
    if (!VOID.has(name) && !m[4]) stack.push(node);
  }
  if (last < html.length) top().children.push({ text: decodeEntities(html.slice(last)) });
  return root;
}

function find(node, test) {
  if (!node.children) return undefined;
  for (const child of node.children) {
    if (child.name && test(child)) return child;
    const hit = find(child, test);
    if (hit) return hit;
  }
  return undefined;
}

function findAll(node, test, out = []) {
  for (const child of node.children ?? []) {
    if (child.name && test(child)) out.push(child);
    findAll(child, test, out);
  }
  return out;
}

function textContent(node) {
  if (node.text !== undefined) return node.text;
  return (node.children ?? []).map(textContent).join('');
}

// ---------------------------------------------------------------------------------------------
// Page metadata

/** Reads the head of a parsed page: title, description, canonical URL, language, robots. */
export function readHead(doc) {
  const html = find(doc, (n) => n.name === 'html');
  const metas = findAll(doc, (n) => n.name === 'meta');
  const meta = (key, value) => metas.find((n) => (n.attrs[key] ?? '').toLowerCase() === value)?.attrs.content;
  const title = find(doc, (n) => n.name === 'title');
  const canonical = findAll(doc, (n) => n.name === 'link').find((n) =>
    (n.attrs.rel ?? '').toLowerCase().split(/\s+/).includes('canonical'),
  );
  return {
    title: title ? textContent(title).replace(/\s+/g, ' ').trim() : '',
    description: (meta('name', 'description') ?? meta('property', 'og:description') ?? '').replace(/\s+/g, ' ').trim(),
    canonical: canonical?.attrs.href ?? '',
    language: html?.attrs.lang ?? '',
    robots: (meta('name', 'robots') ?? '').toLowerCase(),
    refresh: Boolean(meta('http-equiv', 'refresh')),
  };
}

// ---------------------------------------------------------------------------------------------
// Markdown rendering

const DROP = new Set(
  'script style noscript template svg canvas iframe video audio object embed form button input select textarea label output progress meter nav dialog head link meta map'.split(
    ' ',
  ),
);
const BLOCK = new Set(
  'address article aside body details div dl fieldset figcaption figure footer header hgroup html main p section summary #root'.split(
    ' ',
  ),
);

function dropped(node) {
  if (DROP.has(node.name)) return true;
  const a = node.attrs;
  return (
    'hidden' in a ||
    'inert' in a ||
    'data-pagefind-ignore' in a ||
    a['aria-hidden'] === 'true' ||
    a.role === 'navigation' ||
    a.role === 'presentation' && node.name === 'img'
  );
}

// Inline elements that sit flush against their neighbours in running text.
const TIGHT = new Set('a abbr b code del em i kbd mark q s samp strong sub sup u var wbr br'.split(' '));
const ESCAPE = /[\\`*_[\]]/g;
const fence = (text) => '`'.repeat(Math.max(3, ...[...text.matchAll(/`+/g)].map((m) => m[0].length + 1)));
const INDENT = '\u0000'; // indentation that survives the whitespace clean-up; spaces at the end
const CODE = '\u0001'; // marks a preformatted block kept aside until the end

class Renderer {
  constructor(base) {
    this.base = base;
    this.code = [];
  }

  url(href) {
    if (!href || /^\s*(javascript|data):/i.test(href)) return '';
    try {
      return new URL(href, this.base).href;
    } catch {
      return href;
    }
  }

  children(node, ctx) {
    let out = '';
    let previous;
    for (const child of node.children ?? []) {
      const text = this.node(child, ctx);
      if (!text) continue;
      // Elements laid out side by side with no space between them in the source (flex rows,
      // cards) would run their words together.
      if (
        previous?.name && child.name &&
        (!TIGHT.has(previous.name) || !TIGHT.has(child.name) || (previous.name === 'a' && child.name === 'a')) &&
        /\S$/.test(out) && /^\S/.test(text) && !ctx.pre
      )
        out += ' ';
      out += text;
      previous = child;
    }
    return out;
  }

  wrap(inner, open, close = open) {
    const lead = /^\s/.test(inner) ? ' ' : '';
    const trail = /\s$/.test(inner) ? ' ' : '';
    const core = inner.trim();
    return core ? `${lead}${open}${core}${close}${trail}` : lead || trail;
  }

  block(text, ctx = {}) {
    const core = text.trim();
    if (!core) return '';
    return ctx.inline ? ` ${core.replace(/\s+/g, ' ')} ` : `\n\n${core}\n\n`;
  }

  keep(text) {
    this.code.push(text);
    return `\n\n${CODE}${this.code.length - 1}${CODE}\n\n`;
  }

  node(node, ctx = {}) {
    if (node.text !== undefined) {
      if (ctx.pre) return node.text;
      return node.text.replace(/\s+/g, ' ').replace(ESCAPE, '\\$&');
    }
    if (dropped(node)) return '';
    const { name } = node;
    // Highlighters wrap each line of a code block in its own element, often with no newline.
    if (ctx.pre && (name === 'div' || (ctx.lines && name === 'span' && /(?:^|\s)line(?:\s|$)/.test(node.attrs.class ?? '')))) {
      const line = this.children(node, ctx);
      return line.endsWith('\n') ? line : `${line}\n`;
    }
    switch (name) {
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': {
        const text = this.children(node, { ...ctx, inline: true }).replace(/\s+/g, ' ').trim();
        return text ? `\n\n${'#'.repeat(Number(name[1]))} ${text}\n\n` : '';
      }
      case 'br':
        return ctx.table ? ' ' : '\n';
      case 'hr':
        return '\n\n---\n\n';
      case 'strong': case 'b':
        return this.wrap(this.children(node, ctx), '**');
      case 'em': case 'i': case 'cite': case 'dfn':
        return this.wrap(this.children(node, ctx), '*');
      case 'del': case 's':
        return this.wrap(this.children(node, ctx), '~~');
      case 'code': case 'kbd': case 'samp': {
        if (ctx.pre) return this.children(node, ctx);
        const raw = textContent(node).replace(/\s+/g, ' ');
        const text = raw.trim();
        if (!text) return raw ? ' ' : '';
        const ticks = '`'.repeat(Math.max(1, ...[...text.matchAll(/`+/g)].map((m) => m[0].length + 1)));
        const pad = /^`|`$/.test(text) ? ' ' : '';
        const lead = /^\s/.test(raw) ? ' ' : '';
        const trail = /\s$/.test(raw) ? ' ' : '';
        return `${lead}${ticks}${pad}${text}${pad}${ticks}${trail}`;
      }
      case 'pre': {
        const code = find(node, (n) => n.name === 'code');
        const classes = `${node.attrs.class ?? ''} ${code?.attrs.class ?? ''}`;
        const language =
          node.attrs['data-language'] ?? code?.attrs['data-language'] ?? /(?:^|\s)lang(?:uage)?-([\w+#.-]+)/.exec(classes)?.[1] ?? '';
        const lines = !textContent(node).includes('\n');
        const text = this.children(node, { ...ctx, pre: true, lines }).replace(/^\n/, '').replace(/\s+$/, '');
        if (!text) return '';
        const ticks = fence(text);
        return this.keep(`${ticks}${language === 'plaintext' || language === 'text' ? '' : language}\n${text}\n${ticks}`);
      }
      case 'a': {
        const inner = this.children(node, { ...ctx, inline: true }).replace(/\s+/g, ' ');
        const href = this.url(node.attrs.href);
        if (!href || !inner.trim()) return inner;
        const lead = /^\s/.test(inner) ? ' ' : '';
        const trail = /\s$/.test(inner) ? ' ' : '';
        return `${lead}[${inner.trim()}](${href.replace(/[()\s]/g, encodeURIComponent)})${trail}`;
      }
      case 'img': {
        const alt = (node.attrs.alt ?? '').replace(/\s+/g, ' ').trim();
        const src = this.url(node.attrs.src);
        return alt && src ? `![${alt.replace(ESCAPE, '\\$&')}](${src.replace(/[()\s]/g, encodeURIComponent)})` : '';
      }
      case 'ul': case 'ol': case 'menu':
        return this.list(node, ctx);
      case 'blockquote': {
        const text = this.render(node, ctx);
        return text ? `\n\n${text.split('\n').map((line) => (line ? `> ${line}` : '>')).join('\n')}\n\n` : '';
      }
      case 'table':
        return this.table(node, ctx);
      case 'dt':
      case 'summary':
        return this.block(this.wrap(this.children(node, ctx), '**'), ctx);
      case 'dd':
        return this.block(this.children(node, ctx), ctx);
      default:
        if (BLOCK.has(name)) return this.block(this.children(node, ctx), ctx);
        return this.children(node, ctx);
    }
  }

  /** Renders a node's children as a self-contained Markdown fragment. */
  render(node, ctx) {
    return tidy(this.children(node, ctx), this.code, false);
  }

  list(node, ctx) {
    const ordered = node.name === 'ol';
    let n = Number.parseInt(node.attrs.start ?? '1', 10) || 1;
    const items = [];
    for (const child of node.children ?? []) {
      if (!child.name) continue;
      if (child.name !== 'li') {
        const text = this.render({ children: [child] }, ctx);
        if (text) items.push(text);
        continue;
      }
      if (dropped(child)) continue;
      const marker = ordered ? `${n++}. ` : '- ';
      const text = this.render(child, ctx).replace(/\n{2,}/g, '\n');
      if (!text) continue;
      const pad = INDENT.repeat(marker.length);
      items.push(marker + text.split('\n').map((line, i) => (i && line ? pad + line : line)).join('\n'));
    }
    return items.length ? `\n\n${items.join('\n')}\n\n` : '';
  }

  table(node, ctx) {
    const rows = findAll(node, (n) => n.name === 'tr').filter(
      (row) => find(node, (n) => n.name === 'table' && n !== node && find(n, (m) => m === row)) === undefined,
    );
    const cells = rows.map((row) =>
      (row.children ?? [])
        .filter((c) => c.name === 'td' || c.name === 'th')
        .map((c) => this.children(c, { ...ctx, table: true, inline: true }).replace(/\s+/g, ' ').trim().replace(/\|/g, '\\|')),
    );
    const width = Math.max(0, ...cells.map((r) => r.length));
    if (!width) return '';
    const pad = (r) => [...r, ...Array(width - r.length).fill('')];
    const caption = find(node, (n) => n.name === 'caption');
    const head = pad(cells[0]);
    const lines = [
      `| ${head.join(' | ')} |`,
      `| ${head.map(() => '---').join(' | ')} |`,
      ...cells.slice(1).map((r) => `| ${pad(r).join(' | ')} |`),
    ];
    const title = caption ? this.block(this.children(caption, ctx)) : '';
    return `${title}\n\n${lines.join('\n')}\n\n`;
  }
}

/** Collapses the whitespace a render leaves and, at the end, puts the code blocks back. */
function tidy(text, code, restore = true) {
  let out = text
    .split('\n')
    .map((line) => line.replace(/[ \t]+/g, ' ').replace(/^ +| +$/g, ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .replace(/^\n+|\n+$/g, '');
  if (!restore) return out;
  out = out.replace(new RegExp(`^((?:${INDENT}|> ?)*)${CODE}(\\d+)${CODE}$`, 'gm'), (_, prefix, i) =>
    code[Number(i)]
      .split('\n')
      .map((line) => (line ? prefix + line : prefix.replaceAll(INDENT, '').trimEnd()))
      .join('\n'),
  );
  return out.replaceAll(INDENT, ' ');
}

/** Converts one HTML page to Markdown. Returns null for a page that gets no copy. */
export function pageToMarkdown(html, url) {
  const doc = parseHtml(html);
  const head = readHead(doc);
  if (head.refresh || /\bnoindex\b/.test(head.robots)) return null;
  const base = head.canonical || url;
  const root =
    find(doc, (n) => n.name === 'main') ?? find(doc, (n) => n.name === 'article') ?? find(doc, (n) => n.name === 'body') ?? doc;
  const renderer = new Renderer(base);
  let body = tidy(renderer.children(root, {}), renderer.code);
  if (!/^# /m.test(body) && head.title) {
    const lead = head.description && !body.includes(head.description) ? `\n\n${head.description}` : '';
    body = `# ${head.title.replace(ESCAPE, '\\$&')}${lead}${body ? `\n\n${body}` : ''}`;
  }
  const front = [
    '---',
    head.title && `title: ${JSON.stringify(head.title)}`,
    head.description && `description: ${JSON.stringify(head.description)}`,
    `url: ${base}`,
    head.language && `language: ${head.language}`,
    '---',
  ].filter(Boolean);
  return `${front.join('\n')}\n\n${body}\n`;
}

// ---------------------------------------------------------------------------------------------
// Build directory

async function* htmlFiles(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) yield* htmlFiles(full);
    else if (entry.name.endsWith('.html')) yield full;
  }
}

/** The page's public path and its Markdown copy's path, both relative to the build root. */
export function routeOf(relative) {
  const posix = relative.split(path.sep).join('/');
  if (posix === 'index.html') return { page: '/', copy: 'index.md' };
  if (posix.endsWith('/index.html')) return { page: `/${posix.slice(0, -'index.html'.length)}`, copy: posix.replace(/\.html$/, '.md') };
  return { page: `/${posix.replace(/\.html$/, '')}`, copy: posix.replace(/\.html$/, '.md') };
}

export async function writeMarkdownPages(dist, origin) {
  const written = [];
  for await (const file of htmlFiles(dist)) {
    const relative = path.relative(dist, file);
    if (/^404\.html$|(^|[/\\])404(\/index)?\.html$/.test(relative)) continue;
    const { page, copy } = routeOf(relative);
    const html = await readFile(file, 'utf8');
    const markdown = pageToMarkdown(html, new URL(page, origin).href);
    if (markdown === null) continue;
    await writeFile(path.join(dist, copy), markdown);
    const link = `<link rel="alternate" type="text/markdown" href="/${copy}">`;
    if (!html.includes(link)) {
      const at = html.search(/<\/head>/i);
      if (at >= 0) await writeFile(file, html.slice(0, at) + link + html.slice(at));
    }
    written.push(copy);
  }
  return written;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const args = process.argv.slice(2);
  const at = args.indexOf('--origin');
  const origin = at >= 0 ? args[at + 1] : undefined;
  const dist = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--origin');
  if (!dist || !origin) {
    console.error('usage: node scripts/markdown-pages.mjs <dist> --origin <https://site>');
    process.exit(2);
  }
  const written = await writeMarkdownPages(path.resolve(dist), origin);
  console.log(`Wrote ${written.length} Markdown page copies in ${dist}.`);
}
