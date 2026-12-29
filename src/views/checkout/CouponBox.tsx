import { type FC, type KeyboardEvent, useState } from 'react';

import { Conditional } from '@components/utils';

import { fitsCart, type PriceOf } from '@contexts';
import { useCouponMutation } from '@hooks/mutations';
import { useAppTranslation } from '@hooks/shared';

import type { CartLine, Coupon } from '@app-types';

import { formatPrice } from '@views/store';

import { X } from 'lucide-react';

type CouponBoxProps = { coupon: Coupon | null; lines: CartLine[]; priceOf: PriceOf; onChange: (coupon: Coupon | null) => void };

/** Takes a code and says why, when it can't be used here. */
const CouponBox: FC<CouponBoxProps> = ({ coupon, lines, priceOf, onChange }) => {
  const { t } = useAppTranslation('shop');
  const { mutateAsync: find, isPending } = useCouponMutation();
  const [code, setCode] = useState('');
  const [problem, setProblem] = useState('');

  const why = ({ minimum, category }: Coupon) =>
    category
      ? t('coupon.needsCategory', { category: t(`categories.${category}`), price: formatPrice(minimum) })
      : t('coupon.needsMore', { price: formatPrice(minimum) });

  const handleUse = async () => {
    if (!code.trim()) return;
    setProblem('');
    try {
      const found = await find(code);
      if (!found) setProblem(t('coupon.unknown'));
      else if (!fitsCart(found, lines, priceOf)) setProblem(why(found));
      else {
        onChange(found);
        setCode('');
      }
    } catch {
      setProblem(t('coupon.failed'));
    }
  };
  // Enter would send the whole order: the box is inside its form.
  const handleKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    void handleUse();
  };
  const handleRemove = () => onChange(null);

  return (
    <div className="mb-8">
      <Conditional>
        <Conditional.If condition={!!coupon}>
          <p className="bg-mist rounded-panel count-in flex items-center justify-between gap-3 px-4 py-3">
            <span className="type-label">{t('coupon.using', { code: coupon?.code })}</span>
            <button
              type="button"
              onClick={handleRemove}
              aria-label={t('coupon.remove')}
              className="focus-ring hover:text-brand cursor-pointer"
            >
              <X aria-hidden className="size-4" />
            </button>
          </p>
        </Conditional.If>
        <Conditional.Else>
          <div className="flex">
            <input
              value={code}
              onChange={(event) => setCode(event.target.value.toUpperCase())}
              onKeyDown={handleKey}
              dir="ltr"
              maxLength={20}
              aria-label={t('coupon.title')}
              aria-describedby="coupon-problem"
              placeholder={t('coupon.title')}
              autoComplete="off"
              className="type-field border-border hover:border-brand focus:border-brand caret-brand h-12 min-w-0 grow border border-e-0 bg-white px-4 transition-colors outline-none placeholder:text-black/40 rtl:text-end"
            />
            <button
              type="button"
              disabled={isPending || !code.trim()}
              onClick={handleUse}
              className="type-button bg-night hover:bg-accent-hover focus-ring cursor-pointer px-5 text-white transition-colors disabled:cursor-default disabled:opacity-40"
            >
              {t('coupon.use')}
            </button>
          </div>
        </Conditional.Else>
      </Conditional>
      <p id="coupon-problem" role="alert" className="type-label text-danger mt-2 leading-4 empty:hidden">
        {problem}
      </p>
    </div>
  );
};

export default CouponBox;
