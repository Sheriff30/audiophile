import { type FC, useState } from 'react';

import { KitLink, useCart } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { Colour, ProductForReadDto, ProductSlug } from '@app-types';

import { findProduct } from '@constants';
import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { formatPrice, pictureOf, storeButton } from '@views/store';

import { Check } from 'lucide-react';

/** The product with what belongs beside it, bought in one go. Each can be left out. */
export const GoesWith: FC<{ product: ProductForReadDto; colour: Colour }> = ({ product, colour }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { addAll } = useCart();
  const [left, setLeft] = useState<ProductSlug[]>([]);

  const things = [product.slug, ...product.goesWith.slice(0, 2)].flatMap((slug) => {
    const one = findProduct(slug);
    if (!one || nowOf(slug).isGone) return [];
    const its = slug === product.slug ? colour : (one.colours.find((name) => nowOf(slug).stockOf(name) !== 0) ?? one.colours[0]);
    return [{ slug, colour: its, price: nowOf(slug).price }];
  });
  const chosen = things.filter(({ slug }) => !left.includes(slug));
  const total = chosen.reduce((sum, { price }) => sum + price, 0);

  if (things.length < 2) return null;

  const handleToggle = (slug: ProductSlug) => setLeft(left.includes(slug) ? left.filter((other) => other !== slug) : [...left, slug]);
  const handleAdd = () => addAll(chosen.map(({ slug, colour: its }) => ({ slug, colour: its, quantity: 1 })));

  return (
    <section aria-labelledby="with-title">
      <h2 id="with-title" className="type-h3">
        {t('with.title')}
      </h2>
      <div className="desktop:flex-row desktop:items-end desktop:gap-10 mt-8 flex flex-col gap-8">
        <ul className="tablet:gap-7.5 grid grow grid-cols-3 gap-3">
          {things.map(({ slug, colour: its, price }) => (
            <li key={slug}>
              <label className="group block cursor-pointer">
                <span className="bg-mist rounded-panel has-focus-visible:outline-brand relative block overflow-hidden has-focus-visible:outline-2">
                  <input
                    type="checkbox"
                    checked={!left.includes(slug)}
                    onChange={() => handleToggle(slug)}
                    aria-label={textsOf(slug).name}
                    className="peer absolute inset-0 opacity-0"
                  />
                  <img
                    src={pictureOf(slug, its)}
                    alt=""
                    width="800"
                    height="830"
                    loading="lazy"
                    className={cn('glide aspect-square w-full object-cover transition-opacity', left.includes(slug) && 'opacity-35')}
                  />
                  <span
                    aria-hidden
                    className="peer-checked:bg-brand absolute end-3 top-3 flex size-6 items-center justify-center bg-white text-transparent ring-1 ring-black/20 transition-colors ring-inset peer-checked:text-white peer-checked:ring-0"
                  >
                    <Check className="size-4" strokeWidth={3} />
                  </span>
                </span>
              </label>
              <KitLink
                href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}`}
                className="type-body-strong focus-ring hover:text-brand mt-3 block transition-colors"
              >
                <bdi>{textsOf(slug).card}</bdi>
              </KitLink>
              <bdi className="type-body-strong text-quiet">{formatPrice(price)}</bdi>
            </li>
          ))}
        </ul>
        <div className="desktop:w-70 shrink-0">
          <p className="type-body text-quiet">{t('with.text', { count: chosen.length })}</p>
          <bdi className="type-h4 mt-1 block">{formatPrice(total)}</bdi>
          <button type="button" disabled={!chosen.length} onClick={handleAdd} className={storeButton({ className: 'mt-5 w-full' })}>
            {t('with.add', { count: chosen.length })}
          </button>
        </div>
      </div>
    </section>
  );
};
