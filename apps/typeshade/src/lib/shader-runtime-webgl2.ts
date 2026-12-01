import type { FrameState, Pass, ShaderData } from './shader-runtime.ts';
import type { SamplerSpec, TextureSpec, ResourceSpec } from './shader-bindings.ts';
import { WHITE_TEXEL, textureImage } from './shader-runtime-image.ts';

function compile(gl: WebGL2RenderingContext, type: number, src: string): WebGLShader {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('createShader failed');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) ?? '';
    gl.deleteShader(sh);
    throw new Error(log || 'GLSL compile failed');
  }
  return sh;
}

// ── resources the reader binds ──────────────────────────────────────────────

interface GlTextures {
  /** Put every texture and sampler back on its unit. A program that shares its context with
   *  the other passes of a frame finds the units as the last pass left them. */
  rebind(): void;
  dispose(): void;
}

/** What a pass draws into and reads beside its own resources, when it is one of several drawn
 *  each frame (compiler change 0026). A pass drawn alone has neither. */
interface GlPassIo {
  /** The framebuffer this pass draws into; null is the canvas. */
  readonly target?: () => WebGLFramebuffer | null;
  /** The texture a binding named like a pass reads this frame. */
  readonly readPass?: (name: string) => WebGLTexture | null;
}

/** The sampler a WebGL2 texture unit reads through. GLSL pairs a texture with its sampler at
 *  emit and keeps one name, so the pairing is by kind: a depth texture takes the comparison
 *  sampler when the module has one, every other texture the first plain sampler. */
function samplerFor(
  texture: TextureSpec,
  samplers: readonly SamplerSpec[],
): SamplerSpec | undefined {
  if (texture.sample === 'depth')
    return samplers.find((s) => s.comparison) ?? samplers.find((s) => !s.comparison);
  return samplers.find((s) => !s.comparison);
}

const GL_WRAP = (gl: WebGL2RenderingContext, mode: SamplerSpec['address']): number =>
  mode === 'repeat' ? gl.REPEAT : mode === 'mirror-repeat' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;

