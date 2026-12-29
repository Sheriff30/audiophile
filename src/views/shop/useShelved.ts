import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import { PRODUCTS } from '@constants';

import { plain, type Shelved } from './search';

/** The whole shop with today's prices, and the words each product can be found by. */
export function useShelved(): Shelved[] {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();

  return PRODUCTS.map((product) => {
    const { name, card, description } = textsOf(product.slug);
    const traits = product.traits.map((trait) => t(`traits.${trait}`));
    const colours = product.colours.map((colour) => t(`colours.${colour}`));
    // Other names people type, in both languages.
    const also = t(`also.${product.category}`);
    const words = [
      `${name} ${card}`,
      `${t(`categories.${product.category}`)} ${also} ${traits.join(' ')} ${colours.join(' ')} ${description}`,
    ];
    return { product, now: nowOf(product.slug), words: words.map(plain).join('|') };
  });
}
