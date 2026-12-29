import type { FC } from 'react';

import { Conditional } from '@components/utils';

import { KitLink, useCart } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { Colour, ProductForReadDto } from '@app-types';

import { FULL_ROUTES_PATH } from '@routes';

import { COLOURS } from './colours';
import { pictureOf } from './pictures';
import { Price } from './Price';
import { CompareButton, SaveButton } from './ProductActions';
import { Stars } from './Stars';

type ProductTileProps = {
  product: ProductForReadDto;
  /** The colour to show it in: the one being looked for. */ colour?: Colour;
  isFirst?: boolean;
};

/** A product among others: its picture, what it costs, and the quick ways to keep, compare or buy it. */
export const ProductTile: FC<ProductTileProps> = ({ product, colour, isFirst = false }) => {
  const { slug, colours, isNew } = product;
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { add } = useCart();

  const { price, was, stars, reviews, stockOf, isGone } = nowOf(slug);
  const { name, card } = textsOf(slug);
  const shown = colours.find((one) => one === colour) ?? colours.find((one) => stockOf(one) !== 0) ?? colours[0];
  const tag = isGone ? 'stock.gone' : was ? 'reduced' : isNew ? 'isNew' : null;

  return (
    <article className="group relative flex h-full flex-col">
      <div className="bg-mist rounded-panel relative overflow-hidden">
        <KitLink
          href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}${shown === colours[0] ? '' : `?colour=${shown}`}`}
          className="focus-ring block"
          tabIndex={-1}
          aria-hidden
        >
          <img
            src={pictureOf(slug, shown)}
            alt=""
            width="800"
            height="830"
            loading={isFirst ? 'eager' : 'lazy'}
            className="glide aspect-[0.964] w-full object-cover transition-transform group-hover:scale-104 motion-reduce:transform-none"
          />
        </KitLink>
        <Conditional.If condition={!!tag}>
          <span className="type-label absolute start-4 top-4 bg-white px-2.5 py-1.5">{tag ? t(tag) : ''}</span>
        </Conditional.If>
        <div className="tablet:opacity-0 absolute end-3 top-3 flex flex-col gap-2 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 has-[[aria-pressed=true]]:opacity-100">
          <SaveButton slug={slug} />
          <CompareButton slug={slug} />
        </div>
      </div>

      <div className="mt-5 flex grow flex-col">
        <h3 className="type-h6">
          <KitLink
            href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}${shown === colours[0] ? '' : `?colour=${shown}`}`}
            className="focus-ring hover:text-brand transition-colors"
          >
            <bdi>{card}</bdi>
          </KitLink>
        </h3>
        <div className="mt-2 flex min-h-5 items-center justify-between gap-3">
          <Conditional.If condition={reviews > 0}>
            <Stars value={stars} count={reviews} />
          </Conditional.If>
          <Conditional.If condition={colours.length > 1}>
            <span
              className="flex gap-1.5"
              role="img"
              aria-label={t('comesIn', { colours: colours.map((one) => t(`colours.${one}`)).join(t('and')) })}
            >
              {colours.map((one) => (
                <span key={one} className="size-3 rounded-full ring-1 ring-black/15 ring-inset" style={{ backgroundColor: COLOURS[one] }} />
              ))}
            </span>
          </Conditional.If>
        </div>
        <div className="mt-auto flex items-center justify-between gap-3 pt-4">
          <Price price={price} was={was} className="type-body-strong" />
          <button
            type="button"
            disabled={isGone}
            onClick={() => add(slug, 1, shown)}
            className="type-button focus-ring text-rust hover:bg-brand border-brand cursor-pointer border px-4 py-2.5 whitespace-nowrap transition-colors hover:text-white disabled:pointer-events-none disabled:opacity-40"
          >
            {t('add')}
            <span className="sr-only"> {name}</span>
          </button>
        </div>
      </div>
    </article>
  );
};
