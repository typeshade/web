/** One run of numbers a host's `run()` returned, to plot as bars, or as an image when the call
 *  that made it names a width and a height. */
export interface ReturnSeries {
  readonly label: string;
  readonly values: readonly number[];
  readonly width?: number;
  readonly height?: number;
}

/** The most bands the plot stacks: more would make each too thin to read. */
export const MAX_SERIES = 4;

const MAX_DEPTH = 2;

function numbersOf(value: unknown): readonly number[] | undefined {
  if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
    if (value instanceof BigInt64Array || value instanceof BigUint64Array) return undefined;
    const items = Array.from(value as unknown as ArrayLike<number>);
    return items.length > 0 ? items : undefined;
  }
  if (Array.isArray(value) && value.length > 0 && value.every((v) => typeof v === 'number'))
    return value as number[];
  if (Array.isArray(value) && value.length > 0 && Array.isArray(value[0])) {
    const width = (value[0] as unknown[]).length;
    const rows = value.every(
      (row) =>
        Array.isArray(row) &&
        row.length === width &&
        width > 0 &&
        row.every((v) => typeof v === 'number'),
    );
    return rows ? (value as number[][]).flat() : undefined;
  }
  return undefined;
}

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && Object.getPrototypeOf(value) === Object.prototype;

/** A returned image, which the frame paints as pixels and does not plot. */
export function isImageLike(value: unknown): boolean {
  const image = isPlainObject(value) && isPlainObject(value.image) ? value.image : value;
  return isPlainObject(image) && image.rgba instanceof Uint8Array;
}

/** Which numbers of a returned value the frame plots, when the run drew nothing itself.
 *  - A typed array, an array of numbers, or an array of rows of numbers of one length (vectors,
 *    flattened row by row): one series. When the call's first two arguments are
 *    numbers whose product is its length, that series is an image of that width and height; a
 *    first argument alone, whose square is its length, makes a square image.
 *  - A number: one series of one bar.
 *  - An object: every typed array and array of numbers in it, to two levels, one series each;
 *    where it holds none, its numbers together as one series.
 *  - A string, a boolean, a Set, a Map, an image with pixels, nothing: no series. */
export function plotSeriesOf(result: unknown, args: readonly unknown[] = []): ReturnSeries[] {
  if (isImageLike(result)) return [];
  const direct = numbersOf(result);
  if (direct) {
    const [a, b] = args;
    const side = typeof b === 'number' ? b : a;
    const sized =
      typeof a === 'number' &&
      typeof side === 'number' &&
      a >= 2 &&
      side >= 2 &&
      a * side === direct.length;
    return [{ label: 'result', values: direct, ...(sized ? { width: a, height: side } : {}) }];
  }
  if (typeof result === 'number')
    return Number.isFinite(result) ? [{ label: 'result', values: [result] }] : [];
  if (!isPlainObject(result)) return [];
  const arrays: ReturnSeries[] = [];
  const scalars: number[] = [];
  const walk = (value: Record<string, unknown>, path: string, depth: number): void => {
    for (const [key, field] of Object.entries(value)) {
      const label = path ? `${path}.${key}` : key;
      const values = numbersOf(field);
      if (values) arrays.push({ label, values });
      else if (typeof field === 'number' && Number.isFinite(field)) scalars.push(field);
      else if (depth < MAX_DEPTH && isPlainObject(field)) walk(field, label, depth + 1);
    }
  };
  walk(result, '', 1);
  if (arrays.length > 0) return arrays.slice(0, MAX_SERIES);
  return scalars.length > 0 ? [{ label: 'result', values: scalars }] : [];
}
