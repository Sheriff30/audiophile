import { type CSSProperties, type FC, useLayoutEffect } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { Conditional } from '@components/utils';

import { KitLink, useCart } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import { findProduct } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { formatPrice, QuantityPicker, storeButton, thumbOf } from '@views/store';

type CartPanelProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  style: CSSProperties;
  /** Finds the header's bottom edge: the cart also opens itself, from "Add to cart". */
  onPlace: () => void;
};

export const CartPanel: FC<CartPanelProps> = ({ open, onOpenChange, style, onPlace }) => {
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { lines, count, totals, setQuantity, clear } = useCart();

  useLayoutEffect(() => {
    if (open) onPlace();
  }, [open, onPlace]);

  const handleClose = () => onOpenChange(false);

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay style={style} className="veil bg-overlay fixed inset-x-0 bottom-0 z-40" />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          style={style}
          className="fade-away pointer-events-none fixed inset-x-0 z-50 outline-none"
        >
          <div className="store-column flex justify-end">
            <div
              data-state={open ? 'open' : 'closed'}
              className="drop rounded-panel desktop:mt-8 desktop:max-h-[calc(100dvh-var(--panel-top)-4rem)] tablet:w-94.25 tablet:px-8.25 pointer-events-auto mt-6 flex max-h-[calc(100dvh-var(--panel-top)-3rem)] w-full flex-col bg-white px-7 pt-8 pb-7.75"
            >
              <div className="flex items-center justify-between">
                <DialogPrimitive.Title className="type-h6">{t('cart.title', { count })}</DialogPrimitive.Title>
                <Conditional.If condition={count > 0}>
                  <button
                    type="button"
                    onClick={clear}
                    className="type-body text-fg-muted focus-ring hover:text-brand cursor-pointer underline-offset-2 transition-colors hover:underline"
                  >
                    {t('cart.removeAll')}
                  </button>
                </Conditional.If>
              </div>

              <Conditional>
                <Conditional.If condition={count > 0}>
                  <ul className="-mx-2 my-8 flex min-h-16 flex-col gap-6 overflow-y-auto px-2">
                    {lines.map((line) => (
                      <li key={`${line.slug}-${line.colour}`} className="flex items-center gap-4">
                        <img
                          src={thumbOf(line.slug, line.colour)}
                          alt=""
                          width="64"
                          height="64"
                          className="rounded-panel bg-mist size-16 object-cover"
                        />
                        <p className="min-w-0 grow">
                          <span className="type-body-strong block">
                            <bdi>{textsOf(line.slug).short}</bdi>
                          </span>
                          <bdi className="type-body-strong text-fg-muted block text-sm">{formatPrice(nowOf(line.slug).price)}</bdi>
                          <Conditional.If condition={(findProduct(line.slug)?.colours.length ?? 0) > 1}>
                            <span className="text-fg-muted block text-xs font-medium">{tShop(`colours.${line.colour}`)}</span>
                          </Conditional.If>
                          <Conditional.If condition={(nowOf(line.slug).stockOf(line.colour) ?? line.quantity) < line.quantity}>
                            <span className="text-danger block text-xs font-bold">
                              {tShop('stock.only', { count: nowOf(line.slug).stockOf(line.colour) ?? 0 })}
                            </span>
                          </Conditional.If>
                        </p>
                        <QuantityPicker
                          size="sm"
                          min={0}
                          value={line.quantity}
                          name={textsOf(line.slug).name}
                          onChange={(quantity) => setQuantity(line.slug, quantity, line.colour)}
                        />
                      </li>
                    ))}
                  </ul>

                  <p className="flex items-center justify-between">
                    <span className="type-body text-fg-muted uppercase">{t('summary.total')}</span>
                    <bdi className="type-h6 tracking-normal">{formatPrice(totals.subtotal)}</bdi>
                  </p>
                  <KitLink
                    href={FULL_ROUTES_PATH.STORE.CHECKOUT}
                    onClick={handleClose}
                    className={storeButton({ className: 'mt-6 w-full' })}
                  >
                    {t('cart.checkout')}
                  </KitLink>
                </Conditional.If>
                <Conditional.Else>
                  <p className="type-body text-fg-muted my-10 text-center">{t('cart.empty')}</p>
                  <button type="button" onClick={handleClose} className={storeButton({ className: 'w-full' })}>
                    {t('cart.keepLooking')}
                  </button>
                </Conditional.Else>
              </Conditional>
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};
