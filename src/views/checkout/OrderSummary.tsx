import type { FC, ReactNode } from 'react';

import { Spinner } from '@components/ui';

import { Conditional } from '@components/utils';

import type { CartTotals, PriceOf } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import type { CartLine } from '@app-types';

import { cn } from '@utils';
import { formatPrice, storeButton } from '@views/store';

import OrderLine from './OrderLine';

type OrderSummaryProps = {
  lines: CartLine[];
  totals: CartTotals;
  priceOf: PriceOf;
  isSending: boolean;
  isCash: boolean;
  /** The coupon and the points, between the goods and the sums. */
  children?: ReactNode;
};

const OrderSummary: FC<OrderSummaryProps> = ({ lines, totals, priceOf, isSending, isCash, children }) => {
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');

  const rows = [
    { key: 'total', name: t('summary.total'), value: totals.subtotal },
    { key: 'discount', name: tShop('sums.discount'), value: -totals.discount },
    { key: 'points', name: tShop('sums.points'), value: -totals.pointsWorth },
    { key: 'shipping', name: t('summary.shipping'), value: totals.shipping },
    { key: 'wrap', name: tShop('sums.wrap'), value: totals.wrap },
    { key: 'vat', name: t('summary.vat'), value: totals.vat },
    { key: 'grandTotal', name: t('summary.grandTotal'), value: totals.total },
  ].filter(({ key, value }) => value || !['discount', 'points', 'wrap'].includes(key));

  return (
    <section aria-labelledby="summary-title" className="desktop:w-87.5 desktop:shrink-0 relative">
      <div className="rounded-panel tablet:px-8.25 bg-white px-6 py-8">
        <h2 id="summary-title" className="type-h6">
          {t('summary.title')}
        </h2>
        <ul className="my-8 flex flex-col gap-6">
          {lines.map((line) => (
            <OrderLine key={`${line.slug}-${line.colour}`} line={line} price={priceOf(line.slug)} />
          ))}
        </ul>
        {children}
        <dl className="flex flex-col gap-2">
          {rows.map(({ key, name, value }) => (
            <div key={key} className={cn('flex items-center justify-between', key === 'grandTotal' && 'mt-4')}>
              <dt className="type-body text-fg-muted uppercase">{name}</dt>
              <dd className={cn('type-h6 tracking-normal', key === 'grandTotal' && 'text-brand')}>
                <bdi>{value < 0 ? `- ${formatPrice(-value)}` : formatPrice(value)}</bdi>
              </dd>
            </div>
          ))}
        </dl>
        <button type="submit" disabled={isSending} aria-busy={isSending} className={storeButton({ className: 'mt-8 w-full gap-3' })}>
          <Conditional.If condition={isSending}>
            <Spinner size="sm" />
          </Conditional.If>
          {t(isCash ? 'checkout.order' : 'checkout.pay')}
        </button>
      </div>
      <p className="type-label text-fg-muted absolute inset-x-0 top-full mt-4 text-center leading-5 font-medium">{t('checkout.demo')}</p>
    </section>
  );
};

export default OrderSummary;
