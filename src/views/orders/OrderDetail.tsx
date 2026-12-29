import { type FC, type FormEvent, useState } from 'react';

import { Conditional } from '@components/utils';

import { useCart } from '@contexts';
import { useAskReturnMutation, useCancelOrderMutation } from '@hooks/mutations';
import { useAppTranslation, useDate, useProductTexts } from '@hooks/shared';
import { toRefusal } from '@api/handlers/orders';

import type { CartLine, OrderForReadDto, OrderState, ReturnReason } from '@app-types';

import { cn } from '@utils';
import { OrderLine } from '@views/checkout';
import { Field, formatPrice, Given, storeButton } from '@views/store';

import { Check, Printer } from 'lucide-react';

const PATH: OrderState[] = ['placed', 'packed', 'shipped', 'delivered'];
const REASONS: ReturnReason[] = ['sound', 'fit', 'faulty', 'wrong', 'other'];

type OrderDetailProps = {
  order: OrderForReadDto;
  /** For a guest, who has shown the e-mail it was placed with. */
  email: string | null;
  /** The order as it is after a change made here. */
  onChange?: (order: OrderForReadDto) => void;
};

/** One order: how far it has come, what is in it, and what can still be done about it. Prints as its invoice. */
export const OrderDetail: FC<OrderDetailProps> = ({ order, email, onChange }) => {
  const { t } = useAppTranslation('shop');
  const { t: tStore } = useAppTranslation('store');
  const { toDate } = useDate();
  const { addAll } = useCart();
  const { mutateAsync: cancel, isPending, error } = useCancelOrderMutation();
  const [isSure, setIsSure] = useState(false);
  const [returning, setReturning] = useState<CartLine | null>(null);

  const isCancelled = order.state === 'cancelled';
  const sums = [
    { key: 'total', name: tStore('summary.total'), value: order.subtotal },
    { key: 'discount', name: `${t('sums.discount')} ${order.coupon ?? ''}`, value: -order.discount },
    { key: 'points', name: t('sums.points'), value: -order.pointsWorth },
    { key: 'shipping', name: tStore('summary.shipping'), value: order.shipping },
    { key: 'wrap', name: t('sums.wrap'), value: order.wrap },
    { key: 'vat', name: tStore('summary.vat'), value: order.vat },
  ].filter(({ key, value }) => value || key === 'shipping');

  const handleCancel = async () => {
    if (!isSure) {
      setIsSure(true);
      return;
    }
    try {
      onChange?.(await cancel({ id: order.id, email }));
    } catch {
      // The page says so, from the mutation's own state.
    }
    setIsSure(false);
  };
  const handleAgain = () => addAll(order.items.map(({ slug, colour, quantity }) => ({ slug, colour, quantity })));
  const handlePrint = () => window.print();
  const handleReturned = (next: OrderForReadDto) => {
    onChange?.(next);
    setReturning(null);
  };

  return (
    <article aria-labelledby="order-title">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 id="order-title" className="type-h3">
            {tStore('orders.number', { number: order.number })}
          </h1>
          <time dateTime={order.createdAt} className="type-body text-quiet">
            {toDate(order.createdAt)}
          </time>
        </div>
        <button
          type="button"
          onClick={handlePrint}
          className="type-label focus-ring hover:text-brand flex cursor-pointer items-center gap-2 transition-colors print:hidden"
        >
          <Printer aria-hidden className="size-4" />
          {t('order.print')}
        </button>
      </header>

      <Conditional>
        <Conditional.If condition={isCancelled}>
          <p className="type-body bg-mist rounded-panel mt-10 p-6">{t('order.cancelled')}</p>
        </Conditional.If>
        <Conditional.Else>
          <Journey order={order} />
        </Conditional.Else>
      </Conditional>

      <div className="desktop:grid-cols-[1fr_22rem] desktop:gap-15 mt-12 grid items-start gap-10">
        <section aria-label={t('order.items')} className="rounded-panel tablet:p-8 bg-white p-6 ring-1 ring-black/8">
          <ul className="grid gap-6">
            {order.items.map((item) => {
              const sent = order.returns.find(({ slug, colour }) => slug === item.slug && colour === item.colour);
              return (
                <li key={`${item.slug}-${item.colour}`}>
                  <ul>
                    <OrderLine line={item} price={item.price} />
                  </ul>
                  <Given value={sent}>
                    {({ state }) => <p className="type-label text-rust ms-20 mt-1">{t(`returns.state.${state}`)}</p>}
                  </Given>
                  <Conditional.If condition={order.state === 'delivered' && !sent}>
                    <button
                      type="button"
                      onClick={() => setReturning(item)}
                      className="type-label text-quiet focus-ring hover:text-brand ms-20 mt-1 cursor-pointer underline underline-offset-4 print:hidden"
                    >
                      {t('returns.ask')}
                    </button>
                  </Conditional.If>
                </li>
              );
            })}
          </ul>
          <Given value={returning}>
            {(line) => <ReturnForm order={order} email={email} line={line} onDone={handleReturned} onCancel={() => setReturning(null)} />}
          </Given>
          <dl className="mt-8 grid gap-2 border-t border-black/10 pt-6">
            {sums.map(({ key, name, value }) => (
              <div key={key} className="flex justify-between">
                <dt className="type-body text-quiet">{name}</dt>
                <dd className="type-body-strong">
                  <bdi>{value < 0 ? `- ${formatPrice(-value)}` : formatPrice(value)}</bdi>
                </dd>
              </div>
            ))}
            <div className="mt-3 flex items-center justify-between">
              <dt className="type-body-strong">{tStore('summary.grandTotal')}</dt>
              <dd className="type-h6 text-rust tracking-normal">
                <bdi>{formatPrice(order.total)}</bdi>
              </dd>
            </div>
          </dl>
        </section>

        <aside className="grid gap-8">
          <section aria-labelledby="to-title">
            <h2 id="to-title" className="type-subtitle">
              {t(order.method === 'collect' ? 'order.collectAt' : 'order.sentTo')}
            </h2>
            <address className="type-body text-quiet mt-2 not-italic">
              <bdi className="block text-black">{order.name}</bdi>
              <bdi className="block">{order.address}</bdi>
              <bdi className="block">
                {order.zip} {order.city}, {order.country}
              </bdi>
              <bdi className="block" dir="ltr">
                {order.phone}
              </bdi>
            </address>
          </section>
          <section aria-labelledby="paid-title">
            <h2 id="paid-title" className="type-subtitle">
              {tStore('checkout.method')}
            </h2>
            <p className="type-body text-quiet mt-2">{tStore(order.payment === 'cash' ? 'checkout.cash' : 'checkout.eMoney')}</p>
          </section>
          <Given value={order.note}>
            {(note) => (
              <section aria-labelledby="note-title">
                <h2 id="note-title" className="type-subtitle">
                  {t('wrap.note')}
                </h2>
                <p className="type-body text-quiet mt-2">
                  <bdi>{note}</bdi>
                </p>
              </section>
            )}
          </Given>
          <div className="grid gap-3 print:hidden">
            <button type="button" onClick={handleAgain} className={storeButton()}>
              {t('order.again')}
            </button>
            <Conditional.If condition={order.state === 'placed'}>
              <button type="button" disabled={isPending} onClick={handleCancel} className={storeButton({ tone: 'outline' })}>
                {t(isSure ? 'order.sure' : 'order.cancel')}
              </button>
            </Conditional.If>
            <Conditional.If condition={!!error}>
              <p role="alert" className="type-body text-danger">
                {toRefusal(error) ? t('refused.state') : t('notSent')}
              </p>
            </Conditional.If>
          </div>
        </aside>
      </div>
    </article>
  );
};

