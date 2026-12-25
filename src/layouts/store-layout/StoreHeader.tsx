import { type FC, useRef, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { KitLink, useCart } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { AudiophileLogo, CartIcon } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';
import { CategoryNav } from '@views/store';

import { CartPanel } from './CartPanel';
import { StoreLinks } from './StoreLinks';

type StoreHeaderProps = {
  /** Home: over the hero. Category: joined to the black band below, with the line between. */
  look: 'over' | 'joined' | 'plain';
};

const PANEL_TOP = { top: 'var(--panel-top)' };

export const StoreHeader: FC<StoreHeaderProps> = ({ look }) => {
  const { t } = useAppTranslation('store');
  const { count, isOpen, setOpen } = useCart();

  const headerRef = useRef<HTMLElement>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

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

        <button
          type="button"
          aria-label={t('cart.open', { count })}
          onClick={handleCart}
          className="focus-ring hover:text-brand -m-3 ms-auto cursor-pointer p-3 transition hover:scale-110 active:scale-95 motion-reduce:transform-none"
        >
          <CartIcon />
        </button>
      </div>

      <CartPanel open={isOpen} onOpenChange={setOpen} style={PANEL_TOP} onPlace={place} />
    </header>
  );
};
