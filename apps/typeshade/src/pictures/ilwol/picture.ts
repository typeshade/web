// The layout of the screen: every stroke of the peaks, the rocks, the falls, the water and one pine,
// and when it is painted. Each part has its own painter, and all of them work at the same time.
import { KIND, pair, write, type Stroke } from '../engine/stroke.ts';

type Rgb = readonly [number, number, number];
type Point = readonly [number, number];

const GREEN: Rgb = [0.42, 0.7, 0.5];
const PALE: Rgb = [0.66, 0.84, 0.64];
const DEEP: Rgb = [0.18, 0.46, 0.37];
const LAPIS: Rgb = [0.12, 0.17, 0.56];
/** The blue of the bands, brighter than the ink. */
const BAND: Rgb = [0.27, 0.36, 0.71];
const MINT: Rgb = [0.62, 0.8, 0.6];
const INDIGO: Rgb = [0.05, 0.07, 0.3];
const GOLD: Rgb = [0.78, 0.68, 0.45];
const RED: Rgb = [0.8, 0.2, 0.12];
const WHITE: Rgb = [0.985, 0.985, 0.97];
/** The feet of the peaks, and the line where the water begins. */
const FOOT = -1.15;
const SHORE = -1.22;

const mix = (a: Rgb, b: Rgb, t: number): Rgb => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

/** The stages of the work: when the first and the last part of each are begun. A second here is one of
 *  the brush, and run.ts plays PACE of them in a second. The moon and the sun come first
 *  (show.shade.ts), and all of it is drawn at once. Then the colour goes from the land to the water and
 *  the pines, each stage over the end of the one before, and the white of the falls and the foam ends it. */
type Span = readonly [number, number];
const DRAFT: Span = [0.1, 1.2];
interface Plan {
  flat: Span;
  paint: Span;
}
const LAND: Plan = { flat: [0.9, 1.9], paint: [2.4, 3.5] };
const SEA: Plan = { flat: [1.5, 2.4], paint: [2.8, 3.7] };
const PINE: Plan = { flat: [1.9, 2.6], paint: [3.0, 3.9] };
const FALL = 4.7;
const LAST: Span = [4.8, 5.2];
const part = (stage: Span, u: number) =>
  stage[0] + (stage[1] - stage[0]) * Math.min(Math.max(u, 0), 1);
/** The first parts come one by one, and the others follow closer and closer. */
const hasten = (u: number) => Math.min(Math.max(u, 0), 1) ** 0.6;
/** A mark that is not drawn first, and one that covers the drawing behind it. */
const SKIP = -1;
const COVER = -2;

interface Rock {
  x: number;
  y: number;
  w: number;
  h: number;
  blunt: number;
  upright: number;
  lean: number;
  /** A wave has the shape of a bell in this part of its height, and is as wide below it. */
  bell?: number;
  /** A rock has corners, the outer ones in this part of its height. `blunt` and `upright` are then how
   *  far out the two corners lie. */
  corner?: number;
  /** How far its foot sinks into the dark. */
  sink?: number;
}

interface Timing {
  /** When it is drawn in ink; it is not when this is left out. */
  draft?: number;
  /** Seconds after the colour of its part, or the time itself. */
  later?: number;
  at?: number;
  takes?: number;
  /** A clump: how far it is turned, and how pointed its ends are. */
  tilt?: number;
  point?: number;
  /** It is laid with the flat colours too. */
  flat?: boolean;
}

const form = (r: Rock): Stroke['b'] => [
  r.blunt,
  r.upright,
  r.lean,
  r.corner ? -r.corner : (r.bell ?? 0),
];

function sheet(seed: number, plan: Plan) {
  const data: number[] = [];
  let state = seed;
  const rand = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };
  const near = (v: number, by: number) => v + (rand() - 0.5) * 2 * by;
  // Where the painter is in the work: the time of each stage for the part in hand.
  const now = { draft: 0, flat: 0, paint: 0, pale: 0 };
  // `pale` thins every colour, for what stands farther off.
  const thin = (c: Rgb) => mix(c, [0.88, 0.95, 0.9], now.pale);
  const put = (
    a: Stroke['a'],
    b: Stroke['b'],
    ink: Rgb,
    alpha: number,
    rim: Stroke['rim'],
    kind: Stroke['kind'],
    wide: number,
    dry: number,
    t: Timing,
  ) => {
    write(data, {
      a,
      b,
      ink: thin(ink),
      alpha,
      // The first three are a colour for a rock and a clump alone.
      rim: kind > KIND.outline ? [...thin([rim[0], rim[1], rim[2]]), rim[3]] : rim,
      kind,
      wide,
      dry,
      own: rand(),
      when: [
        t.draft ?? SKIP,
        t.at ?? now.flat,
        t.at ?? now.paint + (t.later ?? 0),
        t.takes ?? 0.25,
      ],
    });
  };
  return {
    data,
    rand,
    near,
    now,
    /** The painter goes on to the part that is `u` of the way through the work. */
    /** `c` is the same for the colours, when they go another way than the drawing. */
    turn: (u: number, c = u) =>
      Object.assign(now, {
        draft: part(DRAFT, u),
        flat: part(plan.flat, hasten(c)),
        paint: part(plan.paint, hasten(c)),
      }),
    /** press: 1 thins both ends, 0 none. taper: 1 runs out to nothing at the end. */
    line: (
      p: readonly Point[],
      wide: number,
      ink: Rgb,
      alpha = 0.9,
      dry = 0.3,
      press = 1,
      taper = 0,
      t: Timing = {},
    ) =>
      put(
        pair(p[0]!, p[1]!),
        pair(p[2]!, p[3]!),
        ink,
        alpha,
        [taper, t.flat ? 1 : 0, 0, press],
        KIND.line,
        wide,
        dry,
        t,
      ),
    outline: (
      r: Rock,
      wide: number,
      ink: Rgb,
      alpha: number,
      dry: number,
      press = 0.7,
      t: Timing = {},
    ) =>
      put([r.x, r.y, r.w, r.h], form(r), ink, alpha, [0, 0, 0, press], KIND.outline, wide, dry, t),
    rock: (r: Rock, ink: Rgb, rim: Rgb, reach: number, t: Timing = {}) =>
      put([r.x, r.y, r.w, r.h], form(r), ink, 1, [...rim, reach], KIND.rock, 0, r.sink ?? 0, {
        draft: COVER,
        takes: 0.35,
        ...t,
      }),
    clump: (
      x: number,
      y: number,
      rx: number,
      ry: number,
      ink: Rgb,
      rim: Rgb,
      reach: number,
      alpha = 1,
      lumps = 1,
      t: Timing = {},
    ) =>
      put(
        [x, y, rx, ry],
        [lumps, t.tilt ?? 0, 0, 0],
        ink,
        alpha,
        [...rim, reach],
        KIND.clump,
        0,
        t.point ?? 0,
        t,
      ),
  };
}
type Sheet = ReturnType<typeof sheet>;

