import { type FC, lazy, Suspense, useEffect, useRef, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { Conditional } from '@components/utils';

import { KitLink, useCart, useLists } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { AudiophileLogo, CartIcon } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { CategoryNav } from '@views/store';

import { AccountMenu } from './AccountMenu';
import { CartPanel } from './CartPanel';
import { MoreLinks } from './MoreLinks';
import { StoreLinks } from './StoreLinks';

import { Heart, Search } from 'lucide-react';

const SearchDialog = lazy(() => import('@views/shop/SearchDialog').then(({ SearchDialog: view }) => ({ default: view })));

const ICON =
  'focus-ring hover:text-brand relative -m-3 cursor-pointer p-3 transition hover:scale-110 active:scale-95 motion-reduce:transform-none';
const COUNT =
  'count-in bg-brand text-2xs absolute end-0.5 top-0 flex h-4.5 min-w-4.5 items-center justify-center rounded-full px-1 leading-none font-bold text-black';

type StoreHeaderProps = {
  /** Home: over the hero. Category: joined to the black band below, with the line between. */
  look: 'over' | 'joined' | 'plain';
};

const PANEL_TOP = { top: 'var(--panel-top)' };

export const StoreHeader: FC<StoreHeaderProps> = ({ look }) => {
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');
  const { count, isOpen, setOpen } = useCart();
  const { saved } = useLists();

  const headerRef = useRef<HTMLElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  // Once it has been opened it stays, so it can also be seen leaving.
  const [hasSearched, setHasSearched] = useState(false);

  const handleSearch = (next: boolean) => {
    if (next) setHasSearched(true);
    setIsSearching(next);
  };

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      const isTyping = event.target instanceof HTMLElement && event.target.matches('input, textarea, select, [contenteditable]');
      const isShortcut = (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) || (event.key === '/' && !isTyping);
      if (!isShortcut) return;
      event.preventDefault();
      setHasSearched(true);
      setIsSearching(true);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  /** The panels hang from the header, or from the top of the window once it has scrolled away. */
  const place = () => {
    const bottom = headerRef.current?.getBoundingClientRect().bottom ?? 0;
    document.documentElement.style.setProperty('--panel-top', `${Math.max(bottom, 0)}px`);
  };
  const handleCart = () => {
    place();
    setOpen(true);
  };
  const handleMenu = (next: boolean) => {
    if (next) place();
    setIsMenuOpen(next);
  };
  const handlePick = () => setIsMenuOpen(false);

  return (
    <header
      ref={(node) => {
        headerRef.current = node;
        place();
      }}
      className={cn('z-30 text-white', look === 'over' ? 'absolute inset-x-0 top-0' : 'bg-night relative')}
    >
      <div
        className={cn(
          'store-column desktop:h-24.25 desktop:pt-1.5 relative flex h-22.5 items-center gap-10.5',
          look !== 'plain' &&
            'after:absolute after:-inset-x-6 after:bottom-0 after:h-px after:bg-white/10 tablet:after:inset-x-0 desktop:after:bg-white/20',
        )}
      >
        <DialogPrimitive.Root open={isMenuOpen} onOpenChange={handleMenu}>
          <DialogPrimitive.Trigger
            aria-label={t('nav.menu')}
            className="focus-ring desktop:hidden hover:text-brand group -m-3.5 flex cursor-pointer flex-col gap-0.75 p-3.5 transition-colors"
          >
            <span className="h-0.75 w-4 bg-current" />
            <span className="h-0.75 w-4 origin-left bg-current transition-transform group-hover:scale-x-75 rtl:origin-right" />
            <span className="h-0.75 w-4 bg-current" />
          </DialogPrimitive.Trigger>
          <DialogPrimitive.Portal>
            <DialogPrimitive.Overlay style={PANEL_TOP} className="veil bg-overlay fixed inset-x-0 bottom-0 z-40" />
            <DialogPrimitive.Content
              aria-describedby={undefined}
              style={PANEL_TOP}
              className="drop rounded-b-panel tablet:pt-14 tablet:pb-16.75 fixed inset-x-0 z-50 max-h-[calc(100dvh-var(--panel-top))] overflow-y-auto bg-white pt-8 pb-9 outline-none"
            >
              <DialogPrimitive.Title className="sr-only">{t('nav.menu')}</DialogPrimitive.Title>
              <CategoryNav onPick={handlePick} />
              <MoreLinks onPick={handlePick} className="store-column mt-8 border-t border-black/10 pt-6" />
            </DialogPrimitive.Content>
          </DialogPrimitive.Portal>
        </DialogPrimitive.Root>

        <KitLink
          href={FULL_ROUTES_PATH.HOME.INDEX}
          aria-label={t('nav.home')}
          className="focus-ring max-tablet:absolute max-tablet:left-1/2 max-tablet:-translate-x-1/2"
        >
          <AudiophileLogo />
        </KitLink>

        <nav aria-label={t('nav.main')} className="max-desktop:hidden absolute left-1/2 -translate-x-1/2">
          <StoreLinks className="flex gap-8" />
        </nav>

        <div className="tablet:gap-6 ms-auto flex items-center gap-3">
          <button
            type="button"
            aria-label={tShop('search.title')}
            aria-keyshortcuts="Control+K Meta+K /"
            onClick={() => handleSearch(true)}
            className={cn(ICON, 'max-tablet:absolute max-tablet:start-10')}
          >
            <Search aria-hidden className="size-5.5" />
          </button>
          <KitLink
            href={FULL_ROUTES_PATH.STORE.SAVED}
            aria-label={tShop('saved.open', { count: saved.length })}
            className={cn(ICON, 'max-tablet:hidden')}
          >
            <Heart aria-hidden className="size-5.5" />
            <Conditional.If condition={saved.length > 0}>
              <span key={saved.length} aria-hidden className={COUNT}>
                {saved.length}
              </span>
            </Conditional.If>
          </KitLink>
          <AccountMenu />
          <button type="button" aria-label={t('cart.open', { count })} onClick={handleCart} className={ICON}>
            <CartIcon />
            <Conditional.If condition={count > 0}>
              <span key={count} aria-hidden className={COUNT}>
                {count}
              </span>
            </Conditional.If>
          </button>
        </div>
      </div>

      <Conditional.If condition={hasSearched}>
        <Suspense>
          <SearchDialog open={isSearching} onOpenChange={handleSearch} />
        </Suspense>
      </Conditional.If>
      <CartPanel open={isOpen} onOpenChange={setOpen} style={PANEL_TOP} onPlace={place} />
    </header>
  );
};
