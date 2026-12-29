import { type FC, type KeyboardEvent, useId, useState } from 'react';
import { useNavigate } from 'react-router';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { Conditional } from '@components/utils';

import { useLists } from '@contexts';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductSlug } from '@app-types';

import { cn } from '@utils';
import { PRODUCTS } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { Given, Price, thumbOf } from '@views/store';

import { nearest, score, writeFilters } from './search';
import { useShelved } from './useShelved';

import { Search } from 'lucide-react';

const MOST = 6;
const NO_FILTERS = { categories: [], colours: [], traits: [], prices: [], isInStock: false, isReduced: false, sort: 'popular' } as const;

type SearchDialogProps = { open: boolean; onOpenChange: (open: boolean) => void };

/** Finds as it is typed, forgives a slip, and starts with what was looked at last. */
export const SearchDialog: FC<SearchDialogProps> = ({ open, onOpenChange }) => {
  const { t } = useAppTranslation('shop');

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="veil bg-overlay fixed inset-0 z-50" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="drop rounded-panel tablet:top-24 fixed inset-x-4 top-4 z-50 mx-auto flex max-h-[calc(100dvh-2rem)] max-w-160 flex-col bg-white shadow-2xl outline-none"
        >
          <DialogPrimitive.Title className="sr-only">{t('search.title')}</DialogPrimitive.Title>
          <SearchBox onDone={() => onOpenChange(false)} />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

const SearchBox: FC<{ onDone: () => void }> = ({ onDone }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const navigate = useNavigate();
  const shelved = useShelved();
  const { recent } = useLists();
  const listId = useId();

  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const isTyped = query.trim().length > 0;
  const matches = shelved
    .map((item) => ({ item, points: score(query, item) }))
    .filter(({ points }) => points > 0)
    .toSorted((a, b) => b.points - a.points || b.item.product.rank - a.item.product.rank)
    .map(({ item }) => item);
  const first = recent.length ? shelved.filter(({ product }) => recent.includes(product.slug)) : matches;
  const shown = (isTyped ? matches : first).slice(0, MOST);
  const guess =
    isTyped && !shown.length
      ? nearest(
          query,
          PRODUCTS.map(({ slug }) => ({ slug, name: textsOf(slug).name })),
        )
      : null;

  const go = (slug: ProductSlug) => {
    onDone();
    void navigate(`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}`);
  };
  const handleAll = () => {
    onDone();
    void navigate({
      pathname: FULL_ROUTES_PATH.STORE.SHOP,
      search: writeFilters({ ...NO_FILTERS, categories: [], colours: [], traits: [], prices: [], query }).toString(),
    });
  };
  const handleType = (value: string) => {
    setQuery(value);
    setActive(0);
  };
  const handleKey = (event: KeyboardEvent) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const count = shown.length || 1;
      setActive((active + (event.key === 'ArrowDown' ? 1 : count - 1)) % count);
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      const chosen = shown.at(active);
      if (chosen) go(chosen.product.slug);
      else handleAll();
    }
  };

  return (
    <>
      <div className="flex items-center gap-4 border-b border-black/10 px-5">
        <Search aria-hidden className="text-quiet size-5 shrink-0" />
        <input
          type="search"
          role="combobox"
          aria-label={t('search.title')}
          aria-expanded={shown.length > 0}
          aria-controls={listId}
          aria-activedescendant={shown.length ? `${listId}-${active}` : undefined}
          value={query}
          onChange={(event) => handleType(event.target.value)}
          onKeyDown={handleKey}
          placeholder={t('search.placeholder')}
          className="type-field caret-brand h-16 min-w-0 grow bg-transparent outline-none placeholder:text-black/40 [&::-webkit-search-cancel-button]:hidden"
        />
        <kbd className="text-quiet max-tablet:hidden text-xs font-bold">Esc</kbd>
      </div>

      <div className="overflow-y-auto p-2">
        <Conditional.If condition={shown.length > 0}>
          <p className="type-label text-quiet px-3 pt-2 pb-1">
            {t(isTyped ? 'search.found' : recent.length ? 'search.recent' : 'search.popular')}
          </p>
        </Conditional.If>
        <ul id={listId} role="listbox" aria-label={t('search.title')}>
          {shown.map(({ product, now }, index) => (
            <li
              key={product.slug}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={index === active}
              onClick={() => go(product.slug)}
              onKeyDown={undefined}
              onMouseMove={() => setActive(index)}
              className={cn('rounded-panel flex cursor-pointer items-center gap-4 p-3', index === active && 'bg-mist')}
            >
              <img src={thumbOf(product.slug)} alt="" width="48" height="48" className="rounded-panel bg-mist size-12 object-cover" />
              <span className="min-w-0 grow">
                <bdi className="type-body-strong block truncate">{textsOf(product.slug).name}</bdi>
                <span className="text-quiet block text-sm">{t(`categories.${product.category}`)}</span>
              </span>
              <Price price={now.price} was={now.was} className="type-body-strong shrink-0" />
            </li>
          ))}
        </ul>

        <Conditional.If condition={isTyped && !shown.length}>
          <p role="status" className="type-body px-3 py-8 text-center">
            {t('search.none', { query })}
          </p>
        </Conditional.If>
        <Given value={guess}>
          {({ name }) => (
            <p className="type-body pb-8 text-center">
              {t('shop.guess')}{' '}
              <button
                type="button"
                onClick={() => handleType(name)}
                className="type-body-strong text-rust focus-ring cursor-pointer underline underline-offset-4"
              >
                <bdi>{name}</bdi>
              </button>
            </p>
          )}
        </Given>
        <Conditional.If condition={matches.length > MOST || !isTyped}>
          <button
            type="button"
            onClick={handleAll}
            className="type-button text-rust focus-ring hover:bg-mist rounded-panel w-full cursor-pointer p-4 transition-colors"
          >
            {isTyped ? t('search.all', { count: matches.length }) : t('shop.all')}
          </button>
        </Conditional.If>
      </div>
    </>
  );
};
