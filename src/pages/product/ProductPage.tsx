import { lazy, Suspense, useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router';

import { Conditional } from '@components/utils';

import { useCart, useLists } from '@contexts';
import { useLiveShelf, useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { Colour, ProductForReadDto } from '@app-types';

import { findProduct } from '@constants';
import { cn } from '@utils';
import { GoesWith, ProductStage, Questions, Rail, Reviews, SpecTable, StockLine } from '@views/product';
import {
  AboutSection,
  CategoryNav,
  closeUpOf,
  ColourPicker,
  CompareButton,
  Picture,
  pictureOf,
  Price,
  ProductLink,
  QuantityPicker,
  Reveal,
  SaveButton,
  Stars,
  storeButton,
} from '@views/store';
import { GoBack } from '@views/store/GoBack';

import { NotFound } from '@routes/RoutePlaceholders';

// The player and its pieces come down when they are near.
const Listen = lazy(() => import('@views/listen/Listen').then(({ Listen: view }) => ({ default: view })));

function ProductDetail({ product }: { product: ProductForReadDto }) {
  const { slug, isNew, quantities, others, colours, curve, isFeatured } = product;
  const { t } = useAppTranslation('store');
  const textsOf = useProductTexts();
  const { t: tShop } = useAppTranslation('shop');
  const { add } = useCart();
  const { look, recent } = useLists();
  const { nowOf } = useShelf();
  const [params, setParams] = useSearchParams();
  const texts = textsOf(slug);

  const [quantity, setQuantity] = useState(1);
  const { price, was, stars, reviews, stockOf } = nowOf(slug);
  const colour = colours.find((name) => name === params.get('colour')) ?? colours[0];
  const seen = recent.filter((other) => other !== slug).slice(0, 4);

  useLiveShelf();
  useEffect(() => look(slug), []); // eslint-disable-line react-hooks/exhaustive-deps -- once for each visit

  const handleColour = (next: Colour) =>
    setParams(next === colours[0] ? {} : { colour: next }, { replace: true, preventScrollReset: true });
  const handleAdd = () => {
    add(slug, quantity, colour);
    setQuantity(1);
  };

  const picture = (name: string) => (size: string) => `/assets/product-${slug}/${size}/image-${name}.jpg`;

  return (
    <>
      <div className="store-column">
        <GoBack />

        <section className="tablet:grid-cols-product-tablet tablet:gap-17.25 desktop:grid-cols-product desktop:gap-31.25 desktop:mt-14 mt-6 grid items-center gap-8">
          <Conditional>
            <Conditional.If condition={isFeatured}>
              <Reveal className="bg-mist rounded-panel tablet:h-120 desktop:h-140 desktop:w-135 tablet:aspect-auto aspect-square overflow-hidden">
                <Picture isFirst source={picture('product')} alt={texts.name} className="settle size-full object-cover" />
              </Reveal>
            </Conditional.If>
            <Conditional.Else>
              <ProductStage product={product} colour={colour} />
            </Conditional.Else>
          </Conditional>
          <Reveal step={1} className="flex flex-col items-start">
            <Conditional.If condition={isNew}>
              <p className="type-overline text-brand type-overline-sm tablet:mb-4.25 desktop:mb-4 mb-6">{t('newProduct')}</p>
            </Conditional.If>
            <h1 className="type-title whitespace-pre-line">{texts.title}</h1>
            <p className="type-body text-fg-muted tablet:mt-8 mt-6">{texts.description}</p>
            <Price price={price} was={was} className="type-h6 tablet:mt-8 mt-6" />
            <Conditional.If condition={colours.length > 1}>
              <div className="mt-7">
                <ColourPicker colours={colours} value={colour} isGone={(one) => stockOf(one) === 0} onChange={handleColour} />
              </div>
            </Conditional.If>
            <div className={cn('flex gap-4', isFeatured ? 'desktop:mt-11.75 mt-7.75' : 'mt-7.75')}>
              <QuantityPicker value={quantity} name={texts.name} onChange={setQuantity} />
              <button type="button" disabled={stockOf(colour) === 0} onClick={handleAdd} className={storeButton()}>
                {t('cart.add')}
              </button>
            </div>
            <StockLine slug={slug} colour={colour} />
            <div className="mt-4 flex items-center gap-2">
              <SaveButton slug={slug} className="-ms-2.5 bg-transparent" />
              <CompareButton slug={slug} className="bg-transparent aria-pressed:bg-black" />
              <Conditional.If condition={reviews > 0}>
                <a href="#reviews" className="focus-ring hover:text-brand ms-2 transition-colors">
                  <Stars value={stars} count={reviews} />
                  <span className="sr-only"> {tShop('reviews.title')}</span>
                </a>
              </Conditional.If>
            </div>
          </Reveal>
        </section>

        <div className="tablet:mt-30 desktop:mt-40 desktop:grid-cols-features desktop:justify-between tablet:gap-30 mt-22 grid gap-22">
          <Reveal>
            <h2 className="type-h3">{t('product.features')}</h2>
            <div className="type-body text-fg-muted tablet:mt-8 mt-6 flex flex-col gap-6.25">
              {texts.features.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </Reveal>
          <Reveal step={1} className="tablet:max-desktop:grid tablet:max-desktop:grid-cols-box tablet:max-desktop:gap-2.5">
            <h2 className="type-h3">{t('product.inTheBox')}</h2>
            <ul className="desktop:mt-8 tablet:mt-0 mt-6 flex flex-col gap-2">
              {texts.includes.map((item, index) => (
                <li key={item} className="flex">
                  <bdi className="type-body-strong text-brand w-9.75 shrink-0 rtl:text-end">{quantities[index]}x</bdi>
                  <span className="type-body text-fg-muted">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

        <Conditional>
          <Conditional.If condition={isFeatured}>
            <div className="tablet:mt-30 desktop:mt-40 tablet:grid-cols-[277fr_395fr] tablet:gap-x-4.5 desktop:grid-cols-[445fr_635fr] desktop:gap-x-7.5 desktop:gap-y-8 mt-22 grid gap-5">
              {(['gallery-1', 'gallery-2', 'gallery-3'] as const).map((name, index) => (
                <Reveal
                  key={name}
                  step={index}
                  className={
                    index < 2
                      ? 'bg-mist rounded-panel desktop:h-70 h-43.5 overflow-hidden'
                      : 'bg-mist rounded-panel desktop:h-148 tablet:col-start-2 tablet:row-span-2 tablet:row-start-1 h-92 overflow-hidden'
                  }
                >
                  <Picture
                    source={picture(name)}
                    alt={t('product.picture', { name: texts.name, number: index + 1 })}
                    className="settle size-full object-cover"
                  />
                </Reveal>
              ))}
            </div>
          </Conditional.If>
          <Conditional.Else>
            <OwnGallery product={product} />
          </Conditional.Else>
        </Conditional>

        <div className="desktop:mt-40 desktop:gap-40 mt-30 flex flex-col gap-30">
          <Conditional.If condition={!!curve}>
            <section aria-labelledby="listen-title">
              <h2 id="listen-title" className="type-h3">
                {tShop('listen.title')}
              </h2>
              <p className="type-body text-fg-muted mt-4 mb-8 max-w-xl">{tShop('listen.text')}</p>
              <Suspense fallback={<div className="bg-night rounded-panel h-140" />}>
                <Listen first={slug} isFixed />
              </Suspense>
            </section>
          </Conditional.If>
          <GoesWith product={product} colour={colour} />
          <SpecTable product={product} />
          <Reviews slug={slug} />
          <Questions slug={slug} />
        </div>

        <section aria-labelledby="others-title" className="desktop:mt-40 mt-30">
          <h2 id="others-title" className="type-h3 text-center">
            {t('product.others')}
          </h2>
          <ul className="desktop:mt-16 tablet:mt-14 tablet:grid-cols-3 tablet:gap-2.75 desktop:gap-7.5 mt-10 grid gap-14">
            {others.map((other, index) => (
              <li key={other}>
                <Reveal step={index} className="group flex flex-col items-center">
                  <div className="bg-mist rounded-panel tablet:h-79.5 h-30 w-full overflow-hidden">
                    <Picture
                      source={(size) => (findProduct(other)?.isFeatured ? `/assets/shared/${size}/image-${other}.jpg` : pictureOf(other))}
                      alt=""
                      className="glide size-full object-cover transition-transform group-hover:scale-106 motion-reduce:transform-none"
                    />
                  </div>
                  <h3 className="type-h5 tablet:mt-10 mt-8">
                    <bdi>{textsOf(other).card}</bdi>
                  </h3>
                  <ProductLink slug={other} className="mt-8" />
                </Reveal>
              </li>
            ))}
          </ul>
        </section>

        <Conditional.If condition={seen.length > 1}>
          <Rail id="seen-title" title={tShop('recent')} slugs={seen} className="desktop:mt-40 mt-30" />
        </Conditional.If>
      </div>

      <CategoryNav className="desktop:mt-40 mt-30" />
      <AboutSection className="desktop:my-40 my-30" />
    </>
  );
}

/** A closer look, beside the other colours it comes in. */
function OwnGallery({ product: { slug, colours } }: { product: ProductForReadDto }) {
  const { t } = useAppTranslation('shop');
  const { name } = useProductTexts()(slug);
  const rest = colours.slice(1, 3);

  return (
    <div
      className={cn(
        'desktop:mt-40 tablet:gap-4.5 desktop:gap-7.5 mt-22 grid gap-5',
        rest.length > 1 ? 'tablet:grid-cols-[277fr_395fr] desktop:grid-cols-[445fr_635fr]' : 'tablet:grid-cols-2',
      )}
    >
      <div className="desktop:gap-8 grid gap-5">
        {rest.map((colour, index) => (
          <Reveal
            key={colour}
            step={index}
            className={cn('bg-mist rounded-panel overflow-hidden', rest.length > 1 ? 'desktop:h-70 h-43.5' : 'desktop:h-148 h-92')}
          >
            <img
              src={pictureOf(slug, colour)}
              alt={`${name}, ${t(`colours.${colour}`)}`}
              width="800"
              height="830"
              loading="lazy"
              className="settle size-full object-cover"
            />
          </Reveal>
        ))}
      </div>
      <Reveal step={2} className="bg-mist rounded-panel desktop:h-148 h-92 overflow-hidden">
        <img
          src={closeUpOf(slug)}
          alt={t('stage.closeOf', { name })}
          width="800"
          height="600"
          loading="lazy"
          className="settle size-full object-cover"
        />
      </Reveal>
    </div>
  );
}

function ProductPage() {
  const { slug } = useParams();
  const product = findProduct(slug);
  if (!product) return <NotFound />;
  return <ProductDetail key={product.slug} product={product} />;
}

export default ProductPage;
