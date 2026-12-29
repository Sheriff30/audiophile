import { describe, expect, it } from 'vite-plus/test';

import { PRODUCTS } from '@constants';
import { LOCALES } from '@locales';

import { countFacets, distance, type Filters, find, nearest, plain, priceStepOf, readFilters, type Shelved, writeFilters } from './search';

type Texts = Record<string, { name: string; card: string; description: string }>;
const shelve = (texts: Texts): Shelved[] =>
  PRODUCTS.map((product) => ({
    product,
    now: { price: product.price, was: product.was, stars: 4, reviews: 1, stockOf: () => 1, isGone: product.slug === 'woven-cable' },
    words: [
      `${texts[product.slug].name} ${texts[product.slug].card}`,
      `${product.category} ${product.traits.join(' ')} ${texts[product.slug].description}`,
    ]
      .map(plain)
      .join('|'),
  }));
const english = shelve(LOCALES.EN.catalogue as Texts);
const arabic = shelve(LOCALES.AR.catalogue as Texts);

const NONE: Filters = {
  query: '',
  categories: [],
  colours: [],
  traits: [],
  prices: [],
  isInStock: false,
  isReduced: false,
  sort: 'popular',
};
const slugs = (change: Partial<Filters>, items = english) => find(items, { ...NONE, ...change }).map(({ product }) => product.slug);

describe('finding a product', () => {
  it.each([
    ['turntable', 'tt1-turntable'],
    ['tuntable', 'tt1-turntable'],
    ['sounbdar', 'zx20-soundbar'],
    ['ZX12', 'zx12-floor-speakers'],
    ['valve amp', 'ax9-valve-amplifier'],
  ])('finds "%s" first', (query, slug) => expect(slugs({ query })[0]).toBe(slug));

  it('does not guess at model numbers', () => expect(slugs({ query: 'zx13' })).toEqual([]));
  it('reads Arabic whichever way its letters are written', () => {
    expect(slugs({ query: 'أسطوانات' }, arabic)).toContain('record-brush');
    expect(slugs({ query: 'اسطوانات' }, arabic)).toEqual(slugs({ query: 'أسطوانات' }, arabic));
  });
  it('needs every word', () => expect(slugs({ query: 'xx40 turntable' })).toEqual([]));
  it('offers the nearest name', () =>
    expect(
      nearest('sondbarr', [
        { slug: 'zx20-soundbar', name: 'ZX20 Soundbar' },
        { slug: 'woven-cable', name: 'Woven Cable' },
      ])?.slug,
    ).toBe('zx20-soundbar'));
  it('counts a swap as one slip', () => expect([distance('form', 'from', 2), distance('abc', 'xyz', 1)]).toEqual([1, 2]));
});

describe('narrowing the shop', () => {
  it('takes any of the colours but all of the traits', () => {
    expect(slugs({ traits: ['wireless', 'waterproof'] })).toEqual(['yx3-earbuds', 'zx2-portable-speaker']);
    expect(slugs({ colours: ['red', 'oak'] }).toSorted()).toEqual(['record-brush', 'yx5-monitors']);
  });
  it.each(['categories', 'colours', 'prices', 'traits'] as const)('counts what each of the %s would leave', (facet) => {
    const base = { ...NONE, isInStock: true };
    for (const [value, count] of Object.entries(countFacets(english, base)[facet])) {
      expect(slugs({ ...base, [facet]: [facet === 'prices' ? Number(value) : value] })).toHaveLength(count);
    }
  });
  it.each([
    [99, 0],
    [100, 100],
    [2999, 1000],
    [5200, 3000],
  ])('puts $%i in the group from %i', (price, step) => expect(priceStepOf(price)).toBe(step));
  it('orders by price', () =>
    expect(slugs({ sort: 'cheap', categories: ['accessories'] })).toEqual([
      'record-brush',
      'travel-case',
      'woven-cable',
      'headphone-stand',
    ]));
  it('goes to the address and back', () => {
    const filters: Filters = {
      ...NONE,
      query: 'a b',
      categories: ['speakers'],
      colours: ['clay'],
      traits: ['wireless'],
      prices: [0, 300],
      isReduced: true,
      sort: 'rated',
    };
    expect(readFilters(new URLSearchParams(writeFilters(filters).toString()), ['clay', 'red'], ['wireless'])).toEqual(filters);
    expect(readFilters(new URLSearchParams('category=nope&from=7&sort=x'), [], [])).toEqual(NONE);
  });
});
