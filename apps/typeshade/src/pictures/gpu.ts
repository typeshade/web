import { createDevice } from 'typeshade/runtime';

declare global {
  interface Window {
    /** The head of the page asks for a device before anything else is there (scripts/early-picture.mjs). */
    earlyGpu?: Promise<GPUDevice | null | undefined>;
    /** What the worker of the Irworobongdo sends, or null where it failed. It starts there too. */
    earlyStrokes?: Promise<unknown>;
  }
}

/** The device of a picture, or null where the browser has none. */
export async function openGpu() {
  // The first picture takes the early one. The picture of the other theme opens its own.
  const early = window.earlyGpu;
  window.earlyGpu = undefined;
  const raw = (await early) ?? (await (await navigator.gpu?.requestAdapter())?.requestDevice());
  if (!raw) return null;
  return {
    raw,
    device: await createDevice({ device: raw }),
    format: navigator.gpu.getPreferredCanvasFormat(),
  };
}
