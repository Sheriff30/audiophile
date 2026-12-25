import type { CartLine, ProductSlug } from '@app-types';

import { PRODUCTS } from '@constants';

export const MAX_QUANTITY = 10;
const SHIPPING = 50;
const VAT_RATE = 0.2;

export type CartTotals = { subtotal: number; shipping: number; vat: number; total: number };

const priceOf = (slug: ProductSlug) => PRODUCTS.find((product) => product.slug === slug)?.price ?? 0;

/** What the design's summary shows: shipping is a flat $50, and VAT is 20% of the products, already in their price. */
export function toTotals(lines: CartLine[]): CartTotals {
  const subtotal = lines.reduce((sum, line) => sum + priceOf(line.slug) * line.quantity, 0);
  return { subtotal, shipping: SHIPPING, vat: Math.floor(subtotal * VAT_RATE), total: subtotal + SHIPPING };
}

/** Keeps only lines this shop can sell: the stored cart may be older than the catalogue, or edited by hand. */
export function toLines(stored: unknown): CartLine[] {
  if (!Array.isArray(stored)) return [];
  return PRODUCTS.flatMap(({ slug }) => {
    const line = stored.find((item: Partial<CartLine> | null) => item?.slug === slug) as CartLine | undefined;
    const quantity = Math.min(Math.trunc(Number(line?.quantity)), MAX_QUANTITY);
    return quantity > 0 ? [{ slug, quantity }] : [];
  });
}
