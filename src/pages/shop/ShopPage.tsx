import { useState } from 'react';
import { useSearchParams } from 'react-router';

import { Dialog } from '@components/ui';

import { Conditional } from '@components/utils';

import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { Trait } from '@app-types';

import { PRODUCTS } from '@constants';
import {
  countFacets,
  FilterPanel,
  type Filters,
  find,
  nearest,
  readFilters,
  type Sort,
  SORTS,
  useShelved,
  writeFilters,
} from '@views/shop';
import { COLOUR_NAMES, Given, ProductTile, storeButton } from '@views/store';

import { SlidersHorizontal, X } from 'lucide-react';

const COLOURS_SOLD = COLOUR_NAMES.filter((colour) => PRODUCTS.some(({ colours }) => colours.includes(colour)));
const TRAITS_SOLD = [...new Set(PRODUCTS.flatMap(({ traits }) => traits))].filter(
  (trait) => PRODUCTS.filter(({ traits }) => traits.includes(trait)).length > 1,
);

/** Everything the shop sells, narrowed by the choices in the address. */
function ShopPage() {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const [params, setParams] = useSearchParams();
  const shelved = useShelved();
  const [isPanelOpen, setIsPanelOpen] = useState(false);

  const filters = readFilters(params, COLOURS_SOLD, TRAITS_SOLD);
  const found = find(shelved, filters);
  const counts = countFacets(shelved, filters);
  const guess = found.length
    ? null
    : nearest(
        filters.query,
        PRODUCTS.map(({ slug }) => ({ slug, name: textsOf(slug).name })),
      );

  const change = (next: Partial<Filters>) => setParams(writeFilters({ ...filters, ...next }), { preventScrollReset: true });
  const handleClear = () => setParams(new URLSearchParams(), { preventScrollReset: true });

  const chips = [
    ...(filters.query ? [{ key: 'q', name: `“${filters.query}”`, change: { query: '' } }] : []),
    ...filters.categories.map((one) => ({
      key: one,
      name: t(`categories.${one}`),
      change: { categories: filters.categories.filter((other) => other !== one) },
    })),
    ...filters.colours.map((one) => ({
      key: one,
      name: t(`colours.${one}`),
      change: { colours: filters.colours.filter((other) => other !== one) },
    })),
    ...filters.traits.map((one: Trait) => ({
      key: one,
      name: t(`traits.${one}`),
      change: { traits: filters.traits.filter((other) => other !== one) },
    })),
    ...(filters.prices.length ? [{ key: 'price', name: t('filters.price'), change: { prices: [] } }] : []),
    ...(filters.isInStock ? [{ key: 'stock', name: t('filters.inStock'), change: { isInStock: false } }] : []),
    ...(filters.isReduced ? [{ key: 'reduced', name: t('filters.reduced'), change: { isReduced: false } }] : []),
  ];

  const panel = <FilterPanel filters={filters} counts={counts} colours={COLOURS_SOLD} traits={TRAITS_SOLD} onChange={change} />;

  return (
    <>
      <header className="bg-night text-white">
        <div className="store-column desktop:py-18 py-10">
          <h1 className="type-h2 rise-in">{t('shop.title')}</h1>
          <p className="type-body rise-in mt-3 max-w-xl text-white/70">{t('shop.text')}</p>
        </div>
      </header>

      <div className="store-column desktop:grid-cols-[13.5rem_1fr] desktop:gap-14 desktop:py-16 grid gap-8 py-10">
        <aside aria-label={t('filters.title')} className="max-desktop:hidden">
          {panel}
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-black/12 pb-5">
            <h2 className="type-body-strong">
              <span role="status">{t('shop.count', { count: found.length })}</span>
            </h2>
            <div className="flex items-center gap-5">
              <button
                type="button"
                onClick={() => setIsPanelOpen(true)}
                className="type-label focus-ring hover:text-brand desktop:hidden flex cursor-pointer items-center gap-2"
              >
                <SlidersHorizontal aria-hidden className="size-4" />
                {t('filters.title')}
                <Conditional.If condition={chips.length > 0}>
                  <bdi>({chips.length})</bdi>
                </Conditional.If>
              </button>
              <label className="type-label flex items-center gap-2">
                <span className="text-quiet max-tablet:sr-only">{t('sort.title')}</span>
                <select
                  value={filters.sort}
                  onChange={(event) => change({ sort: event.target.value as Sort })}
                  className="focus-ring cursor-pointer bg-transparent py-1"
                >
                  {SORTS.map((sort) => (
                    <option key={sort} value={sort}>
                      {t(`sort.${sort}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <Conditional.If condition={chips.length > 0}>
            <ul className="mt-5 flex flex-wrap items-center gap-2">
              {chips.map((chip) => (
                <li key={chip.key}>
                  <button
                    type="button"
                    onClick={() => change(chip.change)}
                    className="type-label focus-ring bg-mist hover:bg-night count-in flex cursor-pointer items-center gap-2 px-3 py-2 transition-colors hover:text-white"
                  >
                    <bdi>{chip.name}</bdi>
                    <X aria-hidden className="size-3.5" />
                    <span className="sr-only">{t('filters.remove')}</span>
                  </button>
                </li>
              ))}
              <li>
                <button
                  type="button"
                  onClick={handleClear}
                  className="type-label focus-ring text-quiet hover:text-brand cursor-pointer px-2 py-2 underline underline-offset-4"
                >
                  {t('filters.clear')}
                </button>
              </li>
            </ul>
          </Conditional.If>

          <Conditional>
            <Conditional.If condition={found.length > 0}>
              <ul className="tablet:grid-cols-3 tablet:gap-x-6 phone:grid-cols-2 mt-8 grid grid-cols-1 gap-x-4 gap-y-12">
                {found.map(({ product }, index) => (
                  <li key={product.slug}>
                    <ProductTile
                      product={product}
                      colour={filters.colours.find((one) => product.colours.includes(one))}
                      isFirst={index < 3}
                    />
                  </li>
                ))}
              </ul>
            </Conditional.If>
            <Conditional.Else>
              <div className="flex flex-col items-center gap-6 py-24 text-center">
                <p className="type-h5">{t('shop.none')}</p>
                <Given value={guess}>
                  {({ name }) => (
                    <p className="type-body">
                      {t('shop.guess')}{' '}
                      <button
                        type="button"
                        onClick={() => change({ query: name })}
                        className="type-body-strong text-rust focus-ring cursor-pointer underline underline-offset-4"
                      >
                        <bdi>{name}</bdi>
                      </button>
                    </p>
                  )}
                </Given>
                <button type="button" onClick={handleClear} className={storeButton()}>
                  {t('shop.all')}
                </button>
              </div>
            </Conditional.Else>
          </Conditional>
        </div>
      </div>

      <Dialog open={isPanelOpen} onOpenChange={setIsPanelOpen}>
        <Dialog.Content title={t('filters.title')} aria-describedby={undefined}>
          <div className="overflow-y-auto px-1 py-2">{panel}</div>
          <button type="button" onClick={() => setIsPanelOpen(false)} className={storeButton({ className: 'w-full shrink-0' })}>
            {t('filters.show', { count: found.length })}
          </button>
        </Dialog.Content>
      </Dialog>
    </>
  );
}

export default ShopPage;
