import { formatNumber, type JsonNode, type ResultData } from './result-data.ts';

export interface ResultLabels {
  readonly index: string;
  readonly value: string;
  readonly bin: string;
  readonly count: string;
  readonly showMore: string;
  readonly showLess: string;
  /** `{shown}` of `{length}` entries. */
  readonly range: (shown: number, length: number) => string;
}

const FIRST_ROWS = 16;
const ROW_STEP = 64;

const el = <K extends keyof HTMLElementTagNameMap>(
  tag: K,
  className?: string,
  text?: string,
): HTMLElementTagNameMap[K] => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
};

function table(data: Extract<ResultData, { kind: 'array' }>, labels: ResultLabels): HTMLElement {
  const wrap = el('div', 'result-array');
  const table = el('table', 'result-table');
  const head = table.createTHead().insertRow();
  for (const label of [labels.index, labels.value]) head.append(el('th', undefined, label));
  const body = table.createTBody();
  const foot = el('p', 'result-foot');
  const more = el('button', 'result-more', labels.showMore);
  more.type = 'button';
  let shown = 0;
  const grow = (count: number): void => {
    const end = Math.min(data.values.length, shown + count);
    for (; shown < end; shown++) {
      const row = body.insertRow();
      row.append(
        el('td', undefined, String(shown)),
        el('td', undefined, formatNumber(data.values[shown]!)),
      );
    }
    const partial = shown < data.length;
    foot.textContent = partial ? labels.range(shown, data.length) : '';
    more.hidden = shown >= data.values.length;
    foot.append(more);
  };
  more.addEventListener('click', () => grow(ROW_STEP));
  grow(FIRST_ROWS);
  wrap.append(table, foot);
  return wrap;
}

function bars(data: Extract<ResultData, { kind: 'array' }>, labels: ResultLabels): HTMLElement {
  const counts = data.values as readonly number[];
  const peak = Math.max(1, ...counts);
  const chart = el('div', 'result-bars');
  chart.setAttribute('role', 'img');
  chart.setAttribute(
    'aria-label',
    `${data.type}(${data.length}), ${labels.bin} 0–${data.length - 1}, max ${peak}`,
  );
  counts.forEach((count, bin) => {
    const bar = el('span', 'result-bar');
    bar.style.height = `${Math.max(count > 0 ? 2 : 0, (count / peak) * 100)}%`;
    bar.title = `${labels.bin} ${bin}: ${count}`;
    chart.append(bar);
  });
  return chart;
}

function tree(node: JsonNode, key?: string): HTMLElement {
  const label = key === undefined ? '' : `${key}: `;
  if (
    node !== null &&
    typeof node === 'object' &&
    !('num' in node && typeof node.num === 'string')
  ) {
    const entries = Array.isArray(node)
      ? (node as readonly JsonNode[]).map((item, i): [string, JsonNode] => [String(i), item])
      : Object.entries(node as Record<string, JsonNode>);
    const details = el('details', 'result-node');
    details.open = true;
    details.append(
      el(
        'summary',
        undefined,
        `${label}${Array.isArray(node) ? `[${entries.length}]` : `{${entries.length}}`}`,
      ),
    );
    for (const [k, item] of entries) details.append(tree(item, k));
    return details;
  }
  const leaf = el('div', 'result-leaf');
  const text =
    node === null
      ? 'null'
      : typeof node === 'string'
        ? JSON.stringify(node)
        : typeof node === 'boolean'
          ? String(node)
          : formatNumber((node as { num: string }).num);
  leaf.textContent = `${label}${text}`;
  return leaf;
}

/** Fills `target` with the view of `data` and returns true; the one-line text stays the
 *  fallback for what has none. */
export function renderResult(target: HTMLElement, data: ResultData, labels: ResultLabels): void {
  target.replaceChildren();
  if (data.kind === 'number') {
    target.append(el('p', 'result-number', formatNumber(data.value)));
    return;
  }
  if (data.kind === 'array') {
    target.append(el('p', 'result-title', `${data.type}(${data.length})`));
    if (data.histogram) target.append(bars(data, labels));
    target.append(table(data, labels));
    return;
  }
  target.append(el('p', 'result-title', data.type), tree(data.tree));
}
