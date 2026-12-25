import type { FC } from 'react';

import { useProductTexts } from '@hooks/shared';

import type { CartLine } from '@app-types';

import { findProduct } from '@constants';
import { cn } from '@utils';
import { formatPrice } from '@views/store';

type OrderLineProps = { line: CartLine; size?: 'md' | 'sm'; price?: number };

/** One product of an order: its picture, short name, price and how many. */
const OrderLine: FC<OrderLineProps> = ({ line: { slug, quantity }, size = 'md', price }) => {
  const textsOf = useProductTexts();

  return (
    <li className="flex items-center gap-4 text-start">
      <img
        src={`/assets/cart/image-${slug}.jpg`}
        alt=""
        width="64"
        height="64"
        className={cn('rounded-panel shrink-0', size === 'md' ? 'size-16' : 'size-12.5')}
      />
      <p className="type-body-strong flex min-w-0 grow justify-between gap-2">
        <span>
          <bdi className="block text-black">{textsOf(slug).short}</bdi>
          <bdi className="block text-sm leading-6.25 text-black/50">{formatPrice(price ?? findProduct(slug)?.price ?? 0)}</bdi>
        </span>
        <bdi className="text-black/50">x{quantity}</bdi>
      </p>
    </li>
  );
};

export default OrderLine;
