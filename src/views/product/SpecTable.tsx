import type { FC } from 'react';

import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductForReadDto, Spec } from '@app-types';

/** The numbers, for whoever reads them. */
export const SpecTable: FC<{ product: ProductForReadDto }> = ({ product: { slug, specs, traits } }) => {
  const { t } = useAppTranslation('shop');
  const { material } = useProductTexts()(slug) as { material?: string };

  const rows = [
    ...(material ? [{ key: 'material', value: material }] : []),
    ...(Object.entries(specs) as [Spec, string][]).map(([key, value]) => ({ key, value: key === 'drive' ? t('belt') : value })),
    ...(traits.length ? [{ key: 'traits', value: traits.map((trait) => t(`traits.${trait}`)).join(t('and')) }] : []),
  ];

  return (
    <section aria-labelledby="specs-title">
      <h2 id="specs-title" className="type-h3">
        {t('specs.title')}
      </h2>
      <dl className="desktop:grid-cols-2 desktop:gap-x-15 mt-8 grid">
        {rows.map(({ key, value }) => (
          <div key={key} className="flex items-baseline justify-between gap-6 border-t border-black/10 py-4">
            <dt className="type-body text-quiet">{t(`specs.${key}`)}</dt>
            <dd className="type-body-strong text-end">
              <bdi>{value}</bdi>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
};
