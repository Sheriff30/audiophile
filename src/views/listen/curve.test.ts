import { describe, expect, it } from 'vite-plus/test';

import { PRODUCTS } from '@constants';

import { characterOf, evenOut, FREQUENCIES, GRAPH, heightOf, placeOf, pointsOf, smooth } from './curve';

const FLAT = FREQUENCIES.map(() => 0);

describe('a response curve', () => {
  it('gives each octave the same room', () => {
    expect(placeOf(20)).toBe(0);
    expect(placeOf(20_000)).toBeCloseTo(1);
    expect(placeOf(80) - placeOf(40)).toBeCloseTo(placeOf(8000) - placeOf(4000));
  });
  it('keeps to the graph', () => expect([heightOf(-60), heightOf(60)]).toEqual([GRAPH.height - GRAPH.top, GRAPH.top]));
  it('draws no peak past its points', () => {
    const points = pointsOf([0, 6, 6, 0, -6, 0, 0, 3, 0, 0, 0]);
    const heights = [...smooth(points).matchAll(/ (-?[\d.]+)/g)].map(([, y]) => Number(y));
    expect(Math.min(...heights)).toBeGreaterThanOrEqual(Math.min(...points.map(({ y }) => y)));
  });
  it('plays level as it is, and turns down what is louder', () => {
    expect(evenOut(FLAT)).toBeCloseTo(0);
    expect(evenOut(FLAT.map(() => 4))).toBeCloseTo(-4);
    expect(evenOut(FLAT.map(() => -30))).toBe(6);
  });
  it('has a point for every frequency, for every product that sounds', () => {
    for (const { curve } of PRODUCTS) expect(curve === null || curve.length === FREQUENCIES.length).toBe(true);
  });
  it.each([
    ['zx15-subwoofer', 'lowOnly'],
    ['zx2-portable-speaker', 'light'],
    ['xx40-headphones', 'deep'],
    ['xx80-open-headphones', 'even'],
  ])('calls %s "%s"', (slug, character) =>
    expect(characterOf(PRODUCTS.find((product) => product.slug === slug)?.curve ?? [])).toBe(character),
  );
});