/** The same rock, by its own outline drawn `d` further in. */
const inset = (r: Rock, d: number): Rock => {
  const steep = r.h / r.w;
  return {
    ...r,
    y: r.y - d * 1.15,
    w: Math.max(r.w - d * Math.sqrt(1 + 1 / (steep * steep)), r.w * 0.2),
    h: r.h - d,
  };
};
/** Half the width of a rock, `down` below its top. */
const widthAt = (r: Rock, down: number) => {
  if (r.corner) {
    const d = Math.min(Math.max(down / r.h, 0), 1) / r.corner;
    if (d < 0.25) return (r.w * r.blunt * d) / 0.25;
    if (d < 1) return r.w * (r.blunt + ((r.upright - r.blunt) * (d - 0.25)) / 0.75);
    return r.w * (r.upright + ((1 - r.upright) * (d - 1) * r.corner) / (1 - r.corner));
  }
  const s = Math.min(Math.max(down / r.h, 0), 1) ** (1 / r.upright);
  const v = s * (Math.sqrt(1 + r.blunt * r.blunt) - r.blunt) + r.blunt;
  return r.w * Math.sqrt(Math.max(v * v - r.blunt * r.blunt, 0));
};

/** A rock as the screen paints it: a green face that sinks into blue, broken corners at its top, and
 *  round it bands of blue with a hair of gold between. */
function paintRock(k: Sheet, rock: Rock, size: number, round = false, inner = false) {
  const { rand, near } = k;
  const r: Rock =
    round || rand() < 0.5
      ? { ...rock, sink: 0.55 }
      : {
          ...rock,
          sink: 0.55,
          blunt: 0.24 + 0.24 * rand(),
          upright: 0.68 + 0.16 * rand(),
          corner: Math.min((rock.w * (0.5 + 0.4 * rand())) / rock.h, 0.6),
        };
  k.rock(
    r,
    mix(GREEN, PALE, 0.8 * rand() ** 1.5),
    mix(BAND, DEEP, 0.15 + rand() * 0.5),
    0.06 * size + 0.03 * rand(),
  );
  // Strokes down the face, closer together toward its sides.
  const n = 3 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const down = r.h * (0.2 + 0.2 * rand());
    const at = (0.2 + 0.55 * rand() ** 0.7) * (rand() < 0.5 ? 1 : -1);
    const long = r.h * (0.3 + 0.35 * rand());
    const x0 = r.x + at * widthAt(r, down) + r.lean * down;
    const x1 = r.x + at * widthAt(r, down + long) + r.lean * (down + long);
    k.line(
      [
        [x0, r.y - down],
        [near(x0, 0.01), r.y - down - long * 0.35],
        [near(x1, 0.012), r.y - down - long * 0.7],
        [x1, r.y - down - long],
      ],
      0.006 + 0.009 * rand(),
      mix(DEEP, BAND, 0.3 + rand() * 0.7),
      0.4 + 0.25 * rand(),
      0.6,
      1,
      0,
      { later: 0.35 + 0.2 * rand(), takes: 0.15 },
    );
  }
  const first = 0.0095 * size + 0.005 * rand();
  const second = 0.006 * size + 0.004 * rand();
  const blue = mix(BAND, INDIGO, 0.3 * rand());
  k.outline(inset(r, first), first, blue, 0.95, 0.15, 0.25, { later: 0.4, takes: 0.3 });
  if (r.w > 0.07)
    k.outline(inset(r, first * 2 + 0.007 + second), second, blue, 0.7, 0.6, 0.6, {
      later: 0.6,
      takes: 0.3,
    });
  k.outline(inset(r, first * 2 + 0.0035), 0.0036, GOLD, 0.8, 0.4, 0.5, { later: 1, takes: 0.25 });
  k.outline(r, 0.005, mix(INDIGO, BAND, 0.3 + 0.3 * rand()), 0.85, 0.2, 0.3, {
    draft: k.now.draft,
    later: 0.8,
    takes: 0.25,
  });
  // Now and then a smaller one stands in it.
  if (!inner && r.w > 0.13 && rand() < 0.45) {
    const down = (first + second) * 2 + 0.05 + 0.05 * rand();
    paintRock(
      k,
      {
        ...rock,
        x: r.x + r.lean * down + near(0, r.w * 0.18),
        y: r.y - down,
        w: r.w * near(0.52, 0.08),
        h: r.h - down,
      },
      size * 0.75,
      round,
      true,
    );
  }
}

const PEAKS = [
  { x: 2.68, h: 2.48, w: 1.42 },
  { x: 1.34, h: 2.52, w: 1.4 },
  { x: 0, h: 2.92, w: 1.62 },
];
/** How far from the middle the falls come down. */
const FALLS = 2.58;

