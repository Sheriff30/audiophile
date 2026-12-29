/** Where each number of a product's curve is measured, from the lowest note to the highest. */
export const FREQUENCIES = [20, 40, 80, 160, 315, 630, 1250, 2500, 5000, 10000, 20000] as const;

export type Point = { x: number; y: number };

const LOW = Math.log10(FREQUENCIES[0]);
const SPAN = Math.log10(FREQUENCIES[FREQUENCIES.length - 1]) - LOW;

/** From 0 at 20 Hz to 1 at 20 kHz. Pitch is heard in ratios, so each octave takes the same room. */
export const placeOf = (frequency: number) => (Math.log10(frequency) - LOW) / SPAN;

export const GRAPH = { width: 720, height: 260, top: 12, most: 9, least: -15 } as const;

/** The height of so many decibels on the graph; what is off it rests on the edge. */
export const heightOf = (decibels: number) => {
  const kept = Math.max(GRAPH.least, Math.min(GRAPH.most, decibels));
  return Math.round((GRAPH.top + ((GRAPH.most - kept) / (GRAPH.most - GRAPH.least)) * (GRAPH.height - GRAPH.top * 2)) * 10) / 10;
};

export const pointsOf = (curve: readonly number[]): Point[] =>
  curve.map((decibels, index) => ({ x: Math.round(placeOf(FREQUENCIES[index]) * GRAPH.width * 10) / 10, y: heightOf(decibels) }));

/** A smooth line through every point that never bulges past them (monotone cubic), so it shows no peak that isn't there. */
export function smooth(points: Point[]): string {
  if (points.length < 2) return '';
  const round = (value: number) => Math.round(value * 10) / 10;
  const slopes = points.slice(1).map((point, index) => (point.y - points[index].y) / (point.x - points[index].x));
  const tangents = points.map((_, index) => {
    if (index === 0) return slopes[0];
    if (index === points.length - 1) return slopes[index - 1];
    const [before, after] = [slopes[index - 1], slopes[index]];
    return before * after <= 0 ? 0 : (2 * before * after) / (before + after);
  });
  const segments = points.slice(1).map((point, index) => {
    const from = points[index];
    const third = (point.x - from.x) / 3;
    return `C${round(from.x + third)} ${round(from.y + tangents[index] * third)} ${round(point.x - third)} ${round(point.y - tangents[index + 1] * third)} ${point.x} ${point.y}`;
  });
  return `M${points[0].x} ${points[0].y}${segments.join('')}`;
}

/** How loud the ear finds each of `FREQUENCIES`, next to the middle (the A-weighting, in decibels). */
const EAR = [-50, -35, -22, -13, -7, -2, 1, 1, 1, -3, -9];

/** How much to turn a product down so that it is as loud as the recording: people call the louder one better. */
export function evenOut(curve: readonly number[]): number {
  const power = (decibels: number) => 10 ** (decibels / 10);
  const heard = curve.reduce((sum, decibels, index) => sum + power(decibels + EAR[index]), 0);
  const flat = EAR.reduce((sum, decibels) => sum + power(decibels), 0);
  // What plays only the lowest notes can't be brought up to a whole recording.
  return Math.min(6, -10 * Math.log10(heard / flat));
}

export type Character = 'deep' | 'warm' | 'even' | 'clear' | 'bright' | 'light' | 'lowOnly';

/** What the line means, in a word. */
export function characterOf(curve: readonly number[]): Character {
  const mean = (from: number, to: number) => curve.slice(from, to).reduce((sum, value) => sum + value, 0) / (to - from);
  const [low, middle, high] = [mean(0, 3), mean(4, 7), mean(7, 10)];
  if (middle < -12) return 'lowOnly';
  if (low - middle >= 2.5) return 'deep';
  if (low - middle <= -3) return 'light';
  if (high - middle >= 1.2) return low - middle >= 1 ? 'clear' : 'bright';
  if (low - middle >= 0.8) return 'warm';
  return 'even';
}
