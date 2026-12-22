import type { FrameState, Pass, ShaderData } from './shader-runtime.ts';
import type { ResourceSpec } from './shader-bindings.ts';
import type { Pack } from '../../vendor/shader-dsl/src/runtime.ts';
import { sharedDevice } from './shader-runtime.ts';
import {
  renderProgram,
  uniformBindings,
  reachedBindings,
  captureRenderFrame,
} from './render-runtime.ts';

/** The layout entry one of the reader's resources takes. A resource a render pass writes is
 *  visible to the fragment stage alone, since WebGPU gives the vertex stage no writable
 *  storage. */
export function gpuLayoutEntry(r: ResourceSpec, visibility: number): GPUBindGroupLayoutEntry {
  const writable =
    (r.kind === 'storage-buffer' && !r.readOnly) ||
    (r.kind === 'storage-texture' && r.access !== 'read-only');
  const stages = writable ? visibility & ~GPUShaderStage.VERTEX : visibility;
  switch (r.kind) {
    case 'texture':
      return {
        binding: r.binding,
        visibility: stages,
        texture: {
          // A multisampled float texture cannot be filtered, and WebGPU asks for it by name.
          sampleType:
            r.sample === 'float' ? (r.dim === '2d-ms' ? 'unfilterable-float' : 'float') : r.sample,
          viewDimension: r.dim === '2d-ms' ? '2d' : r.dim,
          multisampled: r.dim === '2d-ms',
        },
      };
    case 'sampler':
      return {
        binding: r.binding,
        visibility: stages,
        sampler: {
          type: r.comparison ? 'comparison' : r.filter === 'linear' ? 'filtering' : 'non-filtering',
        },
      };
    case 'storage-buffer':
      return {
        binding: r.binding,
        visibility: stages,
        buffer: { type: r.readOnly ? 'read-only-storage' : 'storage' },
      };
    case 'storage-texture':
      return {
        binding: r.binding,
        visibility: stages,
        storageTexture: {
          access: r.access,
          format: r.format as GPUTextureFormat,
          viewDimension: '2d',
        },
      };
    case 'uniform-buffer':
      return { binding: r.binding, visibility: stages, buffer: { type: 'uniform' } };
  }
}

interface GpuPassIo {
  /** The texture this pass draws into, in place of the canvas. */
  readonly target?: { readonly format: GPUTextureFormat; view(): GPUTextureView };
  /** The texture view a binding named like a pass reads this frame. */
  readonly readPass?: (name: string) => GPUTextureView | null;
}

export async function createWebGpuPass(
  canvas: HTMLCanvasElement,
  data: ShaderData,
  state: FrameState,
  io: GpuPassIo = {},
): Promise<Pass> {
  const device = await sharedDevice(data.manifest.features);
  if (!device) throw new Error('no WebGPU device');
  const format = io.target?.format ?? navigator.gpu.getPreferredCanvasFormat();
  const renderState = {
    vertex: data.layout.vertexEntry,
    fragment: data.layout.fragmentEntry,
    targets: [format],
    constants: data.constants,
  };
  const { owner, pipeline } = await renderProgram(
    device,
    data.manifest,
    renderState.vertex,
    renderState.fragment,
    format,
    data.constants,
  );
  const resources: Record<string, unknown> = {};
  const owned: { destroy(): void }[] = [];
  const passTextures: { name: string; pass: string }[] = [];
  try {
    for (const r of data.layout.resources ?? []) {
      if (r.kind === 'texture' && r.pass !== undefined) {
        passTextures.push({ name: r.name, pass: r.pass });
        continue;
      }
      const { gpuResource } = await import('./shader-runtime-webgpu-resources.ts');
      const made = await gpuResource(device, r);
      if (made.owned) owned.push(made.owned);
      resources[r.name] = 'buffer' in made.resource ? made.resource.buffer : made.resource;
    }
  } catch (error) {
    for (const o of owned) o.destroy();
    void owner.dispose();
    throw error;
  }
  const ctx = io.target ? null : canvas.getContext('webgpu');
  if (!io.target && !ctx) {
    for (const o of owned) o.destroy();
    void owner.dispose();
    throw new Error('no WebGPU canvas context');
  }
  ctx?.configure({ device, format, alphaMode: 'premultiplied' });
  const targetView = (): GPUTextureView =>
    io.target ? io.target.view() : ctx!.getCurrentTexture().createView();
  const geometry = { count: 3, vertices: data.layout.vertexBuffer?.data };
  const bindingsNow = (manifest: Pack): Record<string, unknown> => {
    const values = { ...resources, ...uniformBindings(manifest, data.layout, state) };
    for (const t of passTextures) {
      const view = io.readPass?.(t.pass);
      if (!view) throw new Error(`no output for the pass '${t.pass}'`);
      values[t.name] = view;
    }
    return reachedBindings(manifest, renderState.vertex, renderState.fragment, values);
  };
  let disposed = false;
  let inFlight = false;
  let frameMs = 0;
  let lost: (() => void) | undefined;
  let failed: unknown;
  return {
    busy() {
      if (failed) throw failed;
      return inFlight;
    },
    lastFrameMs: () => frameMs,
    draw() {
      if (disposed) return;
      const frame = owner.frame();
      frame.pass({ color: [targetView()] }, (pass) =>
        pass.draw(pipeline, bindingsNow(data.manifest), geometry),
      );
      const started = performance.now();
      inFlight = true;
      void frame.submit().then(
        () => {
          inFlight = false;
          frameMs = performance.now() - started;
        },
        (error: unknown) => {
          inFlight = false;
          failed = error;
          lost?.();
        },
      );
    },
    async captureConsole(capture) {
      if (disposed) throw new Error('the program on the canvas has been replaced');
      const values = bindingsNow(capture.manifest);
      const width = canvas.width;
      const height = canvas.height;
      return captureRenderFrame(
        device,
        capture.manifest,
        renderState,
        values,
        geometry,
        width,
        height,
        capture.words,
        capture.scissor,
      );
    },
    dispose(release) {
      disposed = true;
      for (const o of owned) o.destroy();
      void owner.dispose();
      if (release) ctx?.unconfigure();
    },
    onLost(handler) {
      lost = handler;
      void device.lost.then(() => {
        if (!disposed) handler();
      });
    },
  };
}
