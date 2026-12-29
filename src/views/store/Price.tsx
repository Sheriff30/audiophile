import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';

import { Given } from './Given';
import { formatPrice } from './price';

type PriceProps = { price: number; was?: number | null; className?: string };

/** The price, and the one it came down from. */
export const Price: FC<PriceProps> = ({ price, was, className }) => {
  const { t } = useAppTranslation('shop');

  return (
    <span className={cn('inline-flex flex-wrap items-baseline gap-x-3', className)}>
      <bdi>{formatPrice(price)}</bdi>
      <Given value={was}>
        {(before) => (
          <s className="text-quiet text-[0.8em] font-bold">
            <span className="sr-only">{t('was')} </span>
            <bdi>{formatPrice(before)}</bdi>
          </s>
        )}
      </Given>
    </span>
  );
};
