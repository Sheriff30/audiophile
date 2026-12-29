import type { Category, Colour, ProductForReadDto, ProductSlug, Trait } from '@app-types';

import type { ProductNow } from '@hooks/queries';

export const CATEGORIES = [
  'headphones',
  'earphones',
  'speakers',
  'turntables',
  'electronics',
  'accessories',
] as const satisfies readonly Category[];
export const SORTS = ['popular', 'new', 'cheap', 'dear', 'rated'] as const;
export type Sort = (typeof SORTS)[number];

/** Where each price group starts; it ends where the next begins. */
export const PRICE_STEPS = [0, 100, 300, 1000, 3000] as const;
export type PriceStep = (typeof PRICE_STEPS)[number];

export type Filters = {
  query: string;
  categories: Category[];
  colours: Colour[];
  traits: Trait[];
  prices: PriceStep[];
  isInStock: boolean;
  isReduced: boolean;
  sort: Sort;
};
type Facet = 'categories' | 'colours' | 'traits' | 'prices' | 'isInStock' | 'isReduced';

export type Shelved = { product: ProductForReadDto; now: ProductNow; words: string };

/** Letters as they are compared: no accents or Arabic marks, and one form of each alef, yeh and teh marbuta. */
export const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replaceAll(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u0640]/g, '')
    .replaceAll(/[أإآٱ]/g, 'ا')
    .replaceAll('ى', 'ي')
    .replaceAll('ة', 'ه')
    .replaceAll(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();

/** How many letters have to be changed, added, dropped or swapped with the next to make one word the other; past `most`, just `most + 1`. */
export function distance(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return most + 1;
  let before: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let i = 1; i <= a.length; i += 1) {
    const row = [i];
    for (let j = 1; j <= b.length; j += 1) {
      const isSame = a[i - 1] === b[j - 1];
      row[j] = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (isSame ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) row[j] = Math.min(row[j], before[j - 2] + 1);
    }
    if (Math.min(...row) > most) return most + 1;
    before = last;
    last = row;
  }
  return last[b.length];
}

/** How well one typed word is found: 3 as a word, 2 as the start of one, 1 with a slip of the fingers, 0 not at all. */
function wordScore(typed: string, words: string[]): number {
  if (words.includes(typed)) return 3;
  if (words.some((word) => word.startsWith(typed) || (typed.length > 2 && word.includes(typed)))) return 2;
  // Short words and model numbers have too many neighbours to guess at.
  const slips = typed.length < 4 || /\d/.test(typed) ? 0 : typed.length < 8 ? 1 : 2;
  const isNear = (word: string) =>
    distance(typed, word, slips) <= slips || (word.length > typed.length && distance(typed, word.slice(0, typed.length), slips) <= slips);
  return slips && words.some(isNear) ? 1 : 0;
}

/** Every typed word has to be found somewhere. The name counts for more than the rest of the words. */
export function score(query: string, { words, product }: Pick<Shelved, 'words' | 'product'>): number {
  const typed = plain(query).split(' ').filter(Boolean);
  if (!typed.length) return 1;
  const [name = '', ...rest] = words.split('|');
  const nameWords = [...name.split(' '), ...plain(product.slug).split(' ')];
  const restWords = rest.join(' ').split(' ');
  let total = 0;
  for (const word of typed) {
    const best = Math.max(wordScore(word, nameWords) * 3, wordScore(word, restWords));
    if (!best) return 0;
    total += best;
  }
  return total;
}

export const priceStepOf = (price: number): PriceStep => PRICE_STEPS.findLast((step) => price >= step) ?? 0;

const TESTS: Record<Facet, (item: Shelved, filters: Filters) => boolean> = {
  categories: ({ product }, { categories }) => !categories.length || categories.includes(product.category),
  colours: ({ product }, { colours }) => !colours.length || product.colours.some((colour) => colours.includes(colour)),
  // Each trait narrows: wireless and waterproof means both.
  traits: ({ product }, { traits }) => traits.every((trait) => product.traits.includes(trait)),
  prices: ({ now }, { prices }) => !prices.length || prices.includes(priceStepOf(now.price)),
  isInStock: ({ now }, { isInStock }) => !isInStock || !now.isGone,
  isReduced: ({ now }, { isReduced }) => !isReduced || now.was !== null,
};
const FACETS = Object.keys(TESTS) as Facet[];