export function paintLand(): Float32Array<ArrayBuffer> {
  const k = sheet(7, LAND);
  const { rand, near } = k;
  // Lower hills at the far sides, behind everything.
  for (const s of [-1, 1])
    for (const [x, top, w] of [
      [4.8, 0.5, 1.05],
      [3.8, 0.55, 1.05],
    ] as const) {
      k.turn(0.05, 0.75);
      k.now.pale = 0.42;
      const hill: Rock = { x: x * s, y: top, w, h: top - FOOT, blunt: 0.35, upright: 1, lean: 0 };
      k.rock(hill, GREEN, mix(GREEN, DEEP, 0.7), 0.2, { takes: 0.9 });
      k.outline(inset(hill, 0.026), 0.024, mix(GREEN, PALE, 0.2), 0.95, 0.1, 0.1, {
        later: 0.2,
        takes: 0.6,
      });
      k.outline(hill, 0.0085, mix(GOLD, DEEP, 0.6), 0.9, 0.2, 0.3, {
        draft: k.now.draft,
        later: 0.75,
        takes: 0.5,
      });
      for (let i = 0; i < 9; i++) {
        const down = 0.12 + i * 0.13;
        const off = near(0, 0.75) * widthAt(hill, down);
        paintRock(
          k,
          {
            x: hill.x + off,
            y: top - down,
            w: 0.15 + 0.1 * rand(),
            h: 0.6 + 0.2 * rand(),
            blunt: 0.3,
            upright: 1.2,
            lean: off * 0.3,
          },
          0.8,
        );
      }
    }
  for (const p of PEAKS)
    for (const side of p.x ? [-1, 1] : [1]) {
      const body: Rock = {
        x: p.x * side,
        y: FOOT + p.h,
        w: p.w,
        h: p.h,
        blunt: 0.3,
        upright: 1,
        lean: 0,
      };
      // One painter has the tallest peak, and one the two on each side of it.
      // The colour begins at the tallest and goes on to both sides.
      const work = (u: number) =>
        k.turn(p.x === 0 ? u : (p.x > 2 ? 0 : 0.45) + u * 0.55, p.x * 0.17 + u * 0.4);
      work(0);
      // The middle peak is the strongest, and the outer ones are the palest.
      k.now.pale = p.x > 2 ? 0.3 : p.x ? 0.17 : 0;
      k.rock(body, GREEN, mix(GREEN, DEEP, 0.7), 0.22, { takes: 0.9 });
      const first = k.now.draft;
      // Folds come down from the top, one before the other: a few large ones, then more and smaller
      // ones. The outer ones lie along the slopes.
      const rows = p.x ? 7 : 8;
      let top = 0.24;
      for (let i = 0; i < rows; i++) {
        const far = i / (rows - 1);
        work(0.1 + (0.8 * i) / rows);
        if (i) top += 0.3 - 0.13 * far;
        const room = widthAt(body, top) - 0.05;
        const lanes = Math.round(room / (0.42 - 0.13 * far));
        for (let j = lanes; j >= 0; j--)
          for (const s of j ? [-1, 1] : [1]) {
            const off = j ? ((j + (i % 2) * 0.4 - 0.2) / (lanes + 0.35)) * room * s : near(0, 0.05);
            const down = top + Math.abs(off) * 0.62 + near(0, 0.03);
            const big = rand();
            const h = 0.8 + 0.3 * big;
            const w = Math.min(
              0.25 - 0.09 * far + 0.09 * big,
              widthAt(body, down + h * 0.45) - Math.abs(off) - 0.03,
            );
            if (w < 0.055 || Math.abs(off) > widthAt(body, down) - 0.06) continue;
            paintRock(
              k,
              {
                x: body.x + off,
                y: body.y - down,
                w,
                h,
                blunt: 0.2 + 0.25 * rand(),
                upright: 1.05 + 0.25 * rand(),
                lean: (off / (down + 0.25)) * 0.75,
              },
              0.75 + 0.9 * w,
              false,
              far < 0.6,
            );
          }
      }
      // A light green rim, thin gold at its edge and one blue line inside it.
      k.outline(inset(body, 0.03), 0.028, mix(GREEN, PALE, 0.35), 0.95, 0.1, 0.1, {
        later: 0.2,
        takes: 0.7,
      });
      k.outline(inset(body, 0.066), 0.008, BAND, 0.85, 0.5, 0.7, { later: 0.45, takes: 0.5 });
      k.outline(body, 0.0075, mix(GOLD, DEEP, 0.45), 0.9, 0.2, 0.3, {
        draft: first,
        later: 0.75,
        takes: 0.5,
      });
    }
  // Below the valleys the peaks are one mass of pillars.
  for (let row = 0; row < 6; row++) {
    k.now.pale = 0.26 * (1 - row / 5);
    // Among the pillars a few broad slabs lean over. The next row stands before their feet.
    if (row === 2 || row === 4)
      for (const s of [-1, 1])
        for (const [x, y, w, h, lean] of (row === 2
          ? [
              [1.86, 0.04, 0.3, 0.85, -0.32],
              [0.72, 0, 0.29, 0.85, 0.34],
            ]
          : [
              [1.38, -0.4, 0.31, 0.8, 0.32],
              [0.4, -0.38, 0.27, 0.8, -0.3],
            ]) as [number, number, number, number, number][]) {
          k.turn(((x % 2.45) / 2.45) * 0.72 + 0.1, 0.3 + x * 0.12);
          paintRock(
            k,
            {
              x: s * near(x, 0.12),
              y: near(y, 0.05),
              w,
              h,
              blunt: 0.7,
              upright: 1.1,
              lean: lean * s,
            },
            1.25,
          );
        }
    const places: number[] = [];
    for (let x = (row % 2) * 0.13 + 0.02; x < 4.9; x += 0.27 + 0.1 * rand()) places.push(x);
    for (const [, x] of places.map((v) => [rand(), v] as const).sort((a, b) => a[0] - b[0]))
      for (const side of x < 0.06 ? [1] : [-1, 1]) {
        // Two painters on each side, who work outward from the middle and from the falls.
        k.turn(((x % 2.45) / 2.45) * 0.72 + (row / 6) * 0.28, 0.25 + x * 0.12 + row * 0.03);
        const dip = 0.2 * Math.cos(x * 4.69);
        const top = FOOT + 1.3 - dip * (1 - row / 6) - row * 0.2 + near(0, 0.07);
        // Many are slim, and a few are broad.
        const big = rand() ** 2;
        const w = 0.085 + 0.2 * big;
        // Room for the falls.
        if (Math.abs(x - FALLS) < 0.2 + w * 0.7) continue;
        const r: Rock = {
          x: x * side,
          y: top,
          w,
          h: Math.max(0.6 + 0.45 * rand(), top - FOOT + 0.1),
          blunt: 0.22 + 0.3 * rand(),
          upright: 1.25 + 0.7 * rand(),
          lean: near(0, 0.16),
        };
        paintRock(k, r, 0.75 + 0.8 * big);
        // A broad one has a smaller one leaning on it.
        if (big > 0.35)
          paintRock(
            k,
            {
              ...r,
              x: r.x + near(0, w * 0.4),
              y: r.y - 0.17 - 0.1 * rand(),
              w: w * 0.55,
              h: Math.max(r.h * 0.7, r.y - 0.17 - FOOT + 0.1),
            },
            0.8,
          );
      }
  }
  // Two falls. Each comes down in three steps, as the rocks lead it: a short one outward, a short one
  // back inward, and a long one that goes over a round shoulder and drops straight.
  k.now.pale = 0.1;
  for (const s of [-1, 1]) {
    k.turn(0.35, 0.6);
    const drawn = k.now.draft;
    type Edge = readonly (readonly [number, number])[];
    // A step lies between two edges. Each edge is a chain of curves, four points to a curve.
    const step = (
      inner: Edge,
      outer: Edge,
      lines: readonly (readonly [number, number])[],
      start: number,
    ) => {
      const spot = (i: number, v: number): Point => [
        s * (inner[i]![0] + (outer[i]![0] - inner[i]![0]) * v),
        inner[i]![1] + (outer[i]![1] - inner[i]![1]) * v,
      ];
      const gap = (i: number) =>
        Math.hypot(outer[i]![0] - inner[i]![0], outer[i]![1] - inner[i]![1]);
      const run = (
        v: number,
        wide: number,
        more: number,
        ink: Rgb,
        alpha: number,
        time: Timing,
      ) => {
        for (let i = 0; i + 3 < inner.length; i += 3) {
          const [w0, w1] = [gap(i) * wide + more, gap(i + 3) * wide + more];
          const laid = FALL + (time.later ?? 0) * 0.9 + 0.05 * i;
          write(k.data, {
            a: pair(spot(i, v), spot(i + 1, v)),
            b: pair(spot(i + 2, v), spot(i + 3, v)),
            ink,
            alpha,
            rim: [1 - w1 / w0, time.flat ? 1 : 0, 3, 0],
            kind: KIND.line,
            wide: w0,
            dry: 0,
            own: rand(),
            when: [time.draft ?? SKIP, laid, laid, 0.15],
          });
        }
      };
      const body = [0.12, 0.31, 0.5, 0.69, 0.88];
      for (const v of body)
        run(v, 0.12, 0.012, INDIGO, 0.95, {
          draft: v < 0.2 || v > 0.8 ? drawn + start : SKIP,
          later: start,
        });
      for (const v of body)
        run(v, 0.12, 0.001, WHITE, 1, { draft: COVER, flat: true, later: start });
      for (const [v, wide] of lines)
        run(v, wide, 0.001, [0.13, 0.16, 0.6], 0.95, {
          draft: drawn + start + 0.1,
          later: start + 0.3,
        });
    };
    // The rock that each step runs over also hides the end of the step above it.
    const ledge = (x: number, y: number, w: number) =>
      paintRock(
        k,
        { x: s * x, y, w, h: y - FOOT + 0.1, blunt: 0.5, upright: 1.5, lean: 0 },
        1.1,
        true,
      );
    ledge(2.5, 0.62, 0.25);
    step(
      [
        [2.43, 0.575],
        [2.53, 0.55],
        [2.6, 0.45],
        [2.62, 0.3],
      ],
      [
        [2.43, 0.59],
        [2.6, 0.63],
        [2.74, 0.52],
        [2.77, 0.32],
      ],
      [
        [0.36, 0.07],
        [0.68, 0.07],
      ],
      0,
    );
    ledge(2.69, 0.4, 0.24);
    step(
      [
        [2.76, 0.36],
        [2.6, 0.41],
        [2.46, 0.3],
        [2.4, 0.08],
      ],
      [
        [2.76, 0.345],
        [2.66, 0.31],
        [2.56, 0.2],
        [2.54, 0.04],
      ],
      [
        [0.34, 0.07],
        [0.68, 0.07],
      ],
      0.12,
    );
    ledge(2.4, 0.2, 0.25);
    step(
      [
        [2.29, 0.135],
        [2.41, 0.12],
        [2.45, 0],
        [2.45, -0.16],
        [2.45, -0.45],
        [2.445, -0.75],
        [2.44, FOOT - 0.08],
      ],
      [
        [2.29, 0.15],
        [2.52, 0.22],
        [2.7, 0.06],
        [2.71, -0.16],
        [2.715, -0.45],
        [2.72, -0.75],
        [2.73, FOOT - 0.08],
      ],
      [
        [0.28, 0.05],
        [0.53, 0.05],
        [0.78, 0.03],
      ],
      0.24,
    );
    // Rocks stand close on both sides of it.
    for (const [x, y, w, size] of [
      [2.9, 0.02, 0.15, 0.9],
      [2.27, -0.12, 0.15, 0.9],
      [2.88, -0.42, 0.12, 0.8],
      [2.29, -0.55, 0.11, 0.8],
    ] as const)
      paintRock(k, { x: s * x, y, w, h: y - FOOT + 0.1, blunt: 0.4, upright: 1.9, lean: 0 }, size);
    // Drops leap where it ends.
    for (let i = 0; i < 30; i++) {
      const a = Math.PI * rand();
      const far = 0.16 + 0.17 * rand();
      const size = 0.007 + 0.009 * rand();
      k.clump(
        s * (2.585 + Math.cos(a) * far * 1.2),
        FOOT + 0.06 + Math.sin(a) * far,
        size,
        size,
        WHITE,
        [0.72, 0.8, 0.9],
        0.35,
        0.95,
        0.3,
        { at: FALL + 0.6 + 0.4 * rand(), takes: 0.08 },
      );
    }
  }
  return new Float32Array(k.data);
}

