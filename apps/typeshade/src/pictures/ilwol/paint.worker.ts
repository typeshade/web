// Lays out the strokes away from the page's own thread: that takes longer than several frames.
import { paintLand, paintPine, paintSea } from './picture.ts';

const strokes = { land: paintLand(), sea: paintSea(), pine: paintPine() };
export type Strokes = typeof strokes;

postMessage(strokes, {
  transfer: Object.values(strokes).map((data) => data.buffer),
});
