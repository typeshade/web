// The two pictures of the home page draw with a few kilobytes of host code, not with
// `typeshade/runtime`. This plugin compiles each shader of src/pictures with the vendored compiler
// and writes the module the picture imports: the WGSL with short names, the bind group layout
// entries and one packer for each uniform struct. src/pictures/host.ts is the part they share.
// A form the generator does not know fails the build; it never guesses. A pilot of compiler
// proposal 0220, stage 2. The rest of the site keeps the compiler's own plugin and the runtime.
import { globSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compile } from '../vendor/shader-dsl/src/compiler.ts';
import { packModule } from '../vendor/shader-dsl/src/compiler/ts/pack.ts';
import { obfuscate } from '../vendor/shader-dsl/src/emit-prod.ts';

const PICTURES = fileURLToPath(new URL('../src/pictures/', import.meta.url));
const HOST = path.join(PICTURES, 'host.ts').split(path.sep).join('/');
const PREFIX = '\0typeshade-picture:';
const SETTERS = { f32: 'setFloat32', i32: 'setInt32', u32: 'setUint32' };
const SAMPLE_TYPES = ['float', 'unfilterable-float', 'depth', 'sint', 'uint'];
const DIMENSIONS = ['2d', '2d-array', 'cube', 'cube-array', '3d'];

/** The compiled program of one shader file, or a thrown error that says why it has none. */
export function manifestOf(source, fileName) {
  const result = compile(source, { fileName });
  const errors = result.diagnostics.filter((d) => d.category === 'error');
  if (errors.length > 0)
    throw new Error(
      `[picture-shaders] ${fileName} does not compile:\n${errors.map((d) => `${d.code} ${d.message}`).join('\n')}`,
    );
  return packModule(result.module, { emit: { plugins: obfuscate() }, console: 'never' });
}

/** The WGSL as a string literal that holds no `array` as a word. The compiler's plugin reads that
 *  word in a module as a use of `device.array()`, and brings the runtime's code for it (compiler
 *  change 0220). The minifier writes the escape as the letter again. */
const wgslText = (wgsl) => JSON.stringify(wgsl).replace(/\barray\b/g, 'arra\\x79');

