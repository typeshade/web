// One branch of a mugunghwa, as the old flower painters cut it: old wood comes in from outside the
// picture, rises across it and parts into young shoots. Two large flowers and a few small ones sit
// close together, buds stand at the tips, and the rest of the picture stays empty. The wood shoots in,
// the leaves jump out as it passes, the flowers open one after the other, and the largest opens last.
type Point = readonly [number, number];

interface Flower {
  x: number;
  y: number;
  r: number;
  /** Where it looks to, in turns from the right. */ look: number;
  pink: number;
  /** Its place in the order; the last one waits. */ turn: number;
  /** How wide it opens: 0 stays a bud. */ open?: number;
}
interface Limb {
  points: readonly Point[];
  /** Half its width at its foot and at its end. */ wide: number;
  end: number;
  /** Seconds: when it starts and how long it grows. */ at: number;
  takes: number;
}
interface Plan {
  stems: Limb[];
  flowers: Flower[];
  leaf: number;
}

const LAST = 99;
type Spot = readonly [x: number, y: number, r: number, look: number, pink: number, open?: number];
/** The buds come first in the list, then the flowers in the order they open. */
const bloom = (spots: readonly Spot[], buds: readonly Spot[]): Flower[] => [
  ...buds.map(([x, y, r, look, pink, open = 0]) => ({ x, y, r, look, pink, turn: 0, open })),
  ...spots.map(([x, y, r, look, pink, open = 1], i) => ({
    x,
    y,
    r,
    look,
    pink,
    open,
    turn: i === spots.length - 1 ? LAST : i + 1,
  })),
];
const WIDE: Plan = {
  leaf: 0.36,
  stems: [
    {
      points: [
        [-3.0, -1.32],
        [-2.1, -1.0],
        [-1.45, -0.78],
        [-0.95, -0.46],
        [-0.4, -0.3],
        [0.12, 0.02],
        [0.66, 0.16],
        [1.06, 0.42],
        [1.24, 0.68],
      ],
      wide: 0.085,
      end: 0.006,
      at: 0,
      takes: 0.9,
    },
    {
      points: [
        [-1.36, -0.735],
        [-1.1, -0.52],
        [-0.99, -0.17],
        [-1.14, 0.2],
        [-1.04, 0.56],
      ],
      wide: 0.024,
      end: 0.006,
      at: 0.36,
      takes: 0.48,
    },
    {
      points: [
        [0.06, -0.02],
        [0.36, 0.03],
        [0.72, -0.13],
        [1.1, -0.2],
        [1.42, -0.04],
      ],
      wide: 0.02,
      end: 0.006,
      at: 0.57,
      takes: 0.42,
    },
  ],
  flowers: bloom(
    [
      [-0.98, 0.26, 0.21, 0.36, 0.85, 0.62],
      [1.04, -0.3, 0.25, 0.9, 0.7],
      [0.62, 0.36, 0.38, 0.1, 0.55],
      [-0.2, 0.02, 0.56, 0.3, 0.85],
    ],
    [
      [1.3, 0.78, 0.2, 0.2, 0.8, 0.3],
      [1.0, 0.64, 0.15, 0.3, 0.8],
      [-1.03, 0.7, 0.17, 0.27, 0.8],
      [1.54, 0.05, 0.16, 0.12, 0.8],
    ],
  ),
};
const TALL: Plan = {
  leaf: 0.25,
  stems: [
    {
      points: [
        [-0.95, -1.4],
        [-0.52, -1.02],
        [-0.24, -0.66],
        [-0.1, -0.28],
        [0.08, 0.1],
        [0.06, 0.46],
        [0.24, 0.7],
        [0.22, 0.85],
      ],
      wide: 0.05,
      end: 0.005,
      at: 0,
      takes: 0.9,
    },
    {
      points: [
        [-0.115, -0.3],
        [-0.05, -0.08],
        [-0.2, 0.18],
        [-0.24, 0.5],
        [-0.34, 0.74],
      ],
      wide: 0.015,
      end: 0.005,
      at: 0.45,
      takes: 0.42,
    },
    {
      points: [
        [-0.38, -0.86],
        [-0.22, -0.65],
        [0.04, -0.57],
        [0.26, -0.44],
        [0.38, -0.24],
      ],
      wide: 0.014,
      end: 0.005,
      at: 0.3,
      takes: 0.42,
    },
  ],
  flowers: bloom(
    [
      [0.24, -0.54, 0.14, 0.9, 0.7],
      [-0.26, 0.48, 0.13, 0.36, 0.85, 0.62],
      [0.17, 0.5, 0.22, 0.14, 0.55],
      [-0.03, -0.02, 0.35, 0.3, 0.85],
    ],
    [
      [0.22, 0.92, 0.12, 0.24, 0.8, 0.3],
      [0.36, 0.77, 0.09, 0.14, 0.8],
      [-0.36, 0.82, 0.1, 0.3, 0.8],
      [0.41, -0.17, 0.1, 0.2, 0.8],
    ],
  ),
};

