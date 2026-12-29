import { type FC, useState } from 'react';

import * as DialogPrimitive from '@radix-ui/react-dialog';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import type { CartLine } from '@app-types';

import { cn } from '@utils';
import { OrderTickIcon } from '@assets/icons';
import { formatPrice, storeButton } from '@views/store';

import OrderLine from './OrderLine';

type OrderDialogProps = {
  /** What was bought and what the database charged; null until the order is placed. */
  order: { lines: CartLine[]; total: number; number: number } | null;
  /** Where the order can be followed. */
  href: string;
  onHome: () => void;
};

const OrderDialog: FC<OrderDialogProps> = ({ order, href, onHome }) => {
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');

  const [isLong, setIsLong] = useState(false);

  const lines = order?.lines ?? [];
  const others = lines.length - 1;

  const handleToggle = () => setIsLong((long) => !long);
  const handleOpenChange = (open: boolean) => {
    if (!open) onHome();
  };

  return (
    <DialogPrimitive.Root open={!!order} onOpenChange={handleOpenChange}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="veil bg-overlay tablet:top-22.5 desktop:top-24.25 fixed inset-0 z-40 flex overflow-y-auto p-6">
          <DialogPrimitive.Content className="drop rounded-panel tablet:w-135 tablet:p-12 m-auto w-full bg-white p-8 outline-none">
            <OrderTickIcon className="text-white" />
            <DialogPrimitive.Title className="type-h3 tablet:mt-8.25 tablet:leading-9 mt-5.75 leading-7 whitespace-pre-line">
              {t('done.title')}
            </DialogPrimitive.Title>
            <DialogPrimitive.Description className="type-body text-fg-muted tablet:mt-6 mt-4">{t('done.text')}</DialogPrimitive.Description>

            <div className="rounded-panel tablet:mt-8.25 tablet:grid-cols-[246fr_198fr] mt-6 grid overflow-hidden">
              <div className="bg-mist p-6">
                <ul className="flex flex-col gap-4">
                  {lines.slice(0, isLong ? undefined : 1).map((line) => (
                    <OrderLine key={`${line.slug}-${line.colour}`} line={line} size="sm" />
                  ))}
                </ul>
                <Conditional.If condition={others > 0}>
                  <button
                    type="button"
                    aria-expanded={isLong}
                    onClick={handleToggle}
                    className="type-label focus-ring hover:text-brand mt-3 block w-full cursor-pointer border-t border-black/8 pt-3 text-center text-black/50 transition-colors"
                  >
                    {isLong ? t('done.less') : t('done.more', { count: others })}
                  </button>
                </Conditional.If>
              </div>
              <div
                className={cn(
                  'flex flex-col gap-2 bg-black px-6 pt-3.75 pb-4.75 text-white tablet:px-8 tablet:pb-10',
                  isLong ? 'justify-end' : 'tablet:justify-center tablet:pb-3.75',
                )}
              >
                <span className="type-body text-white/50 uppercase">{t('summary.grandTotal')}</span>
                <bdi className="type-h6 tracking-normal">{formatPrice(order?.total ?? 0)}</bdi>
              </div>
            </div>

            <button type="button" onClick={onHome} className={storeButton({ className: 'tablet:mt-11.5 mt-5.75 w-full' })}>
              {t('done.home')}
            </button>
            <KitLink href={href} className="type-button focus-ring hover:text-brand mt-5 block text-center transition-colors">
              {tShop('order.follow', { number: order?.number })}
            </KitLink>
          </DialogPrimitive.Content>
        </DialogPrimitive.Overlay>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
};

export default OrderDialog;