/** A crest of foam: a head that rises and curls over, claws along its front, and bubbles at its foot. */
function paintFoam(k: Sheet, x: number, y: number, size: number, way: number) {
  const { rand, near } = k;
  // Four painters along the shore.
  const u = ((x + 5.3) % 2.65) / 2.65;
  k.turn(u);
  const white = part(LAST, u);
  const drawn = k.now.draft;
  const line: Rgb = [0.07, 0.24, 0.27];
  const at = (u: number, v: number): Point => [x + way * size * u, y + size * v];
  // Drops, thrown up and forward.
  for (let i = 0; i < 5; i++) {
    const a = Math.PI * (0.15 + 0.75 * rand());
    const [px, py] = at(
      0.1 + Math.cos(a) * (0.95 + 0.45 * rand()),
      0.5 + Math.sin(a) * (0.85 + 0.45 * rand()),
    );
    const r = size * near(0.034, 0.014);
    k.clump(px, py, r, r, WHITE, [0.6, 0.74, 0.76], 0.3, 1, 0.3, {
      at: white + 0.35 + 0.2 * rand(),
      takes: 0.05,
    });
  }
  const bead = (u: number, v: number, r: number, late: number) => {
    const [px, py] = at(u, v);
    const s = size * r;
    k.clump(px, py, s + size * 0.026, s + size * 0.026, line, line, 0.2, 0.95, 0.2, {
      draft: drawn + 0.1,
      at: white + late,
      takes: 0.1,
    });
    k.clump(px, py, s, s, WHITE, [0.84, 0.92, 0.9], 0.35, 1, 0.2, {
      draft: COVER,
      at: white + late + 0.02,
      takes: 0.1,
    });
  };
  // Curls that roll over forward and in on themselves, each with small round fingers along its back.
  const tall = near(1.2, 0.14);
  for (const [n, dx, dy, reach] of [
    [1, -0.52, -0.02, 0.62],
    [0, 0, 0, 1],
    [2, 0.5, -0.12, 0.5],
  ] as const) {
    const late = 0.08 * n;
    const spot = (s: number, d = 0): [number, number] => {
      const a = Math.PI * (1.2 - 1.75 * s);
      const r = reach * (0.8 - 0.5 * s) + d;
      return [
        dx + 0.08 * reach + Math.cos(a) * r * 0.86,
        dy + (0.32 * reach + Math.sin(a) * r * 0.92) * tall,
      ];
    };
    const curve = (a: number, b: number, d: number): Point[] => {
      // Four points on it give the curve that goes through them.
      const [p, q, r, e] = [0, 1 / 3, 2 / 3, 1].map((f) => spot(a + (b - a) * f, d)) as unknown as [
        Point,
        Point,
        Point,
        Point,
      ];
      const c = (j: 0 | 1) =>
        [
          (-5 * p[j] + 18 * q[j] - 9 * r[j] + 2 * e[j]) / 6,
          (2 * p[j] - 9 * q[j] + 18 * r[j] - 5 * e[j]) / 6,
        ] as const;
      const [cx, cy] = [c(0), c(1)];
      return [at(p[0], p[1]), at(cx[0], cy[0]), at(cx[1], cy[1]), at(e[0], e[1])];
    };
    // The body of the crest leans back. Before it the head breaks into fingers that hook down.
    const thick = 0.4 + 0.6 * reach;
    const [mx, my] = at(dx + 0.06 * reach, dy + 0.94 * reach * tall);
    const high = size * (reach * tall * 1.2 + 0.3);
    const crest: Rock = {
      x: mx,
      y: my,
      w: size * reach * 1.15,
      h: high,
      blunt: 0.12,
      upright: 1.35,
      lean: (-way * size * reach * 0.42) / high,
    };
    k.rock(crest, WHITE, [0.86, 0.93, 0.91], size * 0.12, { at: white + late, takes: 0.2 });
    k.outline(crest, size * 0.016, line, 0.95, 0.1, 0.3, {
      draft: drawn,
      at: white + late + 0.05,
      takes: 0.2,
    });
    const count = n ? 5 : 7;
    for (let i = 0; i < count; i++) {
      const s = 0.3 + (0.5 * i) / (count - 1);
      const [u, v] = spot(s, -0.12 * thick);
      const [p, q] = spot(s - 0.015, 0.13 * thick * near(1, 0.15));
      const [e, f] = spot(s + 0.1, 0.15 * thick * near(1, 0.15));
      const finger = [at(u, v), at(p, q), at(p + (e - p) * 0.5, q + (f - q) * 0.2), at(e, f)];
      k.line(finger, size * (0.075 * thick + 0.026), line, 0.95, 0, 0, 0.25, {
        draft: drawn + 0.05,
        at: white + late + 0.02 * i,
        takes: 0.12,
      });
      k.line(finger, size * 0.075 * thick, WHITE, 1, 0, 0, 0.3, {
        draft: COVER,
        at: white + late + 0.02 * i + 0.02,
        takes: 0.12,
      });
      bead(e, f, 0.075 * thick * near(1, 0.15), late + 0.02 * i + 0.1);
    }
    // The water runs up the back and winds in under the head.
    for (let i = 0; i < 5; i++) {
      const [u, v] = spot(0.6 - 0.035 * i, (-0.12 - 0.1 * i) * thick);
      const [p, q] = spot(0.36, (-0.12 - 0.1 * i) * thick);
      const foot: Point = at(dx + (-0.95 + 0.27 * i) * reach, dy - 0.32 * reach);
      k.line(
        [
          at(u, v),
          at(p + 0.12 * reach, q + 0.14 * reach),
          at(dx + (-0.62 + 0.2 * i) * reach, dy + 0.42 * reach),
          foot,
        ],
        size * (i % 2 ? 0.012 : 0.02),
        line,
        i % 2 ? 0.65 : 0.9,
        0.2,
        0.6,
        0,
        { draft: drawn + 0.05 + 0.03 * i, at: white + late + 0.25 + 0.04 * i, takes: 0.15 },
      );
    }
  }
}

