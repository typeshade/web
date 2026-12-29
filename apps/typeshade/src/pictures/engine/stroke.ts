// One stroke of a picture, by name. The painters write it here and ilwol/bake.shade.ts reads it, so the
// order of the numbers has to stay the order of the class Stroke in that file.

/** Numbers in one stroke. */
export const FLOATS = 24;

/** What a stroke is: `style.x` in the shader. */
export const KIND = { line: 0, outline: 1, rock: 2, clump: 3 } as const;

type Two = readonly [number, number];
type Three = readonly [number, number, number];
type Four = readonly [number, number, number, number];

export interface Stroke {
  /** A line: its first two points. A rock: apex, half width, height. A clump: middle, radii. */
  a: Four;
  /** A line: its last two points. For the others, what gives them their form. */
  b: Four;
  ink: Three;
  alpha: number;
  /** A rock or a clump: the colour toward the edge, and how far in it reaches. A line: how far it runs out,
   *  1 when it belongs to the flat colours too, how it is lit, and how much both ends are thinned. */
  rim: Four;
  kind: (typeof KIND)[keyof typeof KIND];
  /** The width of a line. */
  wide: number;
  /** How dry the brush is. A rock: how far its foot sinks into the dark. A clump: how pointed its ends are. */
  dry: number;
  /** A number of the stroke's own. */
  own: number;
  /** Seconds: when it is drawn in ink, when its flat colour and its own colour are laid, how long it takes. */
  when: Four;
}

/** Two points of a line, as `a` or `b` of a stroke. */
export const pair = (p: Two, q: Two): Four => [p[0], p[1], q[0], q[1]];

/** Puts a stroke at the end of `data`. */
export function write(data: number[], s: Stroke) {
  data.push(...s.a, ...s.b, ...s.ink, s.alpha, ...s.rim, s.kind, s.wide, s.dry, s.own, ...s.when);
}
