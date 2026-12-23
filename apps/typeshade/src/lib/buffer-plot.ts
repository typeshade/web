/** A storage texture the way a readback gives it: `r32float` is drawn as a grey ramp, any other
 *  format as its first three bytes of RGBA. */
export interface PlotImage {
  readonly width: number;
  readonly height: number;
  readonly format: string;
  readonly bytes: Uint8Array;
}

/** What one panel of a plot holds: a buffer's numbers, or an image, which wins. */
export interface PlotPanel {
  readonly values?: readonly number[] | undefined;
  readonly image?: PlotImage | undefined;
}

export interface PlotColors {
  readonly ground: string;
  readonly accent: string;
  readonly muted: string;
}

const SHOWN_BARS = 256;

function drawImage(
  context: CanvasRenderingContext2D,
  image: PlotImage,
  region: { x: number; y: number; width: number; height: number },
): void {
  const { width, height, format, bytes } = image;
  const rgba = new Uint8ClampedArray(width * height * 4);
  const floats =
    format === 'r32float'
      ? new Float32Array(bytes.buffer, bytes.byteOffset, width * height)
      : undefined;
  let top = 0;
  if (floats) for (const v of floats) if (Number.isFinite(v)) top = Math.max(top, Math.abs(v));
  for (let i = 0; i < width * height; i++) {
    if (floats) {
      const g = top > 0 ? Math.round((Math.abs(floats[i]!) / top) * 255) : 0;
      rgba.set([g, g, g, 255], i * 4);
    } else {
      rgba.set([bytes[i * 4]!, bytes[i * 4 + 1]!, bytes[i * 4 + 2]!, 255], i * 4);
    }
  }
  const scratch = document.createElement('canvas');
  scratch.width = width;
  scratch.height = height;
  scratch.getContext('2d')?.putImageData(new ImageData(rgba, width, height), 0, 0);
  const side = Math.min(region.width, region.height);
  context.imageSmoothingEnabled = false;
  context.drawImage(
    scratch,
    region.x + (region.width - side) / 2,
    region.y + (region.height - side) / 2,
    side,
    side,
  );
}

function drawBars(
  context: CanvasRenderingContext2D,
  values: readonly number[],
  region: { x: number; y: number; width: number; height: number },
  colors: PlotColors,
  dpr: number,
): void {
  // A buffer longer than what the entry wrote ends in the zeros it started from, so the plot
  // stops a little past the last element that is not zero.
  let last = values.length - 1;
  while (last > 0 && values[last] === 0) last -= 1;
  const series = values.slice(
    0,
    Math.min(values.length, Math.max(8, last + 1 + Math.ceil((last + 1) / 8))),
  );
  const shown =
    series.length > SHOWN_BARS
      ? Array.from(
          { length: SHOWN_BARS },
          (_, i) => series[Math.floor((i * series.length) / SHOWN_BARS)]!,
        )
      : [...series];
  const finite = shown.filter(Number.isFinite);
  const low = Math.min(0, ...finite);
  const high = Math.max(0, ...finite);
  const span = high - low || 1;
  const pad = Math.min(12 * dpr, region.height / 8);
  const h = region.height - pad * 2;
  const zero = region.y + pad + h * (high / span);
  const w = (region.width - pad * 2) / shown.length;
  context.fillStyle = colors.accent;
  shown.forEach((v, i) => {
    if (!Number.isFinite(v)) return;
    const y = region.y + pad + h * ((high - v) / span);
    context.fillRect(
      region.x + pad + i * w,
      Math.min(y, zero),
      Math.max(1, w - (w > 3 ? 1 : 0)),
      Math.max(1, Math.abs(zero - y)),
    );
  });
  context.fillStyle = colors.muted;
  context.fillRect(region.x + pad, zero, region.width - pad * 2, Math.max(1, dpr));
}

/** Draws what a run wrote onto `node`, whose size the caller has set: each panel's numbers as
 *  bars, or its image as the image it is, the panels stacked top to bottom in equal bands.
 *  The Playground's compute plot and the host frame's plot of a returned value share this. */
export function drawPlot(
  node: HTMLCanvasElement,
  panels: readonly PlotPanel[],
  colors: PlotColors,
  dpr: number,
): boolean {
  const context = node.getContext('2d');
  if (!context) return false;
  context.fillStyle = colors.ground;
  context.fillRect(0, 0, node.width, node.height);
  const band = node.height / Math.max(1, panels.length);
  panels.forEach((panel, i) => {
    const region = { x: 0, y: i * band, width: node.width, height: band };
    if (panel.image) drawImage(context, panel.image, region);
    else if (panel.values && panel.values.length > 0)
      drawBars(context, panel.values, region, colors, dpr);
  });
  return true;
}
