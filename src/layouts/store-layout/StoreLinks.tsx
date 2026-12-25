import type { FC } from 'react';
import { useLocation } from 'react-router';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

const LINKS = [
  { key: 'homeLink', href: FULL_ROUTES_PATH.HOME.INDEX },
  { key: 'headphones', href: `${FULL_ROUTES_PATH.STORE.CATEGORY}/headphones` },
  { key: 'speakers', href: `${FULL_ROUTES_PATH.STORE.CATEGORY}/speakers` },
  { key: 'earphones', href: `${FULL_ROUTES_PATH.STORE.CATEGORY}/earphones` },
] as const;

export const StoreLinks: FC<{ className?: string }> = ({ className }) => {
  const { t } = useAppTranslation('store');
  const { pathname } = useLocation();

  return (
    <ul className={className}>
      {LINKS.map(({ key, href }) => (
        <li key={key}>
          <KitLink
            href={href}
            aria-current={pathname === href ? 'page' : undefined}
            className="type-nav focus-ring hover:text-brand after:bg-brand after:glide-quick relative block whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:transition-transform hover:after:scale-x-100 rtl:after:origin-right"
          >
            {t(`nav.${key}`)}
          </KitLink>
        </li>
      ))}
    </ul>
  );
};
