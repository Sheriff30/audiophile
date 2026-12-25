import { Suspense } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';

import { Spinner } from '@components/ui';

import { Toaster } from '@components/shared';

import { CartProvider } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

import { StoreFooter } from './StoreFooter';
import { StoreHeader } from './StoreHeader';

const lookOf = (pathname: string) => {
  if (pathname === FULL_ROUTES_PATH.HOME.INDEX) return 'over';
  return pathname.startsWith(FULL_ROUTES_PATH.STORE.CATEGORY) ? 'joined' : 'plain';
};

/** The shop's frame: header, page, footer. Each page fades in as it takes the last one's place. */
export default function StoreLayout() {
  const { pathname } = useLocation();
  const { t } = useAppTranslation('store');

  return (
    <CartProvider>
      <Toaster />
      <a
        href="#main"
        className="bg-night focus-ring sr-only z-50 px-4 py-3 text-white focus:not-sr-only focus:fixed focus:start-4 focus:top-4"
      >
        {t('nav.skip')}
      </a>
      <div className="flex min-h-dvh flex-col">
        <StoreHeader look={lookOf(pathname)} />
        <main id="main" tabIndex={-1} className="grow outline-none">
          <Suspense
            fallback={
              <div className="flex h-dvh items-center justify-center">
                <Spinner size="lg" />
              </div>
            }
          >
            <div key={pathname} className="page-in">
              <Outlet />
            </div>
          </Suspense>
        </main>
        <StoreFooter />
      </div>
      <ScrollRestoration />
    </CartProvider>
  );
}