function bindGlTextures(
  gl: WebGL2RenderingContext,
  prog: WebGLProgram,
  resources: readonly ResourceSpec[],
  firstUnit: number,
  readPass?: (name: string) => WebGLTexture | null,
  images: ReadonlyMap<TextureSpec, ImageBitmap> = new Map(),
): GlTextures {
  const textures: WebGLTexture[] = [];
  const samplers: WebGLSampler[] = [];
  /** Each unit this program reads, with what goes on it: its own texture, or a pass's. */
  const units: {
    unit: number;
    target: number;
    texture: WebGLTexture | null;
    pass?: string;
    sampler: WebGLSampler;
  }[] = [];
  const dispose = (): void => {
    for (const t of textures) gl.deleteTexture(t);
    for (const s of samplers) gl.deleteSampler(s);
  };
  const specs = resources.filter((r): r is TextureSpec => r.kind === 'texture');
  const samplerSpecs = resources.filter((r): r is SamplerSpec => r.kind === 'sampler');
  try {
    specs.forEach((spec, i) => {
      const loc = gl.getUniformLocation(prog, spec.name);
      // A texture the emitted GLSL never reads has no uniform: nothing to bind.
      if (!loc) return;
      const unit = firstUnit + i;
      const target =
        spec.dim === '2d'
          ? gl.TEXTURE_2D
          : spec.dim === '2d-array'
            ? gl.TEXTURE_2D_ARRAY
            : spec.dim === 'cube'
              ? gl.TEXTURE_CUBE_MAP
              : spec.dim === '3d'
                ? gl.TEXTURE_3D
                : null;
      if (target === null) throw new Error(`WebGL2 has no ${spec.dim} texture for '${spec.name}'`);
      if (spec.pass !== undefined) {
        // A pass's output: the composite owns the texture and hands this frame's one to
        // `rebind`. Only the sampler state is this program's.
        const chosen = samplerFor(spec, samplerSpecs);
        const sampler = gl.createSampler();
        if (!sampler) throw new Error('createSampler failed');
        samplers.push(sampler);
        const filter = chosen?.filter === 'nearest' ? gl.NEAREST : gl.LINEAR;
        gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, filter);
        gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, filter);
        const wrap = GL_WRAP(gl, chosen?.address ?? 'clamp-to-edge');
        gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, wrap);
        gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, wrap);
        gl.uniform1i(loc, unit);
        units.push({ unit, target, texture: null, pass: spec.pass, sampler });
        return;
      }
      const tex = gl.createTexture();
      if (!tex) throw new Error('createTexture failed');
      textures.push(tex);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(target, tex);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      const depth = spec.sample === 'depth';
      const internal = depth
        ? gl.DEPTH_COMPONENT32F
        : spec.sample === 'uint'
          ? gl.RGBA8UI
          : spec.sample === 'sint'
            ? gl.RGBA8I
            : gl.RGBA8;
      const format = depth
        ? gl.DEPTH_COMPONENT
        : spec.sample === 'float'
          ? gl.RGBA
          : gl.RGBA_INTEGER;
      const type = depth ? gl.FLOAT : spec.sample === 'sint' ? gl.BYTE : gl.UNSIGNED_BYTE;
      const layer = (k: number): ArrayBufferView => {
        if (depth) return spec.depth![k]!;
        const bytes = spec.texels[k]!;
        return spec.sample === 'sint'
          ? new Int8Array(bytes.buffer, bytes.byteOffset, bytes.length)
          : bytes;
      };
      if (target === gl.TEXTURE_2D) {
        const image = images.get(spec);
        if (image) {
          const limit = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
          if (image.width > limit || image.height > limit)
            throw new Error(`Image for '${spec.name}' exceeds the WebGL2 texture size limit`);
          gl.texImage2D(target, 0, internal, format, type, image);
        } else {
          gl.texImage2D(target, 0, internal, spec.width, spec.height, 0, format, type, layer(0));
        }
      } else if (target === gl.TEXTURE_CUBE_MAP) {
        for (let f = 0; f < 6; f++) {
          gl.texImage2D(
            gl.TEXTURE_CUBE_MAP_POSITIVE_X + f,
            0,
            internal,
            spec.width,
            spec.height,
            0,
            format,
            type,
            layer(f),
          );
        }
      } else {
        gl.texImage3D(
          target,
          0,
          internal,
          spec.width,
          spec.height,
          spec.layers,
          0,
          format,
          type,
          null,
        );
        for (let k = 0; k < spec.layers; k++) {
          gl.texSubImage3D(target, 0, 0, 0, k, spec.width, spec.height, 1, format, type, layer(k));
        }
      }
      gl.texParameteri(target, gl.TEXTURE_MAX_LEVEL, 0);
      const chosen = samplerFor(spec, samplerSpecs);
      const sampler = gl.createSampler();
      if (!sampler) throw new Error('createSampler failed');
      samplers.push(sampler);
      // A depth or an integer texture is not filterable in WebGL2, so it reads nearest
      // whatever the reader picked; linear on one of them leaves the unit incomplete and
      // every read returns zero.
      const filter =
        chosen?.filter === 'linear' && spec.sample === 'float' ? gl.LINEAR : gl.NEAREST;
      gl.samplerParameteri(sampler, gl.TEXTURE_MIN_FILTER, filter);
      gl.samplerParameteri(sampler, gl.TEXTURE_MAG_FILTER, filter);
      const wrap = GL_WRAP(gl, chosen?.address ?? 'clamp-to-edge');
      gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_S, wrap);
      gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_T, wrap);
      gl.samplerParameteri(sampler, gl.TEXTURE_WRAP_R, wrap);
      if (depth && chosen?.comparison) {
        gl.samplerParameteri(sampler, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
        gl.samplerParameteri(sampler, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
      }
      gl.bindSampler(unit, sampler);
      gl.uniform1i(loc, unit);
      units.push({ unit, target, texture: tex, sampler });
    });
  } catch (error) {
    dispose();
    throw error;
  }
  const rebind = (): void => {
    for (const u of units) {
      gl.activeTexture(gl.TEXTURE0 + u.unit);
      gl.bindTexture(u.target, u.pass !== undefined ? (readPass?.(u.pass) ?? null) : u.texture);
      gl.bindSampler(u.unit, u.sampler);
    }
    gl.activeTexture(gl.TEXTURE0);
  };
  return { rebind, dispose };
}