/** Rows of waves, down to the lower edge of the picture. */
const ROWS = 14;
/** From one wave to the next in the first row. */
const PERIOD = 0.64;

export function paintSea(): Float32Array<ArrayBuffer> {
  const k = sheet(91, SEA);
  const { rand, near } = k;
  const dark: Rgb = [0.08, 0.26, 0.27];
  // White water lies under the foam.
  for (let x = -5.3; x < 5.3; x += 0.13)
    k.clump(x, SHORE - 0.04 + near(0, 0.03), 0.16, 0.15, WHITE, [0.8, 0.89, 0.9], 0.3, 1, 0.5, {
      at: part(LAST, 0.2),
      takes: 0.3,
    });
  for (let x = -5.3; x < 5.3; x += 0.25 + 0.07 * rand())
    paintFoam(
      k,
      x,
      SHORE + 0.05 - 0.12 * (0.5 - 0.5 * Math.cos((x / PERIOD) * Math.PI * 2)) + near(0, 0.015),
      0.165 + 0.06 * rand(),
      x < 0 ? 1 : -1,
    );
  let y = SHORE + 0.05;
  for (let row = 0; row < ROWS; row++) {
    // Small and pale by the shore, large and deep toward the eye.
    const wide = PERIOD * 1.036 ** row;
    const high = wide * 0.35;
    if (row) y -= wide * 0.245;
    k.now.pale = 0.36 * Math.max(1 - row / 9, 0) ** 1.5;
    const waves: Rock[] = [];
    const side = Math.ceil(5.6 / wide);
    for (let i = -side; i <= side; i++)
      waves.push({
        x: (i + (row % 2) * 0.5) * wide + near(0, wide * 0.05),
        y: near(y, wide * 0.03),
        w: wide * near(0.62, 0.025),
        h: high * near(1, 0.07),
        blunt: 0,
        upright: 1,
        lean: near(0, 0.09),
        bell: 1,
      });
    for (const wave of waves) {
      // The same four go down the water, wave by wave.
      k.turn((row / ROWS) * 0.75 + (((wave.x + 5.95) % 2.98) / 2.98) * 0.25);
      const tone = rand();
      // Deeper toward the eye.
      const light = 1 - 0.18 * (row / ROWS);
      const body = mix([0.3, 0.56, 0.43], [0.2, 0.48, 0.52], tone);
      const deepest = wide * 0.74;
      k.rock(
        { ...wave, h: deepest, bell: wave.h / deepest },
        mix([0, 0, 0], body, light),
        mix([0.38, 0.6, 0.5], [0.34, 0.56, 0.56], tone),
        0.07,
      );
      // Bands follow the crest, one light and one dark, and run together at the sides.
      // The brush is pressed on one wave and only touches the next.
      const press = 0.55 + 0.9 * rand();
      const bands = 5 + Math.round((3 * row) / ROWS + rand());
      let deep = 0.02 * wide;
      for (let j = 0; j < bands; j++) {
        const pale = j % 2 === 0;
        k.outline(
          { ...wave, y: wave.y - deep, w: wave.w * (1 - j * 0.095), h: wave.h * (1 - j * 0.08) },
          wide * (pale ? 0.008 : 0.0095 * press) * near(1, 0.3),
          pale ? mix([0.62, 0.8, 0.7], [0.56, 0.76, 0.74], tone) : dark,
          pale ? 0.95 - j * 0.06 : 0.9 - j * 0.05,
          0.4,
          0.9,
          { draft: j === 3 ? k.now.draft + 0.15 : SKIP, later: 0.3 + j * 0.08, takes: 0.25 },
        );
        deep += wide * near(0.05, 0.012);
      }
      k.outline(wave, wide * 0.0135 * (0.7 + 0.5 * press), dark, 0.95, 0.15, 0.55, {
        draft: k.now.draft,
        later: 0.35,
        takes: 0.3,
      });
    }
    // Foam fills the hollow under every other wave of some rows. The next row stands before its foot.
    k.now.pale = 0;
    if (row % 4 === 1)
      waves.forEach((wave, i) => {
        if ((i + (row >> 2)) % 2) return;
        const foot = wave.y - high - 0.04 * wide;
        const z = wide / 0.84;
        k.turn(((wave.x + 5.3) % 2.65) / 2.65);
        k.clump(
          wave.x,
          foot - 0.03 * z,
          0.23 * z,
          0.11 * z,
          WHITE,
          [0.8, 0.88, 0.86],
          0.35,
          1,
          0.5,
          { at: LAST[0] + 0.2, takes: 0.2 },
        );
        for (const [dx, size] of [
          [-0.13, 0.115],
          [0.14, 0.11],
          [0.005, 0.135],
        ] as const)
          paintFoam(k, wave.x + dx * z, foot + 0.03 * z, size * z, wave.x < 0 ? 1 : -1);
      });
  }
  return new Float32Array(k.data);
}

