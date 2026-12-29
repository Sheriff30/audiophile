import { CurvePlot } from '@components/plot';
import { Conditional } from '@components/utils';

import { KitLink, useCart, useLists } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductForReadDto, Spec } from '@app-types';

import { findProduct } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { pictureOf, Price, Stars, storeButton } from '@views/store';

import { Check, Minus, X } from 'lucide-react';

const LINE_COLOURS = [1, 2, 3, 4].map((line) => `var(--line-${line})`);

/** Up to four products side by side: what they cost, what they are, and how they play. */
function ComparePage() {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { add } = useCart();
  const { compared, toggleCompared, clearCompared } = useLists();

  const products = compared.map((slug) => findProduct(slug)).filter((product): product is ProductForReadDto => !!product);
  const specs = [...new Set(products.flatMap((product) => Object.keys(product.specs) as Spec[]))];
  const traits = [...new Set(products.flatMap((product) => product.traits))];
  const lines = products.flatMap(({ slug, curve }, index) =>
    curve ? [{ id: slug, name: textsOf(slug).name, curve, color: LINE_COLOURS[index] }] : [],
  );

  return (
    <div className="store-column tablet:py-20 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="type-h3">{t('compare.title')}</h1>
        <Conditional.If condition={products.length > 0}>
          <button
            type="button"
            onClick={clearCompared}
            className="type-body text-quiet focus-ring hover:text-brand cursor-pointer transition-colors"
          >
            {t('compare.clear')}
          </button>
        </Conditional.If>
      </div>

      <Conditional>
        <Conditional.If condition={!products.length}>
          <div className="flex flex-col items-center gap-8 py-24 text-center">
            <p className="type-body text-quiet max-w-md">{t('compare.empty')}</p>
            <KitLink href={FULL_ROUTES_PATH.STORE.SHOP} className={storeButton()}>
              {t('shop.all')}
            </KitLink>
          </div>
        </Conditional.If>
        <Conditional.Else>
          <>
            <div tabIndex={0} role="region" aria-label={t('compare.title')} className="focus-ring relative mt-10 overflow-x-auto">
              <table className="w-full min-w-160 table-fixed border-collapse text-start">
                <thead>
                  <tr>
                    <th scope="col" className="w-34 align-bottom">
                      <span className="sr-only">{t('compare.about')}</span>
                    </th>
                    {products.map(({ slug }) => (
                      <th key={slug} scope="col" className="relative px-3 pb-6 text-start align-top font-normal">
                        <button
                          type="button"
                          aria-label={t('compare.remove', { name: textsOf(slug).name })}
                          onClick={() => toggleCompared(slug)}
                          className="focus-ring hover:text-brand absolute end-5 top-2 flex size-8 cursor-pointer items-center justify-center rounded-full bg-white"
                        >
                          <X aria-hidden className="size-4" />
                        </button>
                        <img
                          src={pictureOf(slug)}
                          alt=""
                          width="800"
                          height="830"
                          className="rounded-panel bg-mist aspect-square w-full object-cover"
                        />
                        <KitLink
                          href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}`}
                          className="type-h6 focus-ring hover:text-brand mt-4 block transition-colors"
                        >
                          <bdi>{textsOf(slug).card}</bdi>
                        </KitLink>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="type-body [&_td]:px-3 [&_td]:py-4 [&_td]:align-top [&_th]:py-4 [&_th]:pe-3 [&_th]:text-start [&_th]:align-top [&_tr]:border-t [&_tr]:border-black/10">
                  <tr>
                    <th scope="row" className="type-label">
                      {t('filters.price')}
                    </th>
                    {products.map(({ slug }) => (
                      <td key={slug}>
                        <Price price={nowOf(slug).price} was={nowOf(slug).was} className="type-body-strong" />
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <th scope="row" className="type-label">
                      {t('reviews.title')}
                    </th>
                    {products.map(({ slug }) => (
                      <td key={slug}>
                        <Stars value={nowOf(slug).stars} count={nowOf(slug).reviews} />
                      </td>
                    ))}
                  </tr>
                  {traits.map((trait) => (
                    <tr key={trait}>
                      <th scope="row" className="type-label">
                        {t(`traits.${trait}`)}
                      </th>
                      {products.map((product) => (
                        <td key={product.slug}>
                          <Mark isYes={product.traits.includes(trait)} yes={t('yes')} no={t('no')} />
                        </td>
                      ))}
                    </tr>
                  ))}
                  {specs.map((spec) => (
                    <tr key={spec}>
                      <th scope="row" className="type-label">
                        {t(`specs.${spec}`)}
                      </th>
                      {products.map((product) => (
                        <td key={product.slug}>
                          <bdi>{product.specs[spec] ?? '—'}</bdi>
                        </td>
                      ))}
                    </tr>
                  ))}
                  <tr className="print:hidden">
                    <th scope="row">
                      <span className="sr-only">{t('add')}</span>
                    </th>
                    {products.map(({ slug }) => (
                      <td key={slug}>
                        <button
                          type="button"
                          disabled={nowOf(slug).isGone}
                          onClick={() => add(slug, 1)}
                          className={storeButton({ className: 'w-full min-w-0 px-3' })}
                        >
                          {t('add')}
                          <span className="sr-only"> {textsOf(slug).name}</span>
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>

            <Conditional.If condition={lines.length > 0}>
              <section aria-labelledby="lines-title" className="mt-20">
                <h2 id="lines-title" className="type-h5">
                  {t('compare.sound')}
                </h2>
                <p className="type-body text-quiet mt-3 max-w-xl">{t('compare.soundText')}</p>
                <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-2">
                  {lines.map(({ id, name, color }) => (
                    <li key={id} className="type-label flex items-center gap-2.5">
                      <span aria-hidden className="h-1 w-6 rounded-full" style={{ backgroundColor: color }} />
                      <bdi>{name}</bdi>
                    </li>
                  ))}
                </ul>
                <CurvePlot lines={lines} label={t('compare.sound')} className="mt-6 max-w-4xl" />
              </section>
            </Conditional.If>
          </>
        </Conditional.Else>
      </Conditional>
    </div>
  );
}

function Mark({ isYes, yes, no }: { isYes: boolean; yes: string; no: string }) {
  const Icon = isYes ? Check : Minus;
  return (
    <>
      <Icon aria-hidden className={isYes ? 'text-brand size-5' : 'text-quiet size-5'} />
      <span className="sr-only">{isYes ? yes : no}</span>
    </>
  );
}

export default ComparePage;
