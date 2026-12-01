import assert from 'node:assert/strict';
import { mkdtemp, mkdir, readFile, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { pageToMarkdown, routeOf, writeMarkdownPages } from './markdown-pages.mjs';

const page = (main, head = '') =>
  `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Guide · Site</title>` +
  `<meta name="description" content="A short guide."><link rel="canonical" href="https://example.dev/guide/">${head}</head>` +
  `<body><header><nav><a href="/">Home</a></nav></header><main id="main">${main}</main><footer>Footer</footer></body></html>`;

test('keeps the main content and the page metadata', () => {
  const md = pageToMarkdown(page('<h1>Guide</h1><p>Read <a href="/api/">the API</a> &amp; more.</p>'), 'https://example.dev/guide/');
  assert.equal(
    md,
    [
      '---',
      'title: "Guide · Site"',
      'description: "A short guide."',
      'url: https://example.dev/guide/',
      'language: en',
      '---',
      '',
      '# Guide',
      '',
      'Read [the API](https://example.dev/api/) & more.',
      '',
    ].join('\n'),
  );
});

test('adds the title as a heading when the page has no h1', () => {
  const md = pageToMarkdown(page('<p>Body.</p>'), 'https://example.dev/guide/');
  assert.match(md, /\n# Guide · Site\n\nA short guide\.\n\nBody\.\n$/);
});

test('drops navigation, scripts, forms and hidden content', () => {
  const md = pageToMarkdown(
    page(
      '<h1>T</h1><nav>Toc</nav><script>alert(1)</script><button>Copy</button><div hidden>Gone</div>' +
        '<p data-pagefind-ignore>Skip</p><span aria-hidden="true">#</span><p>Kept</p>',
    ),
    'https://example.dev/guide/',
  );
  assert.ok(!/Toc|alert|Copy|Gone|Skip|#\s*$|Home|Footer/m.test(md.split('---')[2]), md);
  assert.match(md, /Kept/);
});

test('converts code blocks, including highlighters that put each line in its own element', () => {
  const shiki =
    '<pre class="astro-code" data-language="ts"><code><span class="line"><span>const a = 1;</span></span>\n<span class="line"><span>a &lt; 2;</span></span></code></pre>';
  const expressive =
    '<pre data-language="wgsl"><code><div class="ec-line"><div class="code"><span>fn f() {</span></div></div><div class="ec-line"><div class="code"><span class="indent">  </span>return;</div></div><div class="ec-line"><div class="code">}</div></div></code></pre>';
  const md = pageToMarkdown(page(`<h1>T</h1>${shiki}${expressive}<p>Use <code>vec3</code> here.</p>`), 'https://example.dev/');
  assert.match(md, /```ts\nconst a = 1;\na < 2;\n```/);
  assert.match(md, /```wgsl\nfn f\(\) \{\n  return;\n\}\n```/);
  assert.match(md, /Use `vec3` here\./);
});

test('converts lists, nested lists, tables and quotes', () => {
  const md = pageToMarkdown(
    page(
      '<h1>T</h1><ul><li>One<ul><li>Inner</li></ul></li><li><p>Two</p></li></ul><ol start="3"><li>Three</li></ol>' +
        '<table><thead><tr><th>Name</th><th>Value</th></tr></thead><tbody><tr><td><code>a|b</code></td><td>1</td></tr></tbody></table>' +
        '<blockquote><p><strong>Note:</strong> careful</p></blockquote>',
    ),
    'https://example.dev/',
  );
  assert.match(md, /- One\n  - Inner\n- Two\n\n3\. Three/);
  assert.match(md, /\| Name \| Value \|\n\| --- \| --- \|\n\| `a\\\|b` \| 1 \|/);
  assert.match(md, /> \*\*Note:\*\* careful/);
});

test('keeps side-by-side elements apart and escapes Markdown characters in text', () => {
  const md = pageToMarkdown(
    page('<h1>T</h1><a href="/a/"><span><strong>Card</strong><small>Detail</small></span></a><a href="/b/">B</a><p>a_b *c*</p>'),
    'https://example.dev/',
  );
  assert.match(md, /\[\*\*Card\*\* Detail\]\(https:\/\/example\.dev\/a\/\) \[B\]\(https:\/\/example\.dev\/b\/\)/);
  assert.match(md, /a\\_b \\\*c\\\*/);
});

test('gives no copy for noindex pages and redirect stubs', () => {
  assert.equal(pageToMarkdown(page('<h1>T</h1>', '<meta name="robots" content="noindex">'), 'https://example.dev/'), null);
  assert.equal(pageToMarkdown(page('<h1>T</h1>', '<meta http-equiv="refresh" content="0;url=/x/">'), 'https://example.dev/'), null);
});

test('maps page files to routes and copies', () => {
  assert.deepEqual(routeOf('index.html'), { page: '/', copy: 'index.md' });
  assert.deepEqual(routeOf(path.join('ko', 'guide', 'index.html')), { page: '/ko/guide/', copy: 'ko/guide/index.md' });
  assert.deepEqual(routeOf('about.html'), { page: '/about', copy: 'about.md' });
});

test('writes copies beside the pages and links them from the head', async () => {
  const dist = await mkdtemp(path.join(tmpdir(), 'markdown-pages-'));
  await mkdir(path.join(dist, 'guide'));
  await mkdir(path.join(dist, 'template'));
  await writeFile(path.join(dist, 'index.html'), page('<h1>Home</h1>'));
  await writeFile(path.join(dist, 'guide', 'index.html'), page('<h1>Guide</h1>'));
  await writeFile(path.join(dist, 'template', 'index.html'), page('<h1>T</h1>', '<meta name="robots" content="noindex">'));
  await writeFile(path.join(dist, '404.html'), page('<h1>Not found</h1>'));

  const written = await writeMarkdownPages(dist, 'https://example.dev');
  assert.deepEqual(written.sort(), ['guide/index.md', 'index.md']);
  assert.deepEqual((await readdir(path.join(dist, 'template'))).sort(), ['index.html']);
  const html = await readFile(path.join(dist, 'guide', 'index.html'), 'utf8');
  assert.match(html, /<link rel="alternate" type="text\/markdown" href="\/guide\/index\.md"><\/head>/);

  // A second run (a rebuild into the same directory) does not add the link twice.
  await writeMarkdownPages(dist, 'https://example.dev');
  const again = await readFile(path.join(dist, 'guide', 'index.html'), 'utf8');
  assert.equal(again.split('type="text/markdown"').length, 2);
});