/** A tuft of needles that fans out from one point, the way `up`. */
function paintTuft(
  k: Sheet,
  x: number,
  y: number,
  up: number,
  long: number,
  pale: number,
  t: Timing,
) {
  const { rand, near } = k;
  const n = 5 + Math.floor(rand() * 4);
  for (let i = 0; i < n; i++) {
    const a = up + ((i + 0.5) / n - 0.5) * 2 + near(0, 0.1);
    const l = long * near(0.85, 0.2);
    const end: Point = [x + Math.cos(a) * l, y + Math.sin(a) * l];
    const mid: Point = [(x + end[0]) / 2, (y + end[1]) / 2 + l * 0.05];
    const ink =
      rand() < pale
        ? mix([0.17, 0.43, 0.25], [0.45, 0.66, 0.38], rand())
        : ([0.1, 0.29, 0.21] as Rgb);
    k.line([[x, y], mid, mid, end], 0.0042 + 0.003 * rand(), ink, 0.92, 0.1, 0.3, 0.75, t);
  }
}

type Pad = readonly [x: number, y: number, r: number];

/** A cushion of needles: a few round lobes grown together, full above and flat below. */
function paintClump(k: Sheet, x: number, y: number, r: number, depth = 0) {
  const { rand, near } = k;
  const flat = 0.62 + 0.25 * rand();
  const lean = near(0, 0.16);
  const lobes: [number, number, number, number][] = [];
  // The crown lobes stand behind, and the low ones before them.
  const n = r > 0.24 ? 3 : 2;
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n - 0.5) * 2;
    lobes.push([
      x + r * (u * 0.75 + lean),
      y + r * flat * near(0.38 - 0.3 * u * u, 0.1),
      r * near(0.62, 0.1),
      r * flat * near(0.66, 0.08),
    ]);
  }
  for (let i = 0; i <= n; i++) {
    const u = (i / n - 0.5) * 2;
    lobes.push([
      x + r * u * near(0.95, 0.08),
      y - r * flat * near(0.2 - 0.1 * u * u, 0.08),
      r * near(0.5, 0.09),
      r * flat * near(0.55, 0.06),
    ]);
  }
  const dark: Rgb = [0.08, 0.25, 0.18];
  lobes.forEach(([lx, ly, rx, ry], i) => {
    const body = mix(mix([0.27, 0.51, 0.35], [0.21, 0.44, 0.33], rand()), dark, depth);
    k.clump(lx, ly, rx, ry, body, mix(body, dark, 0.75), 0.4, 1, 0.8, { draft: COVER, takes: 0.3 });
    const share = i / lobes.length;
    // Short needles bristle along the upper rim of each lobe.
    const round = Math.round(150 * rx * 2);
    for (let j = 0; j < round; j++) {
      const a = Math.PI * (-0.12 + (1.24 * (j + rand())) / round);
      const px = lx + Math.cos(a) * rx * 0.9;
      const py = ly + Math.sin(a) * ry * 0.9;
      const way = near(a, 0.4);
      const long = 0.014 + 0.016 * rand();
      const end: Point = [px + Math.cos(way) * long, py + Math.sin(way) * long + 0.006];
      const ink =
        rand() < 0.75 + depth * 0.2 ? dark : mix([0.2, 0.46, 0.27], [0.4, 0.62, 0.36], rand());
      k.line([[px, py], [px, py], end, end], 0.0045 + 0.003 * rand(), ink, 0.92, 0.1, 0.2, 0.7, {
        draft: rand() < 0.5 ? k.now.draft + 0.4 * share : SKIP,
        later: 0.1,
        takes: 0.04,
      });
    }
    // Tufts on its face, light above and dark below.
    const tufts = Math.round(900 * rx * ry * (1 - depth * 0.5)) + 4;
    for (let j = 0; j < tufts; j++) {
      const a = rand() * Math.PI * 2;
      const f = Math.sqrt(rand()) * 0.78;
      const high = Math.sin(a) * f;
      paintTuft(
        k,
        lx + Math.cos(a) * f * rx,
        ly + high * ry - 0.01,
        near(Math.PI / 2 - Math.cos(a) * f * 0.7, 0.25),
        0.032 + 0.014 * rand(),
        (0.36 + 0.45 * high) * (1 - depth),
        { later: 0.25 + 0.3 * share, takes: 0.05 },
      );
    }
  });
}

type Curve = readonly [Point, Point, Point, Point];
/** A trunk, or a bough, which carries a pad on its end. */
interface Limb {
  /** Where it winds through. The end in the pad is not among them. */
  points: readonly Point[];
  /** Half its width at its foot. The twigs in the pad say how wide its end is. */
  wide: number;
  pad: Pad;
  /** How far the painter is through the work when it is begun. */
  turn: number;
  /** It spreads at its foot. */
  foot?: boolean;
}
/** A piece of a limb or of a twig, and when it is painted. */
interface Wood {
  curve: Curve;
  /** Half its width at its start and at its end. */
  from: number;
  to: number;
  foot?: boolean;
  draft: number;
  flat: number;
  paint: number;
  takes: number;
}

