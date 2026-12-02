// The `src/main.ts` of a downloaded project whose Result tab the site runner draws: the passes
// and the main file drawn every frame with the program runtime (`typeshade/runtime`), each with
// the values the Playground gave its bindings written out, or a module whose only entry is
// @compute dispatched once (DESIGN.md, Playground, "The project a reader downloads"). It draws
// through the runtime host.ts uses, not through the site runner.
import {
  RESERVED_NAMES,
  data,
  expression,
  identifierOf,
  key,
  livesOf,
  num,
  property,
  variableOf,
  type ComputeFill,
  type LiveValue,
  type ProgramFill,
  type TextureFill,
} from './project-model.ts';

/** The format a pass draws into, as the Playground draws it (compiler change 0026). */
const PASS_FORMAT = 'rgba16float';

export function runtimeMainTs(programs: readonly ProgramFill[]): string {
  const main = programs[programs.length - 1]!;
  // An import per program, named after its file.
  const taken = new Set(RESERVED_NAMES);
  const idOf = new Map<ProgramFill, string>();
  for (const p of programs) {
    let id = identifierOf(p.file);
    if (taken.has(id)) id = `${id}Shader`;
    while (taken.has(id)) id = `${id}_`;
    taken.add(id);
    idOf.set(p, id);
  }
  const passIndex = new Map(programs.slice(0, -1).map((p, i) => [p.pass!, i]));
  // A pass another program reads in the frame after it (itself, or a pass drawn before it)
  // keeps two textures and swaps them each frame; one read only later in the frame needs one.
  const history = new Set<string>();
  programs.forEach((p, at) => {
    for (const t of Object.values(p.textures))
      if (t.kind === 'pass' && (passIndex.get(t.pass) ?? -1) >= at) history.add(t.pass);
  });

  const lines: string[] = [];
  const out = (...more: string[]): void => {
    lines.push(...more);
  };

  out(
    `// Draws ${main.file} every frame with the program runtime (typeshade/runtime), with the`,
    `// values the Playground gave it.${programs.length > 1 ? ' The passes typeshade.json names are drawn first, each into a' : ''}`,
    ...(programs.length > 1 ? [`// texture the programs after it read by the pass's name.`] : []),
    `import { createRuntime } from 'typeshade/runtime';`,
  );
  const generated = programs.flatMap((p) =>
    Object.values(p.textures).filter((t) => t.kind === 'generated'),
  );
  const fromTextures = [
    ...(generated.some((t) => t.sample !== 'depth') ? ['generateTexels'] : []),
    ...(generated.some((t) => t.sample === 'depth') ? ['depthRamp'] : []),
  ];
  if (fromTextures.length > 0) out(`import { ${fromTextures.join(', ')} } from './textures.ts';`);
  for (const p of programs) out(`import ${idOf.get(p)} from './${p.file}';`);
  out(
    '',
    `const canvas = document.querySelector('canvas')!;`,
    `if (!navigator.gpu) {`,
    `  document.body.insertAdjacentHTML('beforeend', '<p>This page draws with WebGPU, which this browser does not have.</p>');`,
    `  throw new Error('WebGPU is not available');`,
    `}`,
    `const rt = await createRuntime<GPUDevice>({ programs: [${programs.map((p) => idOf.get(p)).join(', ')}] });`,
    `const context = canvas.getContext('webgpu')!;`,
    `const format = navigator.gpu.getPreferredCanvasFormat();`,
    `context.configure({ device: rt.device, format, alphaMode: 'opaque' });`,
  );

  // ── Textures and samplers, made once ──
  const textureLines: string[] = [];
  const uploads = new Set<string>();
  const madeTextures = new Map<string, string>(); // a key per distinct texture → its variable
  const textureVar = (name: string, t: TextureFill): string => {
    if (t.kind === 'pass') return '';
    const k =
      t.kind === 'image'
        ? `image|${t.file}`
        : `gen|${t.source}|${t.width}|${t.height}|${t.layers}|${t.solid.join(',')}|${t.view ?? '2d'}|${t.sample ?? 'float'}|${t.samples ?? 1}`;
    const seen = madeTextures.get(k);
    if (seen) return seen;
    const fresh = (base: string): string => {
      let v = base;
      while (taken.has(v)) v = `${v}Texture`;
      taken.add(v);
      return v;
    };
    const v = fresh(name);
    let bound = v;
    if (t.kind === 'image') {
      uploads.add('image');
      textureLines.push(`const ${v} = await image('/${t.file}');`);
    } else {
      const depth = t.sample === 'depth';
      const format =
        t.sample === 'uint' ? 'rgba8uint' : t.sample === 'sint' ? 'rgba8sint' : undefined;
      const texels = (layer: string, layers: number): string =>
        depth
          ? `depthRamp(${t.width}, ${t.height}, ${layer}, ${layers})`
          : `generateTexels('${t.source}', ${t.width}, ${t.height}, ${layer}, ${layers}${t.source === 'solid' ? `, [${t.solid.map(num).join(', ')}]` : ''})`;
      const layers =
        t.layers === 1
          ? `[${texels('0', 1)}]`
          : `Array.from({ length: ${t.layers} }, (_, layer) => ${texels('layer', t.layers)})`;
      const traits = [
        ...(t.layers > 1 ? [`${t.layers} layers`] : []),
        ...(t.samples === 4 ? ['4 samples'] : []),
        ...(format ? [`as ${format}`] : []),
        ...(t.view ? [`read as a ${t.view} texture`] : []),
      ];
      textureLines.push(
        `// The Playground's ${depth ? 'depth ramp' : `${t.source} picture`}${traits.map((s) => `, ${s}`).join('')}.`,
      );
      if (depth || t.samples === 4) {
        uploads.add('drawn');
        const options = [...(depth ? ['depth: true'] : []), ...(t.samples ? ['samples: 4'] : [])];
        textureLines.push(
          `const ${v} = drawn(${t.width}, ${t.height}, ${layers}, { ${options.join(', ')} });`,
        );
      } else if (t.view === '1d') {
        uploads.add('1d');
        textureLines.push(`const ${v} = uploaded1d(${texels('0', 1)});`);
      } else {
        uploads.add('texels');
        const rest = t.view === '3d' ? `, '3d'` : format ? `, '2d', '${format}'` : '';
        textureLines.push(`const ${v} = uploaded(${t.width}, ${t.height}, ${layers}${rest});`);
      }
      // The runtime binds a texture's default view, which for one of several layers is a 2d
      // array: a cube, or an array of one layer, is bound through the view the program reads.
      if (t.view === 'cube' || t.view === 'cube-array' || t.view === '2d-array') {
        bound = fresh(`${v}View`);
        const gpu = depth || t.samples === 4 ? v : `(${v}.texture as GPUTexture)`;
        textureLines.push(`const ${bound} = ${gpu}.createView({ dimension: '${t.view}' });`);
      }
    }
    madeTextures.set(k, bound);
    return bound;
  };
  const bindingsOf = new Map<ProgramFill, [string, string][]>(); // binding → expression
  const samplerVars = new Map<string, string>();
  for (const p of programs) {
    const pairs: [string, string][] = [];
    for (const [name, t] of Object.entries(p.textures)) {
      if (t.kind === 'pass') continue;
      pairs.push([name, textureVar(name, t)]);
    }
    for (const [name, s] of Object.entries(p.samplers)) {
      const k = `${s.filter}|${s.address}|${s.compare ?? ''}`;
      let v = samplerVars.get(k);
      if (!v) {
        v = name;
        while (taken.has(v)) v = `${v}Sampler`;
        taken.add(v);
        samplerVars.set(k, v);
        const compare = s.compare ? `, compare: '${s.compare}'` : '';
        textureLines.push(
          `const ${v} = rt.sampler({ filter: '${s.filter}', address: '${s.address}'${compare} });`,
        );
      }
      pairs.push([name, v]);
    }
    bindingsOf.set(p, pairs);
  }
  if (textureLines.length > 0) out('', ...textureLines);

  // ── Pipelines ──
  out('');
  for (const p of programs) {
    const constants = Object.entries(p.constants);
    const state = [
      `targets: [${p.pass === undefined ? 'format' : `'${PASS_FORMAT}'`}]`,
      ...(constants.length > 0
        ? [`constants: { ${constants.map(([k, v]) => `${key(k)}: ${num(v)}`).join(', ')} }`]
        : []),
    ];
    out(
      `const ${idOf.get(p)}Pipeline = await rt.load(${idOf.get(p)}).render({ ${state.join(', ')} });`,
    );
  }
  // ── Pass targets ──
  const targetOf = new Map<string, string>();
  for (const p of programs.slice(0, -1)) {
    const v = `${idOf.get(p)}Targets`;
    targetOf.set(p.pass!, v);
    const count = history.has(p.pass!) ? 2 : 1;
    out(
      `// ${count === 2 ? 'Two textures, swapped each frame: a program that reads this pass after it drew, or before it draws, reads the frame before.' : 'What this pass drew, read by the programs after it in the same frame.'}`,
      `const ${v} = [${Array.from({ length: count }, () => `rt.texture({ size: [1, 1], format: '${PASS_FORMAT}' })`).join(', ')}];`,
    );
  }

  // ── The pointer and the clock ──
  const lives = new Set<LiveValue>();
  for (const p of programs) for (const v of Object.values(p.uniforms)) livesOf(v, lives);
  if (lives.has('mouse'))
    out(
      '',
      `// The pointer, from 0 to 1 across the canvas from the bottom left, as the Playground gives`,
      `// it; (0.5, 0.5) until the pointer moves over the canvas.`,
      `const mouse = [0.5, 0.5];`,
      `canvas.addEventListener('pointermove', (event) => {`,
      `  mouse[0] = Math.min(1, Math.max(0, event.offsetX / canvas.clientWidth));`,
      `  mouse[1] = Math.min(1, Math.max(0, 1 - event.offsetY / canvas.clientHeight));`,
      `});`,
    );
  out('', `const start = performance.now();`, `let last = start;`, `let frames = 0;`);

  // ── The frame ──
  out(
    '',
    `function draw(now: number): void {`,
    `  const width = Math.max(1, Math.round(canvas.clientWidth * devicePixelRatio));`,
    `  const height = Math.max(1, Math.round(canvas.clientHeight * devicePixelRatio));`,
    `  if (canvas.width !== width || canvas.height !== height) {`,
    `    canvas.width = width;`,
    `    canvas.height = height;`,
    ...[...targetOf.values()].map(
      (v) => `    for (const target of ${v}) target.resize(width, height);`,
    ),
    `  }`,
  );
  if (lives.has('time')) out(`  const time = (now - start) / 1000;`);
  if (lives.has('timeDelta')) out(`  const timeDelta = (now - last) / 1000;`);
  if (lives.has('resolution')) out(`  const resolution = [width, height];`);
  if (lives.has('frame')) out(`  const frame = frames;`);
  out(`  const encoder = rt.frame();`);
  programs.forEach((p, at) => {
    const pairs: string[] = [];
    for (const [name, v] of Object.entries(p.uniforms)) pairs.push(property(name, expression(v)));
    for (const [name, v] of bindingsOf.get(p)!) pairs.push(property(name, v));
    for (const [name, t] of Object.entries(p.textures)) {
      if (t.kind !== 'pass') continue;
      const targets = targetOf.get(t.pass)!;
      const reads = history.has(t.pass)
        ? (passIndex.get(t.pass) ?? -1) >= at
          ? `${targets}[(frames + 1) % 2]`
          : `${targets}[frames % 2]`
        : `${targets}[0]`;
      pairs.push(`${key(name)}: ${reads}`);
    }
    const into =
      p.pass === undefined
        ? 'context'
        : history.has(p.pass)
          ? `${targetOf.get(p.pass)}[frames % 2]`
          : `${targetOf.get(p.pass)}[0]`;
    const geometry =
      p.vertices !== undefined
        ? `{ count: 3, vertices: new Float32Array([${p.vertices.map(num).join(', ')}]) }`
        : '{ count: 3 }';
    // Laid out the way Prettier lays it out, so the file reads like one a person wrote: the call
    // on one line where it fits in 100 columns, else an argument a line, and the bindings a
    // property a line where they do not fit either.
    const pipeline = `${idOf.get(p)}Pipeline`;
    const bindingsLine = `{ ${pairs.join(', ')} }`;
    const oneLine = `    pass.draw(${pipeline}, ${bindingsLine}, ${geometry}),`;
    out(`  encoder.pass({ color: [${into}] }, (pass) =>`);
    if (oneLine.length <= 100) out(oneLine);
    else if (`      ${bindingsLine},`.length <= 100)
      out(
        `    pass.draw(`,
        `      ${pipeline},`,
        `      ${bindingsLine},`,
        `      ${geometry},`,
        `    ),`,
      );
    else
      out(
        `    pass.draw(`,
        `      ${pipeline},`,
        `      {`,
        ...pairs.map((pair) => `        ${pair},`),
        `      },`,
        `      ${geometry},`,
        `    ),`,
      );
    out(`  );`);
  });
  out(
    `  last = now;`,
    `  frames += 1;`,
    `  void encoder.submit().then(() => requestAnimationFrame(draw));`,
    `}`,
    `requestAnimationFrame(draw);`,
  );

  // ── Helpers ──
  if (uploads.has('texels'))
    out(
      '',
      `/** A texture of RGBA8 texels, one array per layer. */`,
      `function uploaded(width: number, height: number, layers: Uint8Array<ArrayBuffer>[], dimension: '2d' | '3d' = '2d', format = 'rgba8unorm') {`,
      `  const texture = rt.texture({ size: [width, height, layers.length], format, dimension });`,
      `  layers.forEach((texels, layer) =>`,
      `    rt.device.queue.writeTexture(`,
      `      { texture: texture.texture as GPUTexture, origin: [0, 0, layer] },`,
      `      texels,`,
      `      { bytesPerRow: width * 4, rowsPerImage: height },`,
      `      [width, height, 1],`,
      `    ),`,
      `  );`,
      `  return texture;`,
      `}`,
    );
  if (uploads.has('image'))
    out(
      '',
      `/** A texture of a picture in public/. */`,
      `async function image(url: string) {`,
      `  const bitmap = await createImageBitmap(await (await fetch(url)).blob());`,
      `  const texture = rt.texture({ size: [bitmap.width, bitmap.height], format: 'rgba8unorm' });`,
      `  rt.device.queue.copyExternalImageToTexture({ source: bitmap }, { texture: texture.texture as GPUTexture }, [bitmap.width, bitmap.height]);`,
      `  return texture;`,
      `}`,
    );
  if (uploads.has('1d'))
    out(
      '',
      `/** A 1d texture of RGBA8 texels. The runtime's textures are render targets too, and WebGPU`,
      ` *  draws into no 1d texture, so this one is WebGPU's own, which the runtime binds as it is. */`,
      `function uploaded1d(texels: Uint8Array<ArrayBuffer>) {`,
      `  const width = texels.length / 4;`,
      `  const texture = rt.device.createTexture({`,
      `    size: [width],`,
      `    dimension: '1d',`,
      `    format: 'rgba8unorm',`,
      `    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,`,
      `  });`,
      `  rt.device.queue.writeTexture({ texture }, texels, { bytesPerRow: width * 4 }, [width]);`,
      `  return texture;`,
      `}`,
    );
  if (uploads.has('drawn'))
    out(
      '',
      `/** A texture WebGPU writes no bytes into, a depth texture or a multisampled one, drawn a layer`,
      ` *  at a time from a staging copy by a small fill program, as the Playground draws it. */`,
      `function drawn(`,
      `  width: number,`,
      `  height: number,`,
      `  layers: (Uint8Array<ArrayBuffer> | Float32Array<ArrayBuffer>)[],`,
      `  { depth = false, samples = 1 }: { depth?: boolean; samples?: number },`,
      `) {`,
      `  const device = rt.device;`,
      `  const texture = device.createTexture({`,
      `    size: [width, height, layers.length],`,
      `    format: depth ? 'depth32float' : 'rgba8unorm',`,
      `    sampleCount: samples,`,
      `    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.RENDER_ATTACHMENT,`,
      `  });`,
      `  const staging = device.createTexture({`,
      `    size: [width, height, layers.length],`,
      `    format: depth ? 'r32float' : 'rgba8unorm',`,
      `    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,`,
      `  });`,
      `  layers.forEach((texels, layer) =>`,
      `    device.queue.writeTexture(`,
      `      { texture: staging, origin: [0, 0, layer] },`,
      `      texels,`,
      `      { bytesPerRow: width * 4, rowsPerImage: height },`,
      `      [width, height, 1],`,
      `    ),`,
      `  );`,
      `  // One triangle over the target per layer, which reads the layer from the instance index,`,
      `  // and a fragment that writes the staging texel as the depth or the colour.`,
      '  const code = `struct V { @builtin(position) p: vec4f, @location(0) @interpolate(flat) layer: u32 }',
      '@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) layer: u32) -> V {',
      '  let x = select(-1.0, 3.0, i == 1u);',
      '  let y = select(-1.0, 3.0, i == 2u);',
      '  return V(vec4f(x, y, 0.5, 1.0), layer);',
      '}',
      '@group(0) @binding(0) var src: texture_2d_array<f32>;',
      "@fragment fn fs(v: V) -> ${depth ? '@builtin(frag_depth) f32' : '@location(0) vec4f'} {",
      "  return textureLoad(src, vec2i(v.p.xy), i32(v.layer), 0)${depth ? '.r' : ''};",
      '}`;',
      `  const module = device.createShaderModule({ code });`,
      `  const pipeline = device.createRenderPipeline({`,
      `    layout: 'auto',`,
      `    vertex: { module, entryPoint: 'vs' },`,
      `    fragment: { module, entryPoint: 'fs', targets: depth ? [] : [{ format: 'rgba8unorm' }] },`,
      `    multisample: { count: samples },`,
      `    ...(depth`,
      `      ? { depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' } }`,
      `      : {}),`,
      `  });`,
      `  const group = device.createBindGroup({`,
      `    layout: pipeline.getBindGroupLayout(0),`,
      `    entries: [{ binding: 0, resource: staging.createView({ dimension: '2d-array' }) }],`,
      `  });`,
      `  const encoder = device.createCommandEncoder();`,
      `  layers.forEach((_, layer) => {`,
      `    const view = texture.createView({ dimension: '2d', baseArrayLayer: layer, arrayLayerCount: 1 });`,
      `    const pass = encoder.beginRenderPass(`,
      `      depth`,
      `        ? {`,
      `            colorAttachments: [],`,
      `            depthStencilAttachment: { view, depthClearValue: 1, depthLoadOp: 'clear', depthStoreOp: 'store' },`,
      `          }`,
      `        : { colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store' }] },`,
      `    );`,
      `    pass.setPipeline(pipeline);`,
      `    pass.setBindGroup(0, group);`,
      `    pass.draw(3, 1, 0, layer);`,
      `    pass.end();`,
      `  });`,
      `  device.queue.submit([encoder.finish()]);`,
      `  staging.destroy();`,
      `  return texture;`,
      `}`,
    );
  return `${lines.join('\n')}\n`;
}

