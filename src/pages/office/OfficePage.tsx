import { type ReactNode, useState } from 'react';
import { useSearchParams } from 'react-router';

import { Spinner } from '@components/ui';

import { Conditional } from '@components/utils';

import { useAppTranslation, useNow } from '@hooks/shared';

import type { OfficeAction, OfficeData } from '@app-types';

import { cn } from '@utils';
import { Coupons, officeButton, Orders, Overview, QuestionsBox, ReturnsBox, ReviewsBox, Stock, toWaiting, useOffice } from '@views/office';
import { Given } from '@views/store';

const TABS = ['overview', 'orders', 'stock', 'returns', 'reviews', 'questions', 'coupons'] as const;
type Tab = (typeof TABS)[number];

/** Behind the counter. Staff see the real shop; a visitor gets a practice one that no one else can see. */
function OfficePage() {
  const { t } = useAppTranslation('office');
  const office = useOffice();
  const [failed, setFailed] = useState(false);

  if (!office || (!office.data && !office.isError)) return <Spinner size="lg" className="mx-auto my-40" />;

  const { isPractice, data, act, restart } = office;
  const handleAct = async (action: OfficeAction) => {
    const isTaken = await act(action);
    setFailed(!isTaken);
    return isTaken;
  };

  return (
    <div className="bg-mist min-h-[calc(100dvh-6rem)]">
      <div className="store-column py-10">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h1 className="type-h4">{t('title')}</h1>
          <Conditional.If condition={isPractice}>
            <button type="button" onClick={restart} className={officeButton()}>
              {t('restart')}
            </button>
          </Conditional.If>
        </div>
        <Conditional.If condition={isPractice}>
          <p className="type-body rounded-panel border-brand mt-5 border-s-4 bg-white px-5 py-4">{t('practice')}</p>
        </Conditional.If>
        <Conditional.If condition={failed || office.isError}>
          <p role="alert" className="type-body text-danger mt-5">
            {t('failed')}
          </p>
        </Conditional.If>
        <Given value={data}>{(all) => <Desk data={all} act={handleAct} />}</Given>
      </div>
    </div>
  );
}

function Desk({ data, act }: { data: OfficeData; act: (action: OfficeAction) => Promise<boolean> }) {
  const { t } = useAppTranslation('office');
  const now = useNow().getTime();
  const [params, setParams] = useSearchParams();
  const tab = TABS.find((name) => name === params.get('tab')) ?? 'overview';
  const waiting: Partial<Record<Tab, number>> = toWaiting(data, now);

  const handleTab = (next: Tab) => setParams(next === 'overview' ? {} : { tab: next }, { preventScrollReset: true });

  const views = {
    overview: <Overview data={data} onOpen={handleTab} />,
    orders: <Orders data={data} act={act} />,
    stock: <Stock data={data} act={act} />,
    returns: <ReturnsBox data={data} act={act} />,
    reviews: <ReviewsBox data={data} act={act} />,
    questions: <QuestionsBox data={data} act={act} />,
    coupons: <Coupons data={data} act={act} />,
  } satisfies Record<Tab, ReactNode>;

  return (
    <>
      <nav aria-label={t('title')} className="-mx-1 mt-6 overflow-x-auto px-1 pb-1">
        <ul className="flex gap-1 border-b border-black/12">
          {TABS.map((name) => (
            <li key={name}>
              <button
                type="button"
                aria-current={tab === name ? 'page' : undefined}
                onClick={() => handleTab(name)}
                className={cn(
                  'type-label focus-ring -mb-px flex cursor-pointer items-center gap-2 border-b-3 px-3.5 py-3 whitespace-nowrap transition-colors',
                  tab === name ? 'border-brand' : 'text-quiet hover:text-brand border-transparent',
                )}
              >
                {t(`tabs.${name}`)}
                <Conditional.If condition={!!waiting[name]}>
                  <bdi className="bg-brand flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-xs text-black">
                    {waiting[name]}
                  </bdi>
                </Conditional.If>
              </button>
            </li>
          ))}
        </ul>
      </nav>
      <div className="mt-6">{views[tab]}</div>
    </>
  );
}

export default OfficePage;