const passes = (item: Shelved, filters: Filters, except?: Facet) =>
  FACETS.every((facet) => facet === except || TESTS[facet](item, filters)) && score(filters.query, item) > 0;

const ORDER: Record<Sort, (a: Shelved, b: Shelved) => number> = {
  popular: (a, b) => b.product.rank - a.product.rank,
  new: (a, b) => Number(b.product.isNew) - Number(a.product.isNew) || b.product.rank - a.product.rank,
  cheap: (a, b) => a.now.price - b.now.price,
  dear: (a, b) => b.now.price - a.now.price,
  rated: (a, b) => b.now.stars - a.now.stars || b.now.reviews - a.now.reviews,
};

/** What the filters leave, in order. While something is typed, the best matches come first. */
export function find(items: Shelved[], filters: Filters): Shelved[] {
  const byScore = (a: Shelved, b: Shelved) =>
    filters.query && filters.sort === 'popular' ? score(filters.query, b) - score(filters.query, a) : 0;
  return items.filter((item) => passes(item, filters)).toSorted((a, b) => byScore(a, b) || ORDER[filters.sort](a, b));
}

export type Counts = {
  categories: Partial<Record<Category, number>>;
  colours: Partial<Record<Colour, number>>;
  traits: Partial<Record<Trait, number>>;
  prices: Partial<Record<PriceStep, number>>;
  isInStock: number;
  isReduced: number;
};

const tally = <K extends string | number>(keys: K[]): Partial<Record<K, number>> => {
  const counts: Partial<Record<K, number>> = {};
  for (const key of keys) counts[key] = (counts[key] ?? 0) + 1;
  return counts;
};

/** How many each choice would leave, given all the other choices: a zero is a dead end the visitor can see coming. */
export function countFacets(items: Shelved[], filters: Filters): Counts {
  const left = (facet: Facet) => items.filter((item) => passes(item, filters, facet));
  return {
    categories: tally(left('categories').map(({ product }) => product.category)),
    colours: tally(left('colours').flatMap(({ product }) => product.colours)),
    // Traits narrow each other, so theirs are counted among what the chosen ones leave.
    traits: tally(items.filter((item) => passes(item, filters)).flatMap(({ product }) => product.traits)),
    prices: tally(left('prices').map(({ now }) => priceStepOf(now.price))),
    isInStock: left('isInStock').filter(({ now }) => !now.isGone).length,
    isReduced: left('isReduced').filter(({ now }) => now.was !== null).length,
  };
}

const list = <T extends string>(value: string | null, known: readonly T[]): T[] =>
  known.filter((name) => (value ?? '').split(',').includes(name));

/** The filters live in the address, so a search can be sent to someone and the back button undoes a choice. */
export function readFilters(params: URLSearchParams, colours: readonly Colour[], traits: readonly Trait[]): Filters {
  return {
    query: params.get('q') ?? '',
    categories: list(params.get('category'), CATEGORIES),
    colours: list(params.get('colour'), colours),
    traits: list(params.get('is'), traits),
    prices: PRICE_STEPS.filter((step) => (params.get('from') ?? '').split(',').includes(String(step))),
    isInStock: params.has('stock'),
    isReduced: params.has('reduced'),
    sort: SORTS.find((sort) => sort === params.get('sort')) ?? 'popular',
  };
}

export function writeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.query) params.set('q', filters.query);
  if (filters.categories.length) params.set('category', filters.categories.join(','));
  if (filters.colours.length) params.set('colour', filters.colours.join(','));
  if (filters.traits.length) params.set('is', filters.traits.join(','));
  if (filters.prices.length) params.set('from', filters.prices.join(','));
  if (filters.isInStock) params.set('stock', '1');
  if (filters.isReduced) params.set('reduced', '1');
  if (filters.sort !== 'popular') params.set('sort', filters.sort);
  return params;
}

/** The nearest name when nothing is found: "did you mean". */
export function nearest(query: string, names: { slug: ProductSlug; name: string }[]): { slug: ProductSlug; name: string } | null {
  const typed = plain(query);
  if (typed.length < 3) return null;
  const ranked = names
    .map((entry) => ({
      entry,
      far: Math.min(
        ...plain(entry.name)
          .split(' ')
          .concat(plain(entry.name))
          .map((word) => distance(typed, word, 4)),
      ),
    }))
    .toSorted((a, b) => a.far - b.far);
  return ranked[0] && ranked[0].far <= Math.max(2, Math.floor(typed.length / 2)) ? ranked[0].entry : null;
}