/** What the generator can write of `manifest`: the entries and the bindings, each checked. */
function read(manifest, source, fileName) {
  const fail = (why) => {
    throw new Error(`[picture-shaders] ${fileName}: ${why}. The generator does not support it.`);
  };
  if (typeof manifest.wgsl !== 'string' || manifest.wgsl === '') fail('there is no WGSL');
  if (manifest.overrides.length > 0) fail('it declares an override');
  if (manifest.features?.length > 0 || manifest.requires?.length > 0)
    fail('it needs a device feature or a host symbol');
  // The compiler was told to leave console calls out, so the source is what shows them.
  if (/\bconsole\s*\.\s*\w+\s*\(/.test(source)) fail('it calls console');
  const bindings = manifest.bindings.map((b) => {
    const at = `binding "${b.name}" (${b.type})`;
    if (b.injected || /f64/.test(b.type)) fail(`${at} emulates f64`);
    if (b.group !== 0) fail(`${at} is in group ${b.group}`);
    const r = b.resource;
    const own = { name: b.name, binding: b.binding };
    if (r.resourceKind === 'uniform-buffer')
      return { ...own, kind: 'uniform', ...uniformOf(b, at, fail) };
    if (r.resourceKind === 'storage-buffer') {
      if (b.access === 'read_write') fail(`${at} is written`);
      return { ...own, kind: 'storage', layout: { buffer: { type: 'read-only-storage' } } };
    }
    if (r.resourceKind === 'sampler') {
      const type = r.samplerComparison === true ? 'comparison' : 'filtering';
      return { ...own, kind: 'sampler', layout: { sampler: { type } } };
    }
    if (r.resourceKind === 'texture') {
      const sampleType = r.sampleType;
      const viewDimension = r.textureDim ?? '2d';
      if (!SAMPLE_TYPES.includes(sampleType)) fail(`${at} has no known sample type`);
      if (!DIMENSIONS.includes(viewDimension)) fail(`${at} is a ${viewDimension} texture`);
      return { ...own, kind: 'texture', layout: { texture: { sampleType, viewDimension } } };
    }
    return fail(`${at} is a ${r.resourceKind}`);
  });
  const entries = manifest.entries.map((e) => {
    if (e.stage !== 'vertex' && e.stage !== 'fragment')
      fail(`entry "${e.name}" is a ${e.stage} entry`);
    if (e.vertex !== undefined) fail(`entry "${e.name}" reads vertex attributes`);
    const outputs = e.stage === 'fragment' ? e.outputs.filter((o) => o.location !== undefined) : [];
    return {
      name: e.name,
      emitted: e.emitted,
      stage: e.stage,
      targets: Math.max(0, ...outputs.map((o) => o.location + 1)),
      bindings: e.bindings.map((b) => {
        if (b.writes) fail(`entry "${e.name}" writes "${b.name}"`);
        return b.name;
      }),
    };
  });
  return { wgsl: manifest.wgsl, entries, bindings };
}

function uniformOf(b, at, fail) {
  const l = b.layout;
  if (l === undefined) fail(`${at} has no host layout`);
  if (l.kind !== 'struct') fail(`${at} is not a struct`);
  const fields = l.fields.map(({ name, offset, layout: f }) => {
    if (f.kind !== 'scalar' && f.kind !== 'vector')
      fail(`${at}, field "${name}" is a ${f.kind}, which it cannot pack`);
    if (SETTERS[f.type] === undefined) fail(`${at}, field "${name}" is ${f.type}`);
    return { name, offset, type: f.type, size: f.kind === 'vector' ? f.size : 0 };
  });
  return {
    layout: { buffer: { type: 'uniform' } },
    size: l.size,
    fields,
  };
}

const json = (v) => JSON.stringify(v);

function packer({ fields }, index) {
  const lines = fields.map(({ name, offset, type, size }) => {
    const set = (from, at) => `d.${SETTERS[type]}(o + ${at}, ${from}, true);`;
    const check = size
      ? `vec(x, ${size}, ${json(type)}, at, ${json(name)});`
      : `num(x, ${json(type)}, at, ${json(name)});`;
    const writes = size
      ? Array.from({ length: size }, (_, i) => set(`x[${i}]`, offset + 4 * i))
      : [set('x', offset)];
    return `  x = v[${json(name)}];\n  ${check}\n  ${writes.join(' ')}`;
  });
  return `function pack${index}(v, d, o, at) {
  keys(v, ${json(fields.map((f) => f.name))}, at);
  let x;
${lines.join('\n')}
}`;
}

/** The module a picture imports for one shader. `host` is where src/pictures/host.ts is. */
export function moduleOf(manifest, source, fileName, host = HOST) {
  const { wgsl, entries, bindings } = read(manifest, source, fileName);
  const packers = [];
  const records = bindings.map((b) => {
    const parts = [`binding: ${b.binding}`, `kind: ${json(b.kind)}`, `layout: ${json(b.layout)}`];
    if (b.kind === 'uniform') {
      parts.push(`size: ${b.size}`, `pack: pack${packers.length}`);
      packers.push(packer(b, packers.length));
    }
    return `  ${json(b.name)}: { ${parts.join(', ')} },`;
  });
  const byName = entries.map(({ name, ...rest }) => `  ${json(name)}: ${json(rest)},`);
  return `import { program, keys, num, vec } from ${json(host)};
${packers.join('\n')}
export default program(
${wgslText(wgsl)},
{
${byName.join('\n')}
},
{
${records.join('\n')}
},
);
`;
}

const TYPES = {
  storage: 'GPUBuffer',
  sampler: 'GPUSampler',
  texture: 'GPUTexture | GPUTextureView',
};

/** The types `tsc` reads for the import (moduleSuffixes in src/pictures/tsconfig.json). */
export function viewOf(manifest, source, fileName, host = '../host.ts') {
  const { entries, bindings } = read(manifest, source, fileName);
  const typeOf = (b) =>
    b.kind !== 'uniform'
      ? TYPES[b.kind]
      : `{ ${b.fields.map((f) => `readonly ${f.name}: ${f.size ? 'ArrayLike<number>' : 'number'}`).join('; ')} }`;
  const declared = bindings.map((b) => `type B_${b.name} = ${typeOf(b)};`);
  const of = (stage) =>
    entries
      .filter((e) => e.stage === stage)
      .map((e) =>
        e.bindings.length === 0
          ? `    ${e.name}: Record<never, never>;`
          : `    ${e.name}: { ${e.bindings.map((n) => `${n}: B_${n}`).join('; ')} };`,
      )
      .join('\n');
  return `// Generated from ${path.basename(fileName)} by scripts/picture-shaders.mjs. Do not edit; a build rewrites it.

import type { PictureProgram } from ${json(host)};

${declared.join('\n')}
declare const program: PictureProgram<
  {
${of('vertex')}
  },
  {
${of('fragment')}
  }
>;
export default program;
`;
}

/** Writes the types of one shader beside it, where they changed. */
function writeView(file, manifest, source) {
  const host = path.relative(path.dirname(file), HOST).split(path.sep).join('/');
  const view = viewOf(manifest, source, file, host);
  const beside = file.replace(/\.ts$/, '.typeshade.ts');
  let current;
  try {
    current = readFileSync(beside, 'utf8');
  } catch {
    current = undefined;
  }
  if (current !== view) writeFileSync(beside, view);
}

/** The types of every picture's shader. `check:types` runs before a build has written them. */
export function writeViews() {
  for (const name of globSync('**/*.shade.ts', { cwd: PICTURES })) {
    const file = path.join(PICTURES, name);
    const source = readFileSync(file, 'utf8');
    writeView(file, manifestOf(source, file), source);
  }
}

/** The Vite plugin. It comes before the compiler's plugin, and hands each picture's shader on
 *  under an id that does not end in `.shade.ts`, so that only this plugin reads it. */
export function pictureShaders() {
  return {
    name: 'typeshade:picture-shaders',
    enforce: 'pre',
    async resolveId(source, importer, options) {
      if (!source.endsWith('.shade.ts') || source.startsWith('\0')) return;
      const found = await this.resolve(source, importer, { ...options, skipSelf: true });
      const file = found?.id.split('?')[0];
      if (!file || !path.resolve(file).startsWith(PICTURES)) return;
      return PREFIX + file.slice(0, -'.ts'.length);
    },
    load(id) {
      if (!id.startsWith(PREFIX)) return;
      const file = `${id.slice(PREFIX.length)}.ts`;
      this.addWatchFile(file);
      const source = readFileSync(file, 'utf8');
      const manifest = manifestOf(source, file);
      const code = moduleOf(manifest, source, file);
      writeView(file, manifest, source);
      return { code, map: null };
    },
  };
}

if (import.meta.main) writeViews();
