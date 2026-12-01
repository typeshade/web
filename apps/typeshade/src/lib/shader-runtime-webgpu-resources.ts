import type { ResourceSpec, TextureSpec } from './shader-bindings.ts';
import { textureImage } from './shader-runtime-image.ts';

const align = (n: number, to: number): number => Math.ceil(Math.max(n, to) / to) * to;

/** The two small programs that fill a texture WebGPU will not take bytes for: a depth texture,
 *  which no copy may write, and a multisampled one, which only a render pass can. Each draws
 *  one fullscreen triangle per layer and reads the layer it is on from the instance index. */
const FILL_VERTEX = `struct V { @builtin(position) p: vec4f, @location(0) @interpolate(flat) layer: u32 }
@vertex fn vs(@builtin(vertex_index) i: u32, @builtin(instance_index) layer: u32) -> V {
  let x = select(-1.0, 3.0, i == 1u);
  let y = select(-1.0, 3.0, i == 2u);
  return V(vec4f(x, y, 0.5, 1.0), layer);
}
`;
const FILL_DEPTH = `${FILL_VERTEX}@group(0) @binding(0) var src: texture_2d_array<f32>;
@fragment fn fs(v: V) -> @builtin(frag_depth) f32 {
  return textureLoad(src, vec2i(v.p.xy), i32(v.layer), 0).r;
}
`;
const FILL_COLOUR = `${FILL_VERTEX}@group(0) @binding(0) var src: texture_2d_array<f32>;
@fragment fn fs(v: V) -> @location(0) vec4f {
  return textureLoad(src, vec2i(v.p.xy), i32(v.layer), 0);
}
`;

const fillPipelines = new WeakMap<GPUDevice, Map<string, GPURenderPipeline>>();

