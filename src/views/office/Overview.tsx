import { type FC, lazy, Suspense, useState } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation, useNow, useProductTexts } from '@hooks/shared';

import type { OfficeData } from '@app-types';

import { cn } from '@utils';
import { formatPrice, thumbOf } from '@views/store';

import { type Figure, growth, type Period, PERIODS, toFigures, toWaiting, type Waiting } from './figures';
import { Nothing, Panel } from './parts';

import { ArrowDownRight, ArrowUpRight, ChevronRight } from 'lucide-react';

const RevenueChart = lazy(() => import('./RevenueChart'));

/** How the shop is doing, and what is waiting for someone. */
export const Overview: FC<{ data: OfficeData; onOpen: (tab: keyof Waiting) => void }> = ({ data, onOpen }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const now = useNow().getTime();
  const [period, setPeriod] = useState<Period>(30);

  const figures = toFigures(data.orders, period, now);
  const waiting = toWaiting(data, now);
  const most = figures.categories[0]?.revenue ?? 1;

  const cards: { key: string; figure: Figure; format: (value: number) => string }[] = [
    { key: 'revenue', figure: figures.revenue, format: formatPrice },
    { key: 'orders', figure: figures.orders, format: String },
    { key: 'average', figure: figures.average, format: formatPrice },
    { key: 'units', figure: figures.units, format: String },
  ];
  const todo = (Object.keys(waiting) as (keyof Waiting)[]).filter((key) => waiting[key] > 0);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="type-h6">{t('overview.title')}</h2>
        <div role="group" aria-label={t('overview.period')} className="rounded-panel flex border border-black/15 bg-white p-1">
          {PERIODS.map((days) => (
            <button
              key={days}
              type="button"
              aria-pressed={period === days}
              onClick={() => setPeriod(days)}
              className={cn(
                'type-label focus-ring cursor-pointer rounded-md px-3 py-2 transition-colors',
                period === days ? 'bg-night text-white' : 'hover:text-brand',
              )}
            >
              {t('overview.days', { count: days })}
            </button>
          ))}
        </div>
      </div>

      <dl className="desktop:grid-cols-4 grid grid-cols-2 gap-4">
        {cards.map(({ key, figure, format }) => (
          <div key={key} className="rounded-panel tablet:p-6 bg-white p-4 ring-1 ring-black/8">
            <dt className="type-label text-quiet">{t(`overview.${key}`)}</dt>
            <dd className="mt-2">
              <bdi className="tablet:text-3xl block text-xl font-bold">{format(figure.now)}</bdi>
              <Growth figure={figure} />
            </dd>
          </div>
        ))}
      </dl>

      <div className="desktop:grid-cols-[1fr_20rem] grid items-start gap-6">
        <Panel aria-labelledby="revenue-title">
          <h3 id="revenue-title" className="type-body-strong mb-4">
            {t('overview.byDay')}
          </h3>
          <Suspense fallback={<div className="h-70" />}>
            <RevenueChart days={figures.days} />
          </Suspense>
        </Panel>

        <Panel aria-labelledby="todo-title">
          <h3 id="todo-title" className="type-body-strong">
            {t('waiting.title')}
          </h3>
          <Conditional.If condition={!todo.length}>
            <Nothing>{t('waiting.none')}</Nothing>
          </Conditional.If>
          <ul className="mt-3">
            {todo.map((key) => (
              <li key={key} className="border-t border-black/8 first:border-t-0">
                <button
                  type="button"
                  onClick={() => onOpen(key)}
                  className="focus-ring hover:text-brand flex w-full cursor-pointer items-center gap-3 py-3 text-start transition-colors"
                >
                  <bdi className="bg-brand flex h-7 min-w-7 items-center justify-center rounded-full px-2 text-xs font-bold text-black">
                    {waiting[key]}
                  </bdi>
                  <span className="type-body grow leading-5">{t(`waiting.${key}`, { count: waiting[key] })}</span>
                  <ChevronRight aria-hidden className="size-4 shrink-0 rtl:-scale-x-100" />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="desktop:grid-cols-2 grid items-start gap-6">
        <Panel aria-labelledby="best-title">
          <h3 id="best-title" className="type-body-strong">
            {t('overview.best')}
          </h3>
          <ol className="mt-4 grid gap-4">
            {figures.best.slice(0, 6).map(({ slug, units, revenue }) => (
              <li key={slug} className="flex items-center gap-4">
                <img src={thumbOf(slug)} alt="" width="44" height="44" className="rounded-panel bg-mist size-11 object-cover" />
                <span className="min-w-0 grow">
                  <bdi className="type-body-strong block truncate leading-5">{textsOf(slug).name}</bdi>
                  <span className="text-quiet text-sm">{t('overview.sold', { count: units })}</span>
                </span>
                <bdi className="type-body-strong whitespace-nowrap">{formatPrice(revenue)}</bdi>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel aria-labelledby="categories-title">
          <h3 id="categories-title" className="type-body-strong">
            {t('overview.categories')}
          </h3>
          <ul className="mt-4 grid gap-4">
            {figures.categories.map(({ category, revenue }) => (
              <li key={category}>
                <p className="flex justify-between text-sm font-bold">
                  <span>{tShop(`categories.${category}`)}</span>
                  <bdi>{formatPrice(revenue)}</bdi>
                </p>
                <span aria-hidden className="mt-1.5 block h-2 overflow-hidden rounded-full bg-black/6">
                  <span className="bg-brand block h-full rounded-full" style={{ width: `${(revenue / most) * 100}%` }} />
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
};

const Growth: FC<{ figure: Figure }> = ({ figure }) => {
  const { t } = useAppTranslation('office');
  const share = growth(figure);
  if (share === null) return <span className="text-quiet text-sm">{t('overview.noBefore')}</span>;
  const isUp = share >= 0;
  const Icon = isUp ? ArrowUpRight : ArrowDownRight;

  return (
    <span className={cn('mt-1 flex items-center gap-1 text-sm font-bold', isUp ? 'text-leaf' : 'text-danger')}>
      <Icon aria-hidden className="size-4" />
      <bdi>{Math.abs(Math.round(share * 100))}%</bdi>
      <span className="sr-only">{t(isUp ? 'overview.up' : 'overview.down')}</span>
    </span>
  );
};
