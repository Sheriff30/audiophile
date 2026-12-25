import type { ComponentProps, FC } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';

import { ChevronRight } from 'lucide-react';

import Reveal from './Reveal';

/** Each picture's size and height on its card, as drawn for the narrow cards and the wide ones. */
const CATEGORIES = [
  { category: 'headphones', picture: 'w-37.25 top-0 desktop:w-57.5' },
  { category: 'speakers', picture: 'w-36.75 -top-0.75 desktop:w-53.25 desktop:top-1.75' },
  { category: 'earphones', picture: 'w-46 -top-1 desktop:w-57 desktop:top-4' },
] as const;

type CategoryNavProps = ComponentProps<'nav'> & { onPick?: () => void };

/** The three ways into the shop. On hover the product lifts off its card. */
const CategoryNav: FC<CategoryNavProps> = ({ onPick, className, ...props }) => {
  const { t } = useAppTranslation('store');

  return (
    <nav aria-label={t('nav.categories')} className={cn('store-column', className)} {...props}>
      <ul className="tablet:grid-cols-3 tablet:gap-2.5 desktop:gap-7.5 grid gap-4">
        {CATEGORIES.map(({ category, picture }, index) => (
          <li key={category}>
            <Reveal step={index}>
              <KitLink
                href={`${FULL_ROUTES_PATH.STORE.CATEGORY}/${category}`}
                onClick={onPick}
                className="group rounded-panel focus-ring desktop:h-71 desktop:pb-7.5 relative flex h-54.25 flex-col items-center justify-end pb-5.5"
              >
                <span aria-hidden="true" className="bg-mist rounded-panel desktop:top-20 absolute inset-x-0 top-13 bottom-0" />
                <img
                  src={`/assets/shared/desktop/image-category-thumbnail-${category}.png`}
                  alt=""
                  width="438"
                  height="422"
                  className={cn(
                    'absolute left-1/2 h-auto max-w-none -translate-x-1/2 transition-transform glide group-hover:-translate-y-3 group-hover:scale-105 motion-reduce:group-hover:translate-y-0 motion-reduce:group-hover:scale-100',
                    picture,
                  )}
                />
                <span className="type-card relative">{t(`nav.${category}`)}</span>
                <span className="type-button text-fg-muted group-hover:text-brand relative mt-4 flex items-center gap-3 transition-colors">
                  {t('shop')}
                  <ChevronRight
                    aria-hidden="true"
                    strokeWidth={4}
                    className="text-brand glide-quick -mx-0.5 size-3.5 transition-transform group-hover:translate-x-1 rtl:-scale-x-100 rtl:group-hover:-translate-x-1"
                  />
                </span>
              </KitLink>
            </Reveal>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default CategoryNav;
