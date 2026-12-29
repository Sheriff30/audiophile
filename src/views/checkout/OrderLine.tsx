import type { FC } from 'react';

import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { CartLine } from '@app-types';

import { findProduct } from '@constants';
import { cn } from '@utils';
import { formatPrice, thumbOf } from '@views/store';

type OrderLineProps = { line: CartLine; size?: 'md' | 'sm'; price?: number };

/** One product of an order: its picture, short name, price and how many. */
const OrderLine: FC<OrderLineProps> = ({ line: { slug, colour, quantity }, size = 'md', price }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const hasColours = (findProduct(slug)?.colours.length ?? 0) > 1;

  return (
    <li className="flex items-center gap-4 text-start">
      <img
        src={thumbOf(slug, colour)}
        alt=""
        width="64"
        height="64"
        className={cn('rounded-panel bg-mist shrink-0 object-cover', size === 'md' ? 'size-16' : 'size-12.5')}
      />
      <p className="type-body-strong flex min-w-0 grow justify-between gap-2">
        <span>
          <span className="block text-black">
            <bdi>{textsOf(slug).short}</bdi>
            <span className="text-fg-muted text-sm font-medium">{hasColours ? ` ${t(`colours.${colour}`)}` : ''}</span>
          </span>
          <bdi className="block text-sm leading-6.25 text-black/50">{formatPrice(price ?? findProduct(slug)?.price ?? 0)}</bdi>
        </span>
        <bdi className="text-black/50">x{quantity}</bdi>
      </p>
    </li>
  );
};

export default OrderLine;
