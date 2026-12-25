import { useState } from 'react';
import { useParams } from 'react-router';

import { Conditional } from '@components/utils';

import { useCart } from '@contexts';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductForReadDto } from '@app-types';

import { findProduct } from '@constants';
import { AboutSection, CategoryNav, formatPrice, Picture, ProductLink, QuantityPicker, Reveal, storeButton } from '@views/store';
import { GoBack } from '@views/store/GoBack';

import { NotFound } from '@routes/RoutePlaceholders';

function ProductDetail({ product }: { product: ProductForReadDto }) {
  const { slug, isNew, price, quantities, others } = product;
  const { t } = useAppTranslation('store');
  const textsOf = useProductTexts();
  const { add } = useCart();
  const texts = textsOf(slug);

  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    add(slug, quantity);
    setQuantity(1);
  };

  const picture = (name: string) => (size: string) => `/assets/product-${slug}/${size}/image-${name}.jpg`;

  return (
    <>
      <div className="store-column">
        <GoBack />

        <section className="tablet:grid-cols-product-tablet tablet:gap-17.25 desktop:grid-cols-product desktop:gap-31.25 desktop:mt-14 mt-6 grid items-center gap-8">
          <Reveal className="bg-mist rounded-panel tablet:h-120 desktop:h-140 desktop:w-135 tablet:aspect-auto aspect-square overflow-hidden">
            <Picture isFirst source={picture('product')} alt={texts.name} className="settle size-full object-cover" />
          </Reveal>
          <Reveal step={1} className="flex flex-col items-start">
            <Conditional.If condition={isNew}>
              <p className="type-overline text-brand type-overline-sm tablet:mb-4.25 desktop:mb-4 mb-6">{t('newProduct')}</p>
            </Conditional.If>
            <h1 className="type-title whitespace-pre-line">{texts.title}</h1>
            <p className="type-body text-fg-muted tablet:mt-8 mt-6">{texts.description}</p>
            <bdi className="type-h6 tablet:mt-8 mt-6">{formatPrice(price)}</bdi>
            <div className="desktop:mt-11.75 mt-7.75 flex gap-4">
              <QuantityPicker value={quantity} name={texts.name} onChange={setQuantity} />
              <button type="button" onClick={handleAdd} className={storeButton()}>
                {t('cart.add')}
              </button>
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
                  <bdi className="type-body-strong text-brand w-9.75 shrink-0">{quantities[index]}x</bdi>
                  <span className="type-body text-fg-muted">{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>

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
                      source={(size) => `/assets/shared/${size}/image-${other}.jpg`}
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
      </div>

      <CategoryNav className="desktop:mt-40 mt-30" />
      <AboutSection className="desktop:my-40 my-30" />
    </>
  );
}

function ProductPage() {
  const { slug } = useParams();
  const product = findProduct(slug);
  if (!product) return <NotFound />;
  return <ProductDetail key={product.slug} product={product} />;
}

export default ProductPage;