export async function createWebGl2Pass(
  canvas: HTMLCanvasElement,
  data: ShaderData,
  state: FrameState,
  io: GlPassIo = {},
): Promise<Pass> {
  const images = new Map<TextureSpec, ImageBitmap>();
  try {
    for (const resource of data.layout.resources ?? []) {
      if (resource.kind !== 'texture') continue;
      const image = await textureImage(resource);
      if (image) images.set(resource, image);
    }
    // No asynchronous work occurs while GL state is being assembled: the previous pass
    // may still render during image loading without changing a half-built pass's state.
    return createWebGl2PassReady(canvas, data, state, io, images);
  } finally {
    for (const image of images.values()) image.close();
  }
}

function createWebGl2PassReady(
  canvas: HTMLCanvasElement,
  data: ShaderData,
  state: FrameState,
  io: GlPassIo = {},
  images: ReadonlyMap<TextureSpec, ImageBitmap> = new Map(),
): Pass {
  // alpha:true + a transparent clear: a pass that stops drawing reveals the page behind it.
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: false });
  if (!gl) throw new Error('no WebGL2 context');

  // Every object made from here is dropped if a later step throws: a live example rebuilds
  // its pass on every edit, and a leaked program per failed edit is a leak per keystroke.
  const built: { vs?: WebGLShader; fs?: WebGLShader; prog?: WebGLProgram } = {};
  const abandon = (error: unknown): never => {
    if (built.prog) gl.deleteProgram(built.prog);
    if (built.vs) gl.deleteShader(built.vs);
    if (built.fs) gl.deleteShader(built.fs);
    throw error;
  };
  let vs: WebGLShader;
  let fs: WebGLShader;
  let prog: WebGLProgram;
  try {
    vs = built.vs = compile(gl, gl.VERTEX_SHADER, data.vertex);
    fs = built.fs = compile(gl, gl.FRAGMENT_SHADER, data.fragment);
    const created = gl.createProgram();
    if (!created) throw new Error('createProgram failed');
    prog = built.prog = created;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      throw new Error(gl.getProgramInfoLog(prog) || 'GLSL link failed');
    }
  } catch (error) {
    return abandon(error);
  }
  gl.useProgram(prog);

  let ubo: WebGLBuffer | null = null;
  if (state.data) {
    // GLSL binds the block by the struct name reflect() reported, see ShaderLayout.block.
    const idx = gl.getUniformBlockIndex(prog, data.layout.block);
    if (idx === gl.INVALID_INDEX) abandon(new Error(`no uniform block '${data.layout.block}'`));
    ubo = gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
    gl.bufferData(gl.UNIFORM_BUFFER, state.byteLength, gl.DYNAMIC_DRAW);
    gl.uniformBlockBinding(prog, idx, 0);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
  }
  // Every later block on a binding point of its own, after the first block's 0. A block the
  // linked program does not read has no index and nothing to bind.
  const moreUbos: { ubo: WebGLBuffer; data: Float32Array<ArrayBuffer> }[] = [];
  state.more.forEach((block, i) => {
    const idx = gl.getUniformBlockIndex(prog, block.layout.block);
    if (idx === gl.INVALID_INDEX) return;
    const buffer = gl.createBuffer();
    if (!buffer) return;
    gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
    gl.bufferData(gl.UNIFORM_BUFFER, block.data.byteLength, gl.DYNAMIC_DRAW);
    gl.uniformBlockBinding(prog, idx, i + 1);
    gl.bindBufferBase(gl.UNIFORM_BUFFER, i + 1, buffer);
    moreUbos.push({ ubo: buffer, data: block.data });
  });

  // The compiler's fp64 fast-math guard: a 1×1 white texel the emitted df64 helpers multiply
  // by, so no driver can constant-fold the error terms away.
  const guards: WebGLTexture[] = [];
  const guardUnits: number[] = [];
  data.layout.textures.forEach((t, i) => {
    const loc = gl.getUniformLocation(prog, t.name);
    if (!loc) return;
    const tex = gl.createTexture();
    if (!tex) return;
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, WHITE_TEXEL);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.uniform1i(loc, i);
    guards.push(tex);
    guardUnits.push(i);
  });
  // The textures the reader bound, each on a unit after the guards, with the sampler it is
  // read through. GLSL ES 3.00 has no separate sampler: the emit folds each texture and its
  // sampler into one `sampler2D`, so the sampler's state goes on the unit as a sampler object.
  let bound: GlTextures;
  try {
    bound = bindGlTextures(
      gl,
      prog,
      data.layout.resources ?? [],
      data.layout.textures.length,
      io.readPass,
      images,
    );
  } catch (error) {
    for (const t of guards) gl.deleteTexture(t);
    if (ubo) gl.deleteBuffer(ubo);
    for (const m of moreUbos) gl.deleteBuffer(m.ubo);
    return abandon(error);
  }
  gl.activeTexture(gl.TEXTURE0);

  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  // The reader's vertices, when the vertex entry reads them. GLSL declares each input with
  // its `layout(location = n)`, so the attribute is bound by that number.
  let vbo: WebGLBuffer | null = null;
  const vertices = data.layout.vertexBuffer;
  if (vertices) {
    vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, vertices.data, gl.STATIC_DRAW);
    for (const a of vertices.attributes) {
      gl.enableVertexAttribArray(a.location);
      gl.vertexAttribPointer(a.location, a.components, gl.FLOAT, false, vertices.stride, a.offset);
    }
  }

  // A fence after each frame says when the GPU has finished it.
  let fence: WebGLSync | null = null;
  let submitted = 0;
  let frameMs = 0;
  /** The binding point each later block went on, beside the first block's 0. */
  const morePoints = moreUbos.map((_, i) => i + 1);
  return {
    draw(): void {
      // Every piece of state this program reads goes back on the context first: the other
      // passes of a frame (change 0026) share it and leave their own program, vertex array,
      // blocks and units behind. A program drawn alone finds them as it left them.
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      if (ubo && state.data) {
        gl.bindBuffer(gl.UNIFORM_BUFFER, ubo);
        gl.bufferSubData(gl.UNIFORM_BUFFER, 0, state.data);
        gl.bindBufferBase(gl.UNIFORM_BUFFER, 0, ubo);
      }
      moreUbos.forEach((m, i) => {
        gl.bindBuffer(gl.UNIFORM_BUFFER, m.ubo);
        gl.bufferSubData(gl.UNIFORM_BUFFER, 0, m.data);
        gl.bindBufferBase(gl.UNIFORM_BUFFER, morePoints[i]!, m.ubo);
      });
      guards.forEach((t, i) => {
        const unit = guardUnits[i]!;
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.bindSampler(unit, null);
      });
      bound.rebind();
      gl.bindFramebuffer(gl.FRAMEBUFFER, io.target?.() ?? null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      if (fence) gl.deleteSync(fence);
      fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      submitted = performance.now();
      gl.flush();
    },
    busy(): boolean {
      if (!fence) return false;
      if (gl.getSyncParameter(fence, gl.SYNC_STATUS) !== gl.SIGNALED) return true;
      gl.deleteSync(fence);
      fence = null;
      frameMs = performance.now() - submitted;
      return false;
    },
    lastFrameMs: () => frameMs,
    dispose(release: boolean): void {
      // Clear before tearing down, so a stopped mount shows the still image beneath it. A
      // swap keeps the frame: the new pass is about to draw over it.
      if (release) {
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      if (fence) gl.deleteSync(fence);
      for (const t of guards) gl.deleteTexture(t);
      bound.dispose();
      if (vbo) gl.deleteBuffer(vbo);
      if (ubo) gl.deleteBuffer(ubo);
      for (const m of moreUbos) gl.deleteBuffer(m.ubo);
      if (vao) gl.deleteVertexArray(vao);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      if (release) gl.getExtension('WEBGL_lose_context')?.loseContext();
    },
    onLost(handler): void {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        handler();
      });
    },
  };
}