const on = (c: Curve, s: number): Point => {
  const r = 1 - s;
  const at = (j: 0 | 1) =>
    c[0][j] * r ** 3 + c[1][j] * 3 * r * r * s + c[2][j] * 3 * r * s * s + c[3][j] * s ** 3;
  return [at(0), at(1)];
};
/** The way that a curve goes at `s`, one long. */
const wayAt = (c: Curve, s: number): Point => {
  const [p, q] = [on(c, s - 0.02), on(c, s + 0.02)];
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return [(q[0] - p[0]) / l, (q[1] - p[1]) / l];
};

const layWood = (k: Sheet, w: Wood, extra: number, ink: Rgb, body: boolean) =>
  write(k.data, {
    a: pair(w.curve[0], w.curve[1]),
    b: pair(w.curve[2], w.curve[3]),
    ink,
    alpha: 1,
    rim: [1 - (w.to + extra) / (w.from + extra), body ? 1 : 0, w.foot ? 2 : 1, 0],
    kind: KIND.line,
    wide: w.from + extra,
    dry: 0,
    own: k.rand(),
    when: [body ? COVER : w.draft, w.flat, w.paint, w.takes],
  });

/** The twigs that a limb parts into in its pad. A limb is as thick as all its twigs together, so its end
 *  is as wide as they are side by side, and each goes on the way the limb went before it turns aside. */
const twigsOf = (r: number) => {
  const arms = r > 0.24 ? 5 : 4;
  const wide = 0.0125 * (r / 0.3) ** 0.7;
  return { arms, wide, end: wide * Math.sqrt(arms) };
};

/** Lays out a limb: the pieces of it, and of the twigs on its end. */
function growLimb(k: Sheet, { points, wide, pad, turn, foot }: Limb) {
  const { near, now } = k;
  const [x, y, r] = pad;
  const { arms, wide: thin, end } = twigsOf(r);
  const all: readonly Point[] = [...points, [x, y - r * 0.2]];
  const n = all.length - 1;
  const at = (i: number) => all[Math.min(Math.max(i, 0), n)]!;
  const w = (i: number) => wide + (end - wide) * (i / n) ** 0.8;
  k.turn(turn);
  // Curves that run on into each other at the points.
  const limb = Array.from({ length: n }, (_, i): Wood => {
    const [p, a, b, q] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return {
      curve: [
        a,
        [a[0] + (b[0] - p[0]) / 5, a[1] + (b[1] - p[1]) / 5],
        [b[0] - (q[0] - a[0]) / 5, b[1] - (q[1] - a[1]) / 5],
        b,
      ],
      from: w(i),
      to: w(i + 1),
      foot: foot && i === 0,
      draft: now.draft + (0.4 * i) / n,
      flat: now.flat,
      paint: now.paint + (0.5 * i) / n,
      takes: 0.5 / n + 0.1,
    };
  });
  // The twigs come with their pad, when the limb is done.
  turnTo(k, pad);
  const last = limb[n - 1]!.curve;
  const [fork, way] = [last[3], wayAt(last, 0.98)];
  const up = Math.atan2(way[1] + 1, way[0]);
  const twigs: Wood[] = [];
  const buds: { at: Point; paint: number }[] = [];
  const twig = (curve: Curve, from: number, later: number, takes: number) => {
    const paint = now.paint + later;
    twigs.push({
      curve,
      from,
      to: from * 0.4,
      draft: now.draft + 0.2,
      flat: now.flat,
      paint,
      takes,
    });
    buds.push({ at: curve[3], paint: paint + 0.45 });
  };
  for (let i = 0; i < arms; i++) {
    const side = (i / (arms - 1) - 0.5) * 2;
    const a = up - side * 1.3 + near(0, 0.1);
    const l = r * near(0.68, 0.08);
    const reach = [Math.cos(a) * l * 1.15, Math.sin(a) * l * 0.8] as const;
    const off = side * (end - thin);
    const start: Point = [fork[0] + way[1] * off, fork[1] - way[0] * off];
    const arm: Curve = [
      start,
      [start[0] + way[0] * l * 0.24, start[1] + way[1] * l * 0.24],
      [fork[0] + reach[0] * 0.55 + near(0, 0.014), fork[1] + reach[1] * 0.5 + near(0, 0.014)],
      [fork[0] + reach[0], fork[1] + reach[1]],
    ];
    const later = 0.6 + 0.03 * i;
    twig(arm, thin, later, 0.12);
    // It forks once more on each side.
    for (const s of [-1, 1]) {
      const spot = near(0.52, 0.07);
      const from = on(arm, spot);
      const go = wayAt(arm, spot);
      const b = Math.atan2(go[1], go[0]) + s * near(0.75, 0.2);
      const m = l * near(0.36, 0.08);
      const tip: Point = [from[0] + Math.cos(b) * m, from[1] + Math.sin(b) * m * 0.85];
      twig(
        [
          from,
          [from[0] + go[0] * m * 0.3, from[1] + go[1] * m * 0.3],
          [(from[0] + tip[0]) / 2 + near(0, 0.006), (from[1] + tip[1]) / 2 + near(0, 0.006)],
          tip,
        ],
        thin * 0.6,
        later + 0.1,
        0.08,
      );
    }
  }
  return { limb, twigs, buds };
}

/** The painter goes on to a pad: the crown is painted from the top down. */
const turnTo = (k: Sheet, [, y]: Pad) => k.turn(0.35 + (1.45 - y) * 0.42);

/** Bark in scales that lie across the wood, smaller toward the tip, and moss on both sides of it. */
function paintBark(k: Sheet, wood: Wood, i: number) {
  const { rand, near } = k;
  const { curve, from: thick } = wood;
  if (thick < 0.02) return;
  const long = Math.hypot(curve[3][0] - curve[0][0], curve[3][1] - curve[0][1]);
  const rows = Math.round(long / (thick * 0.42));
  for (let row = 0; row < rows; row++)
    for (let c = -1; c <= 1; c++) {
      const s = Math.min((row + 0.5 + near(0, 0.25)) / rows, 0.98);
      const [ux, uy] = wayAt(curve, s);
      const [px, py] = on(curve, s);
      const here = thick + (wood.to - thick) * s;
      const off = (c * 0.58 + (row % 2) * 0.3 - 0.15 + near(0, 0.08)) * here;
      const point = (a: number, b: number): Point => [
        px - uy * (off + a * here) + ux * b * here,
        py + ux * (off + a * here) + uy * b * here,
      ];
      if (c && Math.sin(row * 0.9 + c * 2 + i * 1.7) > 0.45 && rand() < 0.6) {
        const [mx, my] = point(c * 0.94 - off / here, near(0, 0.2));
        const size = near(0.0125, 0.004);
        k.clump(mx, my, size + 0.004, size + 0.004, DEEP, DEEP, 0.2, 0.9, 0.7, {
          later: 1.1,
          takes: 0.05,
        });
        k.clump(mx, my, size, size, MINT, [0.42, 0.68, 0.5], 0.5, 1, 0.8, {
          later: 1.15 + 0.3 * rand(),
          takes: 0.05,
        });
      }
      if (rand() < 0.35) continue;
      k.line(
        [point(-0.26, -0.1), point(-0.2, 0.26), point(0.2, 0.26), point(0.26, -0.1)],
        0.0035 + 0.0025 * rand(),
        rand() < 0.78 ? [0.42, 0.06, 0.05] : [0.97, 0.56, 0.38],
        0.75,
        0.35,
        1,
        0,
        { later: 0.5 + 0.4 * rand(), takes: 0.05 },
      );
    }
}

