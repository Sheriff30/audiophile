import type { FC } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductSlug } from '@app-types';

import { FULL_ROUTES_PATH } from '@routes';

import { storeButton, type StoreButtonTone } from './storeButton';

type ProductLinkProps = { slug: ProductSlug; tone?: StoreButtonTone; className?: string };

/** "See product", which also tells a screen reader which one. */
const ProductLink: FC<ProductLinkProps> = ({ slug, tone, className }) => {
  const { t } = useAppTranslation('store');
  const textsOf = useProductTexts();

  return (
    <KitLink href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}`} className={storeButton({ tone, className })}>
      {t('seeProduct')}
      <span className="sr-only"> {textsOf(slug).name}</span>
    </KitLink>
  );
};

export default ProductLink;