/** The four stops on the way, with when each was reached. */
const Journey: FC<{ order: OrderForReadDto }> = ({ order }) => {
  const { t } = useAppTranslation('shop');
  const { toDate } = useDate();
  const here = PATH.indexOf(order.state);

  return (
    <ol aria-label={t('order.journey')} className="tablet:grid-cols-4 mt-10 grid">
      {PATH.map((state, index) => {
        const at = order.steps.find((step) => step.state === state)?.at;
        const isPast = index <= here;
        return (
          <li
            key={state}
            aria-current={index === here ? 'step' : undefined}
            className="tablet:block tablet:pb-0 relative flex gap-4 pb-8 last:pb-0"
          >
            <Conditional.If condition={index < PATH.length - 1}>
              <span
                aria-hidden
                className={cn(
                  'tablet:start-8 tablet:end-0 tablet:top-4 tablet:h-0.5 tablet:w-auto tablet:bottom-auto absolute start-4 top-8 bottom-0 w-0.5',
                  index < here ? 'bg-brand' : 'bg-black/12',
                )}
              />
            </Conditional.If>
            <span
              aria-hidden
              className={cn(
                'relative flex size-8.5 shrink-0 items-center justify-center rounded-full',
                isPast ? 'bg-brand text-white' : 'bg-canvas border-2 border-black/15 text-transparent',
              )}
            >
              <Check className="size-4" strokeWidth={3} />
            </span>
            <span className="tablet:mt-4 tablet:pe-4 block">
              <span className={cn('type-body-strong block', !isPast && 'text-quiet')}>
                {t(state === 'shipped' && order.method === 'collect' ? 'order.states.ready' : `order.states.${state}`)}
              </span>
              <span className="text-quiet block text-sm">{at ? toDate(at) : t(`order.next.${state}`)}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
};

type ReturnFormProps = {
  order: OrderForReadDto;
  email: string | null;
  line: CartLine;
  onDone: (order: OrderForReadDto) => void;
  onCancel: () => void;
};

const ReturnForm: FC<ReturnFormProps> = ({ order, email, line, onDone, onCancel }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { mutateAsync: askReturn, isPending, isError } = useAskReturnMutation();
  const [reason, setReason] = useState<ReturnReason>('sound');
  const [quantity, setQuantity] = useState(line.quantity);
  const [note, setNote] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      onDone(await askReturn({ orderId: order.id, email, slug: line.slug, colour: line.colour, quantity, reason, note }));
    } catch {
      // The form says so, from the mutation's own state.
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-mist rounded-panel count-in tablet:grid-cols-2 mt-6 grid gap-4 p-5">
      <h3 className="type-body-strong tablet:col-span-2">
        {t('returns.title')} <bdi>{textsOf(line.slug).name}</bdi>
      </h3>
      <Field as="select" label={t('returns.reason')} value={reason} onChange={(event) => setReason(event.target.value as ReturnReason)}>
        {REASONS.map((name) => (
          <option key={name} value={name}>
            {t(`returns.reasons.${name}`)}
          </option>
        ))}
      </Field>
      <Field as="select" label={t('returns.quantity')} value={quantity} onChange={(event) => setQuantity(Number(event.target.value))}>
        {Array.from({ length: line.quantity }, (_, index) => (
          <option key={index} value={index + 1}>
            {index + 1}
          </option>
        ))}
      </Field>
      <Field
        as="textarea"
        label={t('returns.note')}
        value={note}
        maxLength={500}
        onChange={(event) => setNote(event.target.value)}
        className="tablet:col-span-2"
      />
      <div className="tablet:col-span-2 flex flex-wrap items-center gap-3">
        <button type="submit" disabled={isPending} className={storeButton()}>
          {t('returns.send')}
        </button>
        <button type="button" onClick={onCancel} className="type-button focus-ring hover:text-brand cursor-pointer px-3 py-3">
          {t('cancel')}
        </button>
        <Conditional.If condition={isError}>
          <p role="alert" className="type-body text-danger">
            {t('notSent')}
          </p>
        </Conditional.If>
      </div>
    </form>
  );
};
