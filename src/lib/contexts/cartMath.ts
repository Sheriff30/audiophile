import type { CartLine, Coupon, DeliveryMethod, ProductSlug } from '@app-types';

import { findProduct } from '@constants';

export const MAX_QUANTITY = 10;
/** The design's flat $50 is the ordinary way; the other two came with the bigger shop. */
export const DELIVERY = { standard: 50, express: 95, collect: 0 } as const satisfies Record<DeliveryMethod, number>;
export const WRAP_PRICE = 5;
/** Points are spent a hundred at a time, and each hundred takes this off. */
export const POINTS_STEP = 100;
export const POINTS_WORTH = 2;
const VAT_RATE = 0.2;

export type PriceOf = (slug: ProductSlug) => number;

export type CartTotals = {
  subtotal: number;
  /** What the coupon takes off the goods. */
  discount: number;
  /** What the points take off after it. */
  pointsWorth: number;
  shipping: number;
  wrap: number;
  vat: number;
  total: number;
};

export type OrderChoices = { method?: DeliveryMethod; coupon?: Coupon | null; points?: number; isWrapped?: boolean };

const listPrice: PriceOf = (slug) => findProduct(slug)?.price ?? 0;

/** What a coupon's own goods come to in this cart. */
const coveredBy = (coupon: Coupon, lines: CartLine[], priceOf: PriceOf) =>
  lines
    .filter(({ slug }) => !coupon.category || findProduct(slug)?.category === coupon.category)
    .reduce((sum, { slug, quantity }) => sum + priceOf(slug) * quantity, 0);

/** Whether the coupon can be used on this cart: it covers something here, and enough of it. */
export function fitsCart(coupon: Coupon, lines: CartLine[], priceOf: PriceOf = listPrice): boolean {
  const covered = coveredBy(coupon, lines, priceOf);
  return covered > 0 && covered >= coupon.minimum;
}

/**
 * The summary's sums, worked out just as the database's `checkout` does: it refuses an order whose total isn't its own.
 * VAT is 20% of the goods, already in their price.
 */
export function toTotals(
  lines: CartLine[],
  { method = 'standard', coupon = null, points = 0, isWrapped = false }: OrderChoices = {},
  priceOf: PriceOf = listPrice,
): CartTotals {
  const subtotal = lines.reduce((sum, { slug, quantity }) => sum + priceOf(slug) * quantity, 0);
  const used = coupon && fitsCart(coupon, lines, priceOf) ? coupon : null;
  const covered = used ? coveredBy(used, lines, priceOf) : 0;

  const discount =
    used?.kind === 'percent' ? Math.floor((covered * used.value) / 100) : used?.kind === 'amount' ? Math.min(used.value, covered) : 0;
  const shipping = used?.kind === 'delivery' ? 0 : DELIVERY[method];
  const pointsWorth = (points / POINTS_STEP) * POINTS_WORTH;
  const wrap = isWrapped ? WRAP_PRICE : 0;
  const goods = subtotal - discount - pointsWorth;

  return { subtotal, discount, pointsWorth, shipping, wrap, vat: Math.floor(goods * VAT_RATE), total: goods + shipping + wrap };
}

/** The most points this order can take: whole hundreds, no more than there are, and never more than the goods cost. */
export function mostPoints(balance: number, goods: number): number {
  return Math.max(0, Math.min(Math.floor(balance / POINTS_STEP), Math.floor(goods / POINTS_WORTH))) * POINTS_STEP;
}

export const isSameLine = (a: Pick<CartLine, 'slug' | 'colour'>, b: Pick<CartLine, 'slug' | 'colour'>) =>
  a.slug === b.slug && a.colour === b.colour;

/** Keeps only lines this shop can sell: the stored cart may be older than the catalogue, or edited by hand. */
export function toLines(stored: unknown): CartLine[] {
  if (!Array.isArray(stored)) return [];
  const lines: CartLine[] = [];
  for (const item of stored as (Partial<CartLine> | null)[]) {
    const product = findProduct(item?.slug);
    const quantity = Math.min(Math.trunc(Number(item?.quantity)), MAX_QUANTITY);
    if (!product || !(quantity > 0)) continue;
    // A cart from before there were colours means the one there was.
    const colour = product.colours.find((name) => name === item?.colour) ?? product.colours[0];
    const line = { slug: product.slug, colour, quantity };
    if (!lines.some((other) => isSameLine(other, line))) lines.push(line);
  }
  return lines;
}

/** Two carts made one: everything in either, and the larger number where they agree on a thing. */
export function joinLines(mine: CartLine[], theirs: CartLine[]): CartLine[] {
  const joined = mine.map((line) => ({
    ...line,
    quantity: Math.max(line.quantity, theirs.find((other) => isSameLine(other, line))?.quantity ?? 0),
  }));
  return [...joined, ...theirs.filter((line) => !mine.some((other) => isSameLine(other, line)))];
}
