import { type FC, useState } from 'react';

import { Dialog } from '@components/ui';

import { Conditional } from '@components/utils';

import { useAppTranslation, useDate, useProductTexts } from '@hooks/shared';

import type { OfficeAction, OfficeData, OrderForReadDto, OrderState } from '@app-types';

import { cn } from '@utils';
import { OrderLine } from '@views/checkout';
import { plain } from '@views/shop';
import { formatPrice, Given } from '@views/store';

import { toCsv } from './figures';
import { Nothing, officeButton, Panel, State, TABLE, type Tone } from './parts';

import { Download } from 'lucide-react';

const STATES = ['placed', 'packed', 'shipped', 'delivered', 'cancelled'] as const satisfies OrderState[];
const TONE: Record<OrderState, Tone> = { placed: 'wait', packed: 'going', shipped: 'going', delivered: 'good', cancelled: 'bad' };
const NEXT: Partial<Record<OrderState, OrderState>> = { placed: 'packed', packed: 'shipped', shipped: 'delivered' };
const PAGE = 25;

type OrdersProps = { data: OfficeData; act: (action: OfficeAction) => Promise<boolean> };

/** Every order, the ones to be sent first, moved along one at a time or many together. */
export const Orders: FC<OrdersProps> = ({ data, act }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');
  const { toDate } = useDate();
  const textsOf = useProductTexts();
  const [state, setState] = useState<OrderState | 'all'>('all');
  const [query, setQuery] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [most, setMost] = useState(PAGE);

  const found = data.orders.filter(
    (order) =>
      (state === 'all' || order.state === state) &&
      (!query.trim() || plain(`${order.number} ${order.name} ${order.email} ${order.city} ${order.country}`).includes(plain(query))),
  );
  const shown = found.slice(0, most);
  const chosen = found.filter(({ id }) => picked.includes(id));
  // Only orders at the same stop can go on together.
  const together = chosen.length && chosen.every((order) => order.state === chosen[0].state) ? NEXT[chosen[0].state] : undefined;
  const open = data.orders.find(({ id }) => id === openId);
  const countOf = (one: OrderState) => data.orders.filter((order) => order.state === one).length;

  const handleState = (next: OrderState | 'all') => {
    setState(next);
    setPicked([]);
    setMost(PAGE);
  };
  const handlePick = (id: string) => setPicked(picked.includes(id) ? picked.filter((other) => other !== id) : [...picked, id]);
  const handleAll = () => setPicked(picked.length === shown.length ? [] : shown.map(({ id }) => id));
  const handleTogether = async () => {
    if (!together) return;
    await Promise.all(chosen.map(({ id }) => act({ type: 'order', id, state: together })));
    setPicked([]);
  };
  const handleExport = () => {
    const rows = found.map((order) => [
      order.number,
      order.createdAt.slice(0, 10),
      order.state,
      order.name,
      order.email,
      order.city,
      order.country,
      order.items.map((item) => `${item.quantity} x ${textsOf(item.slug).name}`).join('; '),
      order.total,
    ]);
    const heads = ['number', 'date', 'state', 'name', 'email', 'city', 'country', 'items', 'total'].map((key) =>
      t(`orders.columns.${key}`),
    );
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([toCsv([heads, ...rows])], { type: 'text/csv' }));
    link.download = 'audiophile-orders.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <Panel aria-labelledby="orders-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 id="orders-title" className="type-h6">
          {t('tabs.orders')}
        </h2>
        <div className="flex flex-wrap gap-3">
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label={t('orders.search')}
            placeholder={t('orders.search')}
            className="rounded-panel focus:border-brand caret-brand h-9 w-56 border border-black/15 px-3 text-sm font-medium outline-none"
          />
          <button type="button" onClick={handleExport} className={officeButton()}>
            <Download aria-hidden className="size-4" />
            {t('orders.export')}
          </button>
        </div>
      </div>

      <div role="group" aria-label={t('orders.states')} className="mt-5 flex flex-wrap gap-2">
        {(['all', ...STATES] as const).map((one) => (
          <button
            key={one}
            type="button"
            aria-pressed={state === one}
            onClick={() => handleState(one)}
            className={cn(
              'type-label focus-ring cursor-pointer rounded-full px-3.5 py-2 transition-colors',
              state === one ? 'bg-night text-white' : 'bg-mist hover:text-brand',
            )}
          >
            {one === 'all' ? t('orders.all') : tShop(`order.states.${one}`)}{' '}
            <bdi className="opacity-60">{one === 'all' ? data.orders.length : countOf(one)}</bdi>
          </button>
        ))}
      </div>

      <Conditional.If condition={chosen.length > 0}>
        <div role="status" className="bg-mist rounded-panel mt-4 flex flex-wrap items-center gap-4 px-4 py-3">
          <span className="type-label">{t('orders.picked', { count: chosen.length })}</span>
          <button type="button" disabled={!together} onClick={handleTogether} className={officeButton({ tone: 'main' })}>
            {together ? t(`orders.move.${together}`) : t('orders.mixed')}
          </button>
        </div>
      </Conditional.If>

      <div className="relative mt-4 overflow-x-auto">
        <table className={cn(TABLE, 'min-w-180')}>
          <thead>
            <tr>
              <th scope="col" className="w-10">
                <input
                  type="checkbox"
                  aria-label={t('orders.pickAll')}
                  checked={shown.length > 0 && picked.length === shown.length}
                  onChange={handleAll}
                  className="accent-brand size-4"
                />
              </th>
              {['number', 'date', 'name', 'items', 'total', 'state'].map((key) => (
                <th key={key} scope="col">
                  {t(`orders.columns.${key}`)}
                </th>
              ))}
              <th scope="col">
                <span className="sr-only">{t('orders.next')}</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shown.map((order) => {
              const next = NEXT[order.state];
              return (
                <tr key={order.id} className={cn(picked.includes(order.id) && 'bg-brand/6')}>
                  <td>
                    <input
                      type="checkbox"
                      aria-label={t('orders.pick', { number: order.number })}
                      checked={picked.includes(order.id)}
                      onChange={() => handlePick(order.id)}
                      className="accent-brand size-4"
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      onClick={() => setOpenId(order.id)}
                      className="focus-ring hover:text-brand cursor-pointer font-bold underline underline-offset-4"
                    >
                      {order.number}
                    </button>
                  </td>
                  <td className="whitespace-nowrap">{toDate(order.createdAt)}</td>
                  <td>
                    <bdi className="block">{order.name}</bdi>
                    <bdi className="text-quiet block text-xs">
                      {order.city}, {order.country}
                    </bdi>
                  </td>
                  <td>{t('orders.items', { count: order.items.reduce((sum, { quantity }) => sum + quantity, 0) })}</td>
                  <td className="font-bold whitespace-nowrap">
                    <bdi>{formatPrice(order.total)}</bdi>
                  </td>
                  <td>
                    <State tone={TONE[order.state]}>{tShop(`order.states.${order.state}`)}</State>
                  </td>
                  <td className="text-end">
                    <Given value={next}>
                      {(state_) => (
                        <button
                          type="button"
                          onClick={() => act({ type: 'order', id: order.id, state: state_ })}
                          className={officeButton()}
                        >
                          {t(`orders.move.${state_}`)}
                          <span className="sr-only"> {order.number}</span>
                        </button>
                      )}
                    </Given>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <Conditional.If condition={!found.length}>
        <Nothing>{t('orders.none')}</Nothing>
      </Conditional.If>
      <Conditional.If condition={found.length > most}>
        <button type="button" onClick={() => setMost(most + PAGE)} className={officeButton({ className: 'mx-auto mt-5 flex' })}>
          {t('orders.more', { count: found.length - most })}
        </button>
      </Conditional.If>

      <Dialog open={!!open} onOpenChange={() => setOpenId(null)}>
        <Given value={open}>{(order) => <OrderCard order={order} act={act} />}</Given>
      </Dialog>
    </Panel>
  );
};

const OrderCard: FC<{ order: OrderForReadDto; act: OrdersProps['act'] }> = ({ order, act }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');
  const { t: tStore } = useAppTranslation('store');
  const { toDate } = useDate();
  const next = NEXT[order.state];

  return (
    <Dialog.Content title={tStore('orders.number', { number: order.number })} aria-describedby={undefined}>
      <div className="overflow-y-auto">
        <div className="flex items-center justify-between gap-3">
          <State tone={TONE[order.state]}>{tShop(`order.states.${order.state}`)}</State>
          <span className="text-quiet text-sm">{tShop(`delivery.${order.method}.title`)}</span>
        </div>
        <ul className="mt-5 grid gap-4">
          {order.items.map((item) => (
            <OrderLine key={`${item.slug}-${item.colour}`} line={item} price={item.price} size="sm" />
          ))}
        </ul>
        <address className="type-body bg-mist rounded-panel mt-5 p-4 leading-6 not-italic">
          <bdi className="block font-bold">{order.name}</bdi>
          <bdi className="block">
            {order.address}, {order.zip} {order.city}, {order.country}
          </bdi>
          <bdi className="block" dir="ltr">
            {order.phone}
          </bdi>
          <bdi className="block">{order.email}</bdi>
          <Given value={order.note}>
            {(note) => (
              <span className="mt-3 block border-t border-black/10 pt-3">
                {tShop('wrap.note')}: <bdi>{note}</bdi>
              </span>
            )}
          </Given>
        </address>
        <ol className="mt-5 grid gap-1.5 text-sm">
          {order.steps.map(({ state, at }) => (
            <li key={state} className="flex justify-between">
              <span className="font-bold">{tShop(`order.states.${state}`)}</span>
              <time dateTime={at} className="text-quiet">
                {toDate(at)}
              </time>
            </li>
          ))}
        </ol>
      </div>
      <Given value={next}>
        {(state) => (
          <div className="flex justify-between gap-3">
            <button
              type="button"
              onClick={() => act({ type: 'order', id: order.id, state: 'cancelled' })}
              className={officeButton({ tone: 'danger' })}
            >
              {t('orders.move.cancelled')}
            </button>
            <button type="button" onClick={() => act({ type: 'order', id: order.id, state })} className={officeButton({ tone: 'main' })}>
              {t(`orders.move.${state}`)}
            </button>
          </div>
        )}
      </Given>
    </Dialog.Content>
  );
};
