import type { FC } from 'react';

import type { ProductSlug } from '@app-types';

import { findProduct } from '@constants';
import { Given, ProductTile, Reveal } from '@views/store';

/** A row of products under a heading; on a phone it is swept sideways. */
export const Rail: FC<{ id: string; title: string; slugs: ProductSlug[]; className?: string }> = ({ id, title, slugs, className }) => (
  <section aria-labelledby={id} className={className}>
    <h2 id={id} className="type-h3">
      {title}
    </h2>
    <Reveal>
      <ul className="desktop:grid-cols-4 tablet:gap-6 max-desktop:-mx-6 max-desktop:auto-cols-[min(16rem,70vw)] max-desktop:grid-flow-col max-desktop:overflow-x-auto max-desktop:px-6 max-desktop:pb-4 mt-8 grid snap-x [scrollbar-width:thin] gap-4">
        {slugs.map((slug) => {
          const product = findProduct(slug);
          return (
            <li key={slug} className="snap-center">
              <Given value={product}>{(one) => <ProductTile product={one} />}</Given>
            </li>
          );
        })}
      </ul>
    </Reveal>
  </section>
);
