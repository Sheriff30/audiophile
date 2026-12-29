import type { Colour, ProductSlug } from '@app-types';

import { findProduct } from '@constants';

export const SPIN_FRAMES = 24;

const mine = (slug: ProductSlug, colour?: Colour) => {
  const colours = findProduct(slug)?.colours ?? [];
  return colours.find((name) => name === colour) ?? colours[0];
};

/** The product on its own, standing up: for its page and for cards. The design's six come with their own. */
export const pictureOf = (slug: ProductSlug, colour?: Colour) =>
  findProduct(slug)?.isFeatured
    ? `/assets/product-${slug}/desktop/image-category-page-preview.jpg`
    : `/assets/products/${slug}-${mine(slug, colour)}.webp`;

/** The small square one of carts, orders and lists. */
export const thumbOf = (slug: ProductSlug, colour?: Colour) =>
  findProduct(slug)?.isFeatured ? `/assets/cart/image-${slug}.jpg` : `/assets/products/${slug}-${mine(slug, colour)}-s.webp`;

export const closeUpOf = (slug: ProductSlug) => `/assets/products/${slug}-close.webp`;
export const spinOf = (slug: ProductSlug, frame: number) => `/assets/products/${slug}-spin-${String(frame).padStart(2, '0')}.webp`;
