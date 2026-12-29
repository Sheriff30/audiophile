import type { FC } from 'react';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';

const { STORE } = FULL_ROUTES_PATH;
const GROUPS = [
  {
    key: 'shop',
    links: [
      { key: 'all', href: STORE.SHOP },
      { key: 'turntables', href: `${STORE.CATEGORY}/turntables` },
      { key: 'electronics', href: `${STORE.CATEGORY}/electronics` },
      { key: 'accessories', href: `${STORE.CATEGORY}/accessories` },
      { key: 'reduced', href: `${STORE.SHOP}?reduced=1` },
    ],
  },
  {
    key: 'choose',
    links: [
      { key: 'finder', href: STORE.FINDER },
      { key: 'listen', href: STORE.LISTEN },
      { key: 'system', href: STORE.SYSTEM },
      { key: 'compare', href: STORE.COMPARE },
    ],
  },
  {
    key: 'help',
    links: [
      { key: 'track', href: STORE.TRACK },
      { key: 'saved', href: STORE.SAVED },
      { key: 'office', href: STORE.OFFICE },
    ],
  },
] as const;

/** Everywhere in the shop that the design's four links don't go. */
export const MoreLinks: FC<{ onPick?: () => void; className?: string }> = ({ onPick, className }) => {
  const { t } = useAppTranslation('shop');

  return (
    <nav aria-label={t('more.title')} className={cn('grid grid-cols-2 gap-8 tablet:grid-cols-3', className)}>
      {GROUPS.map(({ key, links }) => (
        <div key={key}>
          <h2 className="type-subtitle text-brand">{t(`more.${key}`)}</h2>
          <ul className="mt-2">
            {links.map((link) => (
              <li key={link.key}>
                <KitLink
                  href={link.href}
                  onClick={onPick}
                  className="type-body focus-ring hover:text-brand inline-block py-0.5 transition-colors"
                >
                  {t(`more.links.${link.key}`)}
                </KitLink>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
};