/** A tree: its trunk comes first in the list. Every pad lies on the end of a limb, so none of them hangs in
 *  the air. */
function paintTree(k: Sheet, limbs: readonly Limb[]) {
  for (const { pad } of [...limbs].sort((a, b) => b.pad[1] - a.pad[1])) {
    turnTo(k, pad);
    paintClump(k, ...pad);
  }
  const grown = limbs.map((limb) => ({ ...growLimb(k, limb), turn: limb.turn }));
  // The dark line goes round the whole tree and not through its joints, so all of it lies below the red.
  for (const { limb, twigs } of grown)
    for (const w of [...limb, ...twigs])
      layWood(k, w, Math.min(0.007, w.from * 0.35), [0.3, 0.04, 0.05], false);
  // The trunk covers the feet of its boughs.
  for (const { limb, turn } of [...grown].reverse()) {
    k.turn(turn);
    for (const w of limb) layWood(k, w, 0, RED, true);
    limb.forEach((w, i) => paintBark(k, w, i));
  }
  for (const { twigs, buds } of grown) {
    for (const w of twigs) layWood(k, w, 0, RED, true);
    for (const { at, paint } of buds)
      k.clump(
        at[0],
        at[1],
        k.near(0.0105, 0.003),
        k.near(0.0095, 0.002),
        MINT,
        [0.35, 0.6, 0.45],
        0.35,
        1,
        0.5,
        { later: paint - k.now.paint, takes: 0.05 },
      );
  }
}

export function paintPine(): Float32Array<ArrayBuffer> {
  // Each part has numbers of its own, so that a change to the trees leaves the rocks as they are.
  const k = sheet(33, PINE);
  const trees = sheet(34, PINE);
  const front = sheet(2264385141, PINE);
  // Low rounded rocks in rows, the nearer before the farther.
  const bank = (k: Sheet, rows: readonly number[]) => {
    const { near, rand } = k;
    for (const row of rows)
      for (let i = 0; i < 7; i++) {
        const x = 2.86 + row * -0.04 + i * 0.36 + (row % 2) * 0.17 + near(0, 0.05);
        // The bank falls away toward the water.
        const y = -1.52 - row * 0.21 - 0.34 * Math.max(0, 3.45 - x) + near(0, 0.05);
        k.turn(0.3 + (5 - x) * 0.3);
        const w = 0.25 + 0.1 * rand();
        paintRock(
          k,
          { x, y, w, h: 0.62, blunt: 0.75, upright: 1.1, lean: near(0, 0.12) },
          1.15,
          true,
        );
        if (rand() < 0.45)
          paintRock(
            k,
            {
              x: x + near(0, 0.1),
              y: y - 0.12,
              w: w * 0.55,
              h: 0.45,
              blunt: 0.6,
              upright: 1.15,
              lean: near(0, 0.1),
            },
            0.8,
            true,
          );
      }
  };
  // Needles at the back, in shade.
  const back: [number, number, number][] = [
    [3.72, 1.5, 0.3],
    [4.4, 1.2, 0.36],
    [3.02, 1.08, 0.27],
    [3.72, 0.86, 0.3],
    [4.5, 0.46, 0.32],
    [3.02, 0.36, 0.22],
  ];
  back.forEach(([x, y, r]) => {
    k.turn(0.3 + (1.45 - y) * 0.4);
    paintClump(k, x, y, r, 0.45);
  });
  bank(k, [0]);
  // Two trunks rise side by side out of the rocks and wind away from each other. There is room between the
  // pads for the boughs.
  paintTree(trees, [
    {
      points: [
        [3.82, -1.95],
        [3.98, -1.3],
        [3.76, -0.7],
        [3.98, -0.12],
        [3.84, 0.42],
        [3.98, 0.8],
      ],
      wide: 0.088,
      pad: [4.02, 1.06, 0.31],
      turn: 0,
      foot: true,
    },
    {
      points: [
        [3.92, -0.3],
        [4.2, -0.2],
        [4.38, 0],
      ],
      wide: 0.042,
      pad: [4.52, 0.2, 0.28],
      turn: 0.12,
    },
    {
      points: [
        [3.86, 0.36],
        [4.14, 0.42],
        [4.36, 0.44],
        [4.58, 0.58],
      ],
      wide: 0.04,
      pad: [4.66, 0.8, 0.3],
      turn: 0.12,
    },
    {
      points: [
        [3.82, -0.56],
        [4.02, -0.54],
        [4.2, -0.48],
      ],
      wide: 0.03,
      pad: [4.3, -0.32, 0.19],
      turn: 0.12,
    },
  ]);
  paintTree(trees, [
    {
      points: [
        [3.6, -1.95],
        [3.3, -1.28],
        [3.52, -0.62],
        [3.24, -0.04],
        [3.44, 0.54],
        [3.24, 1.0],
      ],
      wide: 0.104,
      pad: [3.32, 1.42, 0.34],
      turn: 0.02,
      foot: true,
    },
    {
      points: [
        [3.36, -0.26],
        [3.1, -0.1],
        [2.88, -0.16],
        [2.74, 0.02],
      ],
      wide: 0.048,
      pad: [2.68, 0.22, 0.22],
      turn: 0.15,
    },
    {
      points: [
        [3.38, 0.34],
        [3.1, 0.48],
        [2.92, 0.44],
        [2.76, 0.62],
      ],
      wide: 0.044,
      pad: [2.68, 0.88, 0.27],
      turn: 0.15,
    },
    {
      points: [
        [3.38, 0.38],
        [3.56, 0.4],
        [3.68, 0.5],
      ],
      wide: 0.034,
      pad: [3.72, 0.66, 0.19],
      turn: 0.15,
    },
    {
      points: [
        [3.2, 0.44],
        [3.12, 0.54],
      ],
      wide: 0.022,
      pad: [3.08, 0.7, 0.19],
      turn: 0.17,
    },
    {
      points: [
        [3.3, 0.06],
        [3.18, 0.08],
      ],
      wide: 0.022,
      pad: [3.1, 0.2, 0.15],
      turn: 0.17,
    },
  ]);
  bank(front, [1, 2, 3, 4, 5]);
  return new Float32Array([...k.data, ...trees.data, ...front.data]);
}