/** Seconds: the first bud opens, the largest opens. */
const OPEN = 0.9;
const CROWN = 1.5;

export interface Bloom {
  x: number;
  y: number;
  /** One unit of the flower, which is about four wide. */ size: number;
  /** Where its column points to. */ axis: number;
  /** Seconds: when the bud comes and when it opens. */ born: number;
  when: number;
  open: number;
  /** 0 rose, 1 white. */ hue: number;
  seed: number;
}

/** The pieces of the sheets, part after part, and the particles that run on them. */
export interface Strips {
  sheets: Uint32Array<ArrayBuffer>;
  points: Uint32Array<ArrayBuffer>;
}

export function layOut(tall: boolean): {
  parts: Float32Array<ArrayBuffer>;
  layers: Uint32Array<ArrayBuffer>[];
  wood: Strips;
  leaves: Strips;
  flowers: Bloom[];
} {
  const plan = tall ? TALL : WIDE;
  const stems: number[][] = [];
  const leaves: number[][] = [];
  const stalks: number[][] = [];
  let state = 11;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const near = (v: number, by: number) => v + (rand() - 0.5) * 2 * by;
  const places: { p: Point; way: number; at: number; wide: number; bare: boolean }[] = [];
  const stem = (
    list: number[][],
    p: Point,
    q: Point,
    r: Point,
    e: Point,
    w0: number,
    w1: number,
    at: number,
    takes: number,
    root: number,
  ) => list.push([...p, ...q, ...r, ...e, at, root, takes, 0, 0, rand(), w0, w1]);
  for (const { points, wide, end, at, takes: whole } of plan.stems) {
    const n = points.length - 1;
    const get = (i: number) => points[Math.min(Math.max(i, 0), n)]!;
    const takes = whole / n;
    for (let i = 0; i < n; i++) {
      const [o, p, q, r] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
      const c: Point = [p[0] + (q[0] - o[0]) / 6, p[1] + (q[1] - o[1]) / 6];
      const d: Point = [q[0] - (r[0] - p[0]) / 6, q[1] - (r[1] - p[1]) / 6];
      const w = (s: number) => wide + (end - wide) * ((i + s) / n);
      stem(
        stems,
        p,
        c,
        d,
        q,
        w(0),
        w(1),
        0.1 + at + i * takes,
        takes,
        i || points === plan.stems[0]!.points ? 0 : 1,
      );
      for (let j = 0; j < 8; j++) {
        const s = (j + 0.5) / 8;
        const m = 1 - s;
        const on = (k: 0 | 1) =>
          p[k] * m ** 3 + c[k] * 3 * m * m * s + d[k] * 3 * m * s * s + q[k] * s ** 3;
        places.push({
          p: [on(0), on(1)],
          way: Math.atan2(q[1] - p[1], q[0] - p[0]),
          at: 0.1 + at + (i + s) * takes,
          wide: w(s),
          bare: !i && points !== plan.stems[0]!.points,
        });
      }
    }
  }
  const leaf = (p: Point, way: number, long: number, at: number) =>
    leaves.push([
      ...p,
      way,
      long,
      long * near(0.33, 0.07),
      near(0, 0.55),
      1 - 0.55 * rand() ** 2,
      0,
      at,
      0,
      0,
      0,
      1,
      rand(),
      rand(),
      0,
    ]);
  // Leaves on both sides by turns, and a tuft of young ones at the end of every branch.
  places.forEach(({ p, way, at, wide, bare }, i) => {
    // Only young wood has leaves, and none where a branch still lies on the older one.
    if (bare || i % 3 !== 1 || wide > (tall ? 0.018 : 0.03)) return;
    const side = i % 2 ? 1 : -1;
    leaf(
      [p[0] - Math.sin(way) * side * wide * 0.7, p[1] + Math.cos(way) * side * wide * 0.7],
      way + side * near(0.85, 0.3),
      plan.leaf * near(0.95, 0.25),
      at + 0.05,
    );
  });
  for (const { points, at, takes } of plan.stems) {
    const [p, q] = points.slice(-2) as [Point, Point];
    const way = Math.atan2(q[1] - p[1], q[0] - p[0]);
    for (const [turn, size] of [
      [-0.75, 0.75],
      [0.7, 0.8],
      [0.05, 0.62],
    ] as const)
      leaf(q, way + near(turn, 0.2), plan.leaf * size, at + takes + 0.06);
  }
  const flowers: Bloom[] = [];
  const most = Math.max(...plan.flowers.map((f) => (f.turn === LAST ? 0 : f.turn)));
  for (const f of plan.flowers) {
    const axis = f.look * Math.PI * 2;
    // A short twig from the nearest stem to the back of the flower.
    const foot: Point = [f.x - Math.cos(axis) * f.r * 0.2, f.y - Math.sin(axis) * f.r * 0.2];
    const from = places.reduce((best, s) => {
      const d = (o: typeof s) => Math.hypot(o.p[0] - foot[0], o.p[1] + 0.06 - foot[1]) + 4 * o.wide;
      return d(s) < d(best) ? s : best;
    });
    const back: Point = [
      foot[0] - Math.cos(axis) * f.r * 0.45,
      foot[1] - Math.sin(axis) * f.r * 0.45,
    ];
    const knee: Point = [
      from.p[0] + (back[0] - from.p[0]) * 0.5,
      from.p[1] + (back[1] - from.p[1]) * 0.35,
    ];
    const drawn = from.at + 0.12;
    stem(
      stalks,
      from.p,
      knee,
      back,
      foot,
      Math.min(from.wide * 0.8, 0.006 + f.r * 0.02),
      0.0035 + f.r * 0.016,
      drawn,
      0.28,
      1,
    );
    const born = drawn + 0.2;
    // They follow each other faster and faster.
    const when =
      f.turn === LAST
        ? CROWN
        : f.turn
          ? Math.max(OPEN + 0.5 * ((f.turn - 1) / Math.max(most - 1, 1)) ** 0.75, born + 0.15)
          : 1e9;
    flowers.push({
      x: f.x,
      y: f.y,
      size: f.r / 2.05,
      axis,
      born,
      when,
      open: f.open ?? 1,
      hue: 1 - f.pink,
      seed: rand(),
    });
    // A leaf or two behind it.
    if (f.r > (tall ? 0.08 : 0.12))
      for (const s of [-1, 1])
        leaf(back, axis + Math.PI + s * near(1.25, 0.3), plan.leaf * near(0.95, 0.15), born - 0.05);
  }
  // The leaves that come last lie in front.
  leaves.forEach((leaf, i) => {
    leaf[15] = i / leaves.length;
  });
  const all = [...stems, ...leaves, ...stalks];
  const strips = (from: number, to: number): Strips => {
    const sheets: number[] = [];
    const points: number[] = [];
    for (let i = from; i < to; i++) {
      const part = all[i]!;
      const long = Math.hypot(part[6]! - part[0]!, part[7]! - part[1]!);
      const many =
        (part[12]! < 0.5 ? 200 + long * 4200 * (0.5 + 25 * part[14]!) : 46000 * part[3]! ** 2) *
        (tall ? 1.3 : 1);
      for (let n = 0; n < 96; n++) sheets.push(i * 16384 + 8192 + n);
      for (let n = 0; n < Math.min(Math.round(many), 8191); n++) points.push(i * 16384 + n);
    }
    return { sheets: new Uint32Array(sheets), points: new Uint32Array(points) };
  };
  // Three layers of leaves, so that each throws its shade on the ones behind.
  const third = (n: number) => stems.length + Math.round((leaves.length * n) / 3);
  const layers = [0, 1, 2].map((n) => strips(third(n), n === 2 ? all.length : third(n + 1)).sheets);
  return {
    layers,
    parts: new Float32Array(all.flat()),
    wood: strips(0, stems.length),
    leaves: strips(stems.length, all.length),
    flowers,
  };
}
