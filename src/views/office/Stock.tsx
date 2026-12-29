import { type FC, type KeyboardEvent, useState } from 'react';

import { useAppTranslation, useNow, useProductTexts } from '@hooks/shared';

import type { OfficeAction, OfficeData, ProductSlug } from '@app-types';

import { cn, toLatinDigits } from '@utils';
import { thumbOf } from '@views/store';

import { type StockRow, toStock } from './figures';
import { officeButton, Panel, State, TABLE } from './parts';

type StockProps = { data: OfficeData; act: (action: OfficeAction) => Promise<boolean> };

/** What is on the shelf, how fast it goes, and what to order before it runs out. */
export const Stock: FC<StockProps> = ({ data, act }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const now = useNow().getTime();
  const [isShort, setIsShort] = useState(false);
  // The order the page opened with: a row that jumped away as it was typed in would be hard to follow.
  const [order] = useState(() => toStock(data, now).map(({ slug, colour }) => `${slug}/${colour}`));

  const isLow = ({ stock, daysLeft }: StockRow) => stock === 0 || (daysLeft !== null && daysLeft < 14);
  const rows = toStock(data, now)
    .toSorted((a, b) => order.indexOf(`${a.slug}/${a.colour}`) - order.indexOf(`${b.slug}/${b.colour}`))
    .filter((row) => !isShort || isLow(row));

  const wait = ({ stock, daysLeft }: StockRow) => {
    if (!stock) return { tone: 'bad', text: tShop('stock.gone') } as const;
    if (daysLeft === null) return { tone: 'going', text: t('stock.still') } as const;
    return { tone: daysLeft < 14 ? 'wait' : 'good', text: t('stock.days', { count: Math.min(daysLeft, 365) }) } as const;
  };

  return (
    <Panel aria-labelledby="stock-title">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 id="stock-title" className="type-h6">
            {t('tabs.stock')}
          </h2>
          <p className="text-quiet mt-1 text-sm">{t('stock.text')}</p>
        </div>
        <label className="type-label flex cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={isShort} onChange={(event) => setIsShort(event.target.checked)} className="accent-brand size-4" />
          {t('stock.short')}
        </label>
      </div>
      <div className="relative mt-5 overflow-x-auto">
        <table className={cn(TABLE, 'min-w-180')}>
          <thead>
            <tr>
              {['product', 'price', 'stock', 'sold', 'lasts', 'order'].map((key) => (
                <th key={key} scope="col">
                  {t(`stock.columns.${key}`)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const { slug, colour, stock, sold, order: amount } = row;
              const name = `${textsOf(slug).card}, ${tShop(`colours.${colour}`)}`;
              return (
                <tr key={`${slug}/${colour}`}>
                  <td>
                    <span className="flex items-center gap-3">
                      <img
                        src={thumbOf(slug, colour)}
                        alt=""
                        width="40"
                        height="40"
                        loading="lazy"
                        className="rounded-panel bg-mist size-10 object-cover"
                      />
                      <span>
                        <bdi className="block font-bold">{textsOf(slug).card}</bdi>
                        <span className="text-quiet block text-xs">{tShop(`colours.${colour}`)}</span>
                      </span>
                    </span>
                  </td>
                  <td>
                    <PriceBox slug={slug} data={data} act={act} />
                  </td>
                  <td>
                    <NumberBox
                      label={t('stock.of', { name })}
                      value={stock}
                      onSave={(next) => act({ type: 'stock', slug, colour, stock: next })}
                    />
                  </td>
                  <td>{sold}</td>
                  <td>
                    <State tone={wait(row).tone}>{wait(row).text}</State>
                  </td>
                  <td>
                    <button
                      type="button"
                      disabled={!amount}
                      onClick={() => act({ type: 'stock', slug, colour, stock: stock + amount })}
                      className={officeButton()}
                    >
                      {amount ? t('stock.receive', { count: amount }) : t('stock.enough')}
                      <span className="sr-only"> {name}</span>
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Panel>
  );
};

/** One price for every colour. Lowering it keeps the old one beside it; raising it back puts that away. */
const PriceBox: FC<{ slug: ProductSlug } & StockProps> = ({ slug, data, act }) => {
  const { t } = useAppTranslation('office');
  const textsOf = useProductTexts();
  const { price, was } = data.shelf[slug];

  const handleSave = (next: number) => {
    const full = was ?? price;
    return act({ type: 'price', slug, price: next, was: next < full ? full : null });
  };

  return (
    <span className="flex items-center gap-2">
      <NumberBox label={t('stock.priceOf', { name: textsOf(slug).card })} value={price} least={1} most={99999} onSave={handleSave} />
      <s className="text-quiet text-xs">{was ?? ''}</s>
    </span>
  );
};

type NumberBoxProps = { label: string; value: number; least?: number; most?: number; onSave: (value: number) => void };

/** Saved when it is left, or with Enter; Escape puts back what was there. */
const NumberBox: FC<NumberBoxProps> = ({ label, value, least = 0, most = 9999, onSave }) => {
  const [text, setText] = useState<string | null>(null);

  const handleDone = () => {
    const next = Number.parseInt(toLatinDigits(text ?? ''), 10);
    if (Number.isFinite(next) && next !== value) onSave(Math.min(most, Math.max(least, next)));
    setText(null);
  };
  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') event.currentTarget.blur();
    if (event.key === 'Escape') setText(null);
  };

  return (
    <input
      inputMode="numeric"
      dir="ltr"
      aria-label={label}
      value={text ?? String(value)}
      onFocus={(event) => event.target.select()}
      onChange={(event) => setText(event.target.value)}
      onBlur={handleDone}
      onKeyDown={handleKey}
      className="rounded-panel focus:border-brand h-9 w-20 border border-black/12 px-2.5 font-bold outline-none hover:border-black/30"
    />
  );
};