function fillPipeline(device: GPUDevice, depth: boolean, samples: number): GPURenderPipeline {
  let cache = fillPipelines.get(device);
  if (!cache) fillPipelines.set(device, (cache = new Map()));
  const key = `${depth ? 'depth' : 'colour'}/${samples}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const module = device.createShaderModule({ code: depth ? FILL_DEPTH : FILL_COLOUR });
  const made = device.createRenderPipeline({
    layout: 'auto',
    vertex: { module, entryPoint: 'vs' },
    fragment: { module, entryPoint: 'fs', targets: depth ? [] : [{ format: 'rgba8unorm' }] },
    primitive: { topology: 'triangle-list' },
    multisample: { count: samples },
    ...(depth
      ? {
          depthStencil: { format: 'depth32float', depthWriteEnabled: true, depthCompare: 'always' },
        }
      : {}),
  });
  cache.set(key, made);
  return made;
}

/** A texture as the reader chose it: written byte for byte where WebGPU allows that, and drawn
 *  into from a staging copy where it does not. */
function gpuTexture(device: GPUDevice, spec: TextureSpec): GPUTexture {
  const depth = spec.sample === 'depth';
  const samples = spec.dim === '2d-ms' ? 4 : 1;
  const drawn = depth || samples > 1;
  const format: GPUTextureFormat = depth
    ? 'depth32float'
    : spec.sample === 'uint'
      ? 'rgba8uint'
      : spec.sample === 'sint'
        ? 'rgba8sint'
        : 'rgba8unorm';
  const texture = device.createTexture({
    size: [spec.width, spec.height, spec.dim === '1d' ? 1 : spec.layers],
    dimension: spec.dim === '1d' ? '1d' : spec.dim === '3d' ? '3d' : '2d',
    format,
    sampleCount: samples,
    usage:
      GPUTextureUsage.TEXTURE_BINDING |
      (drawn ? GPUTextureUsage.RENDER_ATTACHMENT : GPUTextureUsage.COPY_DST),
  });
  if (!drawn) {
    for (let k = 0; k < spec.layers; k++) {
      device.queue.writeTexture(
        { texture, origin: [0, 0, k] },
        spec.texels[k]!,
        { bytesPerRow: spec.width * 4, rowsPerImage: spec.height },
        [spec.width, spec.height, 1],
      );
    }
    return texture;
  }
  // The staging copy is float per texel for depth and RGBA8 for colour, in a 2d array the
  // fill program reads a layer of at a time.
  const staging = device.createTexture({
    size: [spec.width, spec.height, spec.layers],
    format: depth ? 'r32float' : 'rgba8unorm',
    usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST,
  });
  for (let k = 0; k < spec.layers; k++) {
    const bytes = depth ? spec.depth![k]! : spec.texels[k]!;
    device.queue.writeTexture(
      { texture: staging, origin: [0, 0, k] },
      bytes,
      { bytesPerRow: spec.width * 4, rowsPerImage: spec.height },
      [spec.width, spec.height, 1],
    );
  }
  const pipeline = fillPipeline(device, depth, samples);
  const group = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: staging.createView({ dimension: '2d-array' }) }],
  });
  const encoder = device.createCommandEncoder();
  for (let k = 0; k < spec.layers; k++) {
    const view = texture.createView({ dimension: '2d', baseArrayLayer: k, arrayLayerCount: 1 });
    const pass = encoder.beginRenderPass(
      depth
        ? {
            colorAttachments: [],
            depthStencilAttachment: {
              view,
              depthClearValue: 1,
              depthLoadOp: 'clear',
              depthStoreOp: 'store',
            },
          }
        : {
            colorAttachments: [
              { view, clearValue: [0, 0, 0, 0], loadOp: 'clear', storeOp: 'store' },
            ],
          },
    );
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, group);
    pass.draw(3, 1, 0, k);
    pass.end();
  }
  device.queue.submit([encoder.finish()]);
  staging.destroy();
  return texture;
}

/** One of the reader's resources as a WebGPU object, and what to destroy with the pass. */
export async function gpuResource(
  device: GPUDevice,
  r: ResourceSpec,
): Promise<{ resource: GPUBindingResource; owned?: { destroy(): void } }> {
  switch (r.kind) {
    case 'texture': {
      if (r.imageUrl !== undefined) {
        const image = await textureImage(r);
        let texture: GPUTexture | undefined;
        try {
          if (!image) throw new Error(`No image for '${r.name}'`);
          const limit = device.limits.maxTextureDimension2D;
          if (image.width > limit || image.height > limit)
            throw new Error(`Image for '${r.name}' exceeds the WebGPU texture size limit`);
          texture = device.createTexture({
            size: [image.width, image.height],
            format: 'rgba8unorm',
            usage:
              GPUTextureUsage.TEXTURE_BINDING |
              GPUTextureUsage.COPY_DST |
              GPUTextureUsage.RENDER_ATTACHMENT,
          });
          device.queue.copyExternalImageToTexture({ source: image }, { texture }, [
            image.width,
            image.height,
          ]);
          return { resource: texture.createView(), owned: texture };
        } catch (error) {
          texture?.destroy();
          throw error;
        } finally {
          image?.close();
        }
      }
      const texture = gpuTexture(device, r);
      const dimension = r.dim === '2d-ms' ? '2d' : r.dim;
      return { resource: texture.createView({ dimension }), owned: texture };
    }
    case 'sampler':
      return {
        resource: device.createSampler({
          magFilter: r.filter,
          minFilter: r.filter,
          addressModeU: r.address,
          addressModeV: r.address,
          addressModeW: r.address,
          ...(r.comparison ? { compare: 'less-equal' as const } : {}),
        }),
      };
    case 'storage-buffer':
    case 'uniform-buffer': {
      const buffer = device.createBuffer({
        size: align(r.bytes.length, r.kind === 'uniform-buffer' ? 16 : 4),
        usage:
          (r.kind === 'uniform-buffer' ? GPUBufferUsage.UNIFORM : GPUBufferUsage.STORAGE) |
          GPUBufferUsage.COPY_DST |
          GPUBufferUsage.COPY_SRC,
      });
      if (r.bytes.length > 0)
        device.queue.writeBuffer(buffer, 0, r.bytes, 0, r.bytes.length - (r.bytes.length % 4));
      return { resource: { buffer }, owned: buffer };
    }
    case 'storage-texture': {
      const texture = device.createTexture({
        size: [r.width, r.height],
        format: r.format as GPUTextureFormat,
        usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.COPY_SRC,
      });
      return { resource: texture.createView(), owned: texture };
    }
  }
}

/** What a WebGPU pass draws into and reads beside its own resources, when it is one of
 *  several drawn each frame (compiler change 0026). A pass drawn alone has neither. */
