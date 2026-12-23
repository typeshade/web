// What run() returned, as data the Playground can draw. The host frame builds it with
// `describeResult`; the page turns it into a table, bars or a tree with `renderResult`
// (result-view.ts). Everything here is plain data, so it crosses postMessage as it is.

/** How many entries of an array travel to the page. The page shows fewer until asked. */
export const RESULT_CAP = 512;

export type JsonNode =
  | null
  | boolean
  | string
  | { readonly num: string }
  | readonly JsonNode[]
  | { readonly [key: string]: JsonNode };

export type ResultData =
  | { readonly kind: 'number'; readonly value: number | string }
  | {
      readonly kind: 'array';
      /** Constructor name, such as `Float32Array` or `Array`. */
      readonly type: string;
      readonly length: number;
      /** The first RESULT_CAP entries. Bigints arrive as strings. */
      readonly values: readonly (number | string)[];
      /** Non-negative integer counts that fit a bar chart: a Uint32Array or Uint16Array of up to 256. */
      readonly histogram: boolean;
    }
  | { readonly kind: 'json'; readonly type: string; readonly tree: JsonNode };

const HISTOGRAM_TYPES = new Set(['Uint32Array', 'Uint16Array']);
const MAX_BINS = 256;
const MAX_DEPTH = 4;
const MAX_KEYS = 50;

function toNode(value: unknown, depth: number): JsonNode {
  if (value === null || value === undefined) return null;
  if (typeof value === 'number' || typeof value === 'bigint') return { num: String(value) };
  if (typeof value === 'boolean' || typeof value === 'string') return value;
  if (typeof value === 'function') return `[function ${value.name || 'anonymous'}]`;
  if (typeof value !== 'object') return String(value);
  if (value instanceof Error) return `${value.name}: ${value.message}`;
  if (depth >= MAX_DEPTH) return Array.isArray(value) ? '[…]' : '{…}';
  if (ArrayBuffer.isView(value) && !(value instanceof DataView)) {
    const items = value as unknown as ArrayLike<number | bigint>;
    const head = Array.from({ length: Math.min(items.length, MAX_KEYS) }, (_, i) =>
      toNode(items[i], depth + 1),
    );
    return items.length > MAX_KEYS ? [...head, `… ${items.length - MAX_KEYS} more`] : head;
  }
  const list = value instanceof Set ? [...value] : Array.isArray(value) ? value : undefined;
  if (list) {
    const head = list.slice(0, MAX_KEYS).map((item) => toNode(item, depth + 1));
    return list.length > MAX_KEYS ? [...head, `… ${list.length - MAX_KEYS} more`] : head;
  }
  const entries: [string, unknown][] =
    value instanceof Map
      ? [...value].map(([k, v]) => [String(k), v])
      : Object.entries(value as Record<string, unknown>);
  const out: Record<string, JsonNode> = {};
  for (const [key, item] of entries.slice(0, MAX_KEYS)) out[key] = toNode(item, depth + 1);
  if (entries.length > MAX_KEYS) out['…'] = `${entries.length - MAX_KEYS} more`;
  return out;
}

/** The structured form of `value`, or undefined for what the one-line text says best (a string,
 *  undefined, a function, an error). */
export function describeResult(value: unknown): ResultData | undefined {
  if (typeof value === 'number') return { kind: 'number', value };
  if (typeof value === 'bigint') return { kind: 'number', value: String(value) };
  if (value === null || typeof value !== 'object' || value instanceof Error) return undefined;
  if (typeof HTMLElement !== 'undefined' && value instanceof HTMLElement) return undefined;
  const type = value.constructor?.name ?? 'Object';
  const isTyped = ArrayBuffer.isView(value) && !(value instanceof DataView);
  const isNumbers = (list: ArrayLike<unknown>): boolean =>
    list.length > 0 &&
    Array.from({ length: Math.min(list.length, RESULT_CAP) }, (_, i) => list[i]).every(
      (item) => typeof item === 'number' || typeof item === 'bigint',
    );
  if (isTyped || (Array.isArray(value) && isNumbers(value))) {
    const items = value as unknown as ArrayLike<number | bigint>;
    const values = Array.from({ length: Math.min(items.length, RESULT_CAP) }, (_, i) => {
      const item = items[i]!;
      if (typeof item === 'bigint') return String(item);
      // A Float32 holds about seven digits; the rest of its double is noise.
      return type === 'Float32Array' && Number.isFinite(item) ? Number(item.toPrecision(7)) : item;
    });
    const histogram =
      HISTOGRAM_TYPES.has(type) &&
      items.length >= 2 &&
      items.length <= MAX_BINS &&
      values.every((v) => typeof v === 'number' && v >= 0);
    return { kind: 'array', type, length: items.length, values, histogram };
  }
  return { kind: 'json', type, tree: toNode(value, 0) };
}

/** A number for reading: integers as they are, others to twelve significant digits without float
 *  noise (0.30000000000000004 shows as 0.3). */
export function formatNumber(value: number | string): string {
  if (typeof value === 'string') {
    if (/^-?\d+$/.test(value)) return value;
    value = Number(value);
  }
  if (!Number.isFinite(value) || Number.isInteger(value)) return String(value);
  const text = String(Number(value.toPrecision(12)));
  return /e/.test(text) ? Number(value.toPrecision(12)).toExponential() : text;
}
