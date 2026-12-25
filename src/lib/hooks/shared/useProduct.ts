'use client';

import type { ProductSlug } from '@app-types';

import { useAppTranslation } from './useAppTranslation';

export type ProductTexts = {
  name: string;
  /** The name as a heading, on its two lines. */
  title: string;
  /** Under its picture in "You may also like". */
  card: string;
  /** In the cart. */
  short: string;
  description: string;
  features: string[];
  includes: string[];
};

/** A product's words in the reader's language. */
export function useProductTexts(): (slug: ProductSlug) => ProductTexts {
  const { t } = useAppTranslation('catalogue');
  return (slug) => t(slug, { returnObjects: true }) as unknown as ProductTexts;
}