// ── main.ts for a dispatch ───────────────────────────────────────────────────────────────

export function computeMainTs(p: ProgramFill, c: ComputeFill): string {
  const id = identifierOf(p.file);
  const lines: string[] = [];
  const out = (...more: string[]): void => {
    lines.push(...more);
  };
  const written = new Set(c.written);
  out(
    `// Runs ${p.file}'s compute entry \`${c.entry}\` once with the program runtime`,
    `// (typeshade/runtime), with the values the Playground gave its bindings, and lists what it`,
    `// wrote.`,
    `import { ${written.size > 0 ? 'array, ' : ''}createRuntime } from 'typeshade/runtime';`,
    `import ${id} from './${p.file}';`,
    '',
    `const main = document.querySelector('main')!;`,
    `if (!navigator.gpu) {`,
    `  document.body.insertAdjacentHTML('beforeend', '<p>This page runs on WebGPU, which this browser does not have.</p>');`,
    `  throw new Error('WebGPU is not available');`,
    `}`,
    `const rt = await createRuntime<GPUDevice>({ programs: [${id}] });`,
    `const ${c.entry}Pipeline = await rt.load(${id}).compute('${c.entry}');`,
    '',
    `// The values the Playground gave each binding. What the entry writes is an array() buffer,`,
    `// which stays on the device and is read back after the dispatch.`,
  );
  const names: string[] = [];
  const taken = new Set([...RESERVED_NAMES, id, 'main', 'show', 'picture', `${c.entry}Pipeline`]);
  const variable = (name: string): string => {
    let v = name;
    while (taken.has(v)) v = `${v}Value`;
    taken.add(v);
    return v;
  };
  for (const [name, value] of Object.entries(c.values)) {
    const expr = data(value, '');
    // A vector, a matrix or a fixed array a binding takes is written in the dispatch, where the
    // binding's type reads the literal as a tuple; a variable would widen it to number[].
    if (!written.has(name) && Array.isArray(value)) {
      names.push(`${key(name)}: ${expr}`);
      continue;
    }
    const v = variable(name);
    names.push(property(name, v));
    out(`const ${v} = ${written.has(name) ? `array(${expr})` : expr};`);
  }
  for (const [name, t] of Object.entries(c.storageTextures)) {
    const v = variable(name);
    names.push(property(name, v));
    out(
      `const ${v} = rt.texture({ size: [${t.width}, ${t.height}], format: '${t.format}', storage: true });`,
    );
  }
  const bindings = `{ ${names.join(', ')} }`;
  out(
    '',
    `const frame = rt.frame();`,
    `${bindings.length <= 60 ? `frame.dispatch(${c.entry}Pipeline, ${bindings}, ${c.workgroups});` : `frame.dispatch(\n  ${c.entry}Pipeline,\n  {\n${names.map((n) => `    ${n},`).join('\n')}\n  },\n  ${c.workgroups},\n);`}`,
    `await frame.submit();`,
  );
  for (const name of c.written) out(`show('${name}', await ${variableOf(name, names)}.read());`);
  for (const [name, t] of Object.entries(c.storageTextures))
    out(
      t.format === 'rgba8unorm'
        ? `picture('${name}', ${t.width}, ${t.height}, await ${variableOf(name, names)}.read());`
        : `show('${name}', '${t.width} × ${t.height} ${t.format}');`,
    );
  out(
    '',
    `/** One binding's value, under its name. */`,
    `function show(name: string, value: unknown): void {`,
    `  const pre = document.createElement('pre');`,
    `  pre.textContent = JSON.stringify(ArrayBuffer.isView(value) ? Array.from(value as Float32Array) : value);`,
    `  const title = document.createElement('h2');`,
    `  title.textContent = name;`,
    `  main.append(title, pre);`,
    `}`,
  );
  if (Object.values(c.storageTextures).some((t) => t.format === 'rgba8unorm'))
    out(
      '',
      `/** An RGBA8 storage texture, as a picture. */`,
      `function picture(name: string, width: number, height: number, bytes: Uint8Array): void {`,
      `  const canvas = document.createElement('canvas');`,
      `  canvas.width = width;`,
      `  canvas.height = height;`,
      `  canvas.getContext('2d')!.putImageData(new ImageData(new Uint8ClampedArray(bytes), width, height), 0, 0);`,
      `  const title = document.createElement('h2');`,
      `  title.textContent = name;`,
      `  main.append(title, canvas);`,
      `}`,
    );
  return `${lines.join('\n')}\n`;
}

