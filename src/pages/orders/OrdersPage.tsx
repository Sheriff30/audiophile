import { Spinner } from '@components/ui';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useMyOrdersQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useDate } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';
import { OrderLine } from '@views/checkout';
import { formatPrice, storeButton } from '@views/store';

/** What the signed-in buyer has ordered, newest first. */
function OrdersPage() {
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');
  const { signOut } = useAuth();
  const { toDate } = useDate();
  const { data: orders, isPending, isError } = useMyOrdersQuery();

  const handleSignOut = () => signOut();

  return (
    <div className="store-column py-16">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-h3">{t('orders.title')}</h1>
        <button
          type="button"
          onClick={handleSignOut}
          className="type-body text-fg-muted focus-ring hover:text-brand cursor-pointer transition-colors"
        >
          {t('orders.signOut')}
        </button>
      </div>

      <Conditional.If condition={isPending}>
        <Spinner size="lg" className="mx-auto my-24" />
      </Conditional.If>
      <Conditional.If condition={isError}>
        <p role="alert" className="type-body text-danger my-24 text-center">
          {t('orders.failed')}
        </p>
      </Conditional.If>
      <Conditional.If condition={orders?.length === 0}>
        <div className="my-24 flex flex-col items-center gap-8 text-center">
          <p className="type-body text-fg-muted">{t('orders.none')}</p>
          <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} className={storeButton()}>
            {t('cart.keepLooking')}
          </KitLink>
        </div>
      </Conditional.If>

      <ul className="desktop:grid-cols-2 mt-8 grid gap-6">
        {orders?.map((order) => (
          <li key={order.id} className="rounded-panel flex flex-col gap-6 bg-white p-8">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="type-h6">
                <KitLink
                  href={`${FULL_ROUTES_PATH.STORE.ORDERS}/${order.number}`}
                  className="focus-ring hover:text-brand transition-colors"
                >
                  {t('orders.number', { number: order.number })}
                </KitLink>
              </h2>
              <time dateTime={order.createdAt} className="type-body text-fg-muted">
                {toDate(order.createdAt)}
              </time>
            </div>
            <p className="type-label text-brand -mt-3">{tShop(`order.states.${order.state}`)}</p>
            <ul className="flex grow flex-col gap-4">
              {order.items.map((item) => (
                <OrderLine key={`${item.slug}-${item.colour}`} line={item} price={item.price} size="sm" />
              ))}
            </ul>
            <p className="flex items-center justify-between border-t border-black/8 pt-6">
              <span className="type-body text-fg-muted uppercase">{t('summary.grandTotal')}</span>
              <bdi className="type-h6 text-brand tracking-normal">{formatPrice(order.total)}</bdi>
            </p>
            <KitLink
              href={`${FULL_ROUTES_PATH.STORE.ORDERS}/${order.number}`}
              className={storeButton({ tone: 'outline', className: 'w-full' })}
              aria-label={tShop('order.follow', { number: order.number })}
            >
              {tShop('order.open')}
            </KitLink>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default OrdersPage;
