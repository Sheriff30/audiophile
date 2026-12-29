import { useParams } from 'react-router';

import { Conditional } from '@components/utils';

import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { Category } from '@app-types';

import { cn } from '@utils';
import { PRODUCTS } from '@constants';
import { AboutSection, CategoryNav, Picture, ProductLink, ProductTile, Reveal } from '@views/store';

import { NotFound } from '@routes/RoutePlaceholders';

function CategoryPage() {
  const { category } = useParams<{ category: Category }>();
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');
  const textsOf = useProductTexts();

  const all = PRODUCTS.filter((product) => product.category === category);
  // The design's own are shown at length, as it draws them; the rest of the category follows.
  const products = all.filter(({ isFeatured }) => isFeatured);
  const rest = all.filter(({ isFeatured }) => !isFeatured);
  if (!category || !all.length) return <NotFound />;

  return (
    <>
      <header className="bg-night tablet:h-61.5 desktop:h-59.75 flex h-25.5 items-center justify-center text-white">
        <h1 className="type-h2 rise-in">{tShop(`categories.${category}`)}</h1>
      </header>

      <div className="store-column tablet:mt-30 desktop:mt-40 desktop:gap-40 mt-16 flex flex-col gap-30">
        {products.map(({ slug, isNew }, index) => (
          <article key={slug} className="desktop:grid-cols-2 desktop:gap-7.5 tablet:gap-13 grid items-center gap-8">
            <Reveal className={cn('bg-mist rounded-panel desktop:h-140 h-88 overflow-hidden', index % 2 === 1 && 'desktop:order-2')}>
              <Picture
                isFirst={index === 0}
                source={(size) => `/assets/product-${slug}/${size}/image-category-page-preview.jpg`}
                alt={textsOf(slug).name}
                className="settle size-full object-cover"
              />
            </Reveal>
            <Reveal
              step={1}
              className={cn(
                'tablet:w-143 desktop:mx-0 desktop:w-111.25 desktop:items-start desktop:text-start mx-auto flex max-w-full flex-col items-center text-center',
                index % 2 === 0 && 'desktop:justify-self-end',
              )}
            >
              <Conditional.If condition={isNew}>
                <p className="type-overline text-brand tablet:mb-4 mb-6">{t('newProduct')}</p>
              </Conditional.If>
              <h2 className="type-h2 whitespace-pre-line">{textsOf(slug).title}</h2>
              <p className="type-body text-fg-muted tablet:mt-8 mt-6">{textsOf(slug).description}</p>
              <ProductLink slug={slug} className="desktop:mt-10 mt-6" />
            </Reveal>
          </article>
        ))}
      </div>

      <Conditional.If condition={rest.length > 0}>
        <section aria-labelledby="rest-title" className="store-column desktop:mt-40 tablet:mt-30 mt-16">
          <h2 id="rest-title" className={products.length ? 'type-h3' : 'sr-only'}>
            {tShop('shop.more', { category: tShop(`categories.${category}`) })}
          </h2>
          <ul className="tablet:grid-cols-3 desktop:grid-cols-4 phone:grid-cols-2 mt-10 grid gap-x-6 gap-y-12">
            {rest.map((product, index) => (
              <li key={product.slug}>
                <Reveal step={index % 4} className="h-full">
                  <ProductTile product={product} />
                </Reveal>
              </li>
            ))}
          </ul>
        </section>
      </Conditional.If>

      <CategoryNav className="desktop:mt-40 mt-30" />
      <AboutSection className="desktop:my-40 my-30" />
    </>
  );
}

export default CategoryPage;
