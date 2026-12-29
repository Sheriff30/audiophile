import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import { DELIVERY } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import type { DeliveryMethod } from '@app-types';

import { formatPrice } from '@views/store';

import type { CheckoutForm } from './schema';

/** How it gets to them, what each way costs, and when. */
const DeliveryOptions: FC = () => {
  const { t } = useAppTranslation('shop');
  const { register } = useFormContext<CheckoutForm>();

  return (
    <fieldset className="grid gap-4">
      <legend className="sr-only">{t('delivery.title')}</legend>
      {(Object.keys(DELIVERY) as DeliveryMethod[]).map((method) => (
        <label
          key={method}
          className="rounded-panel border-border hover:border-brand has-checked:border-brand has-focus-visible:ring-brand flex cursor-pointer items-center gap-4 border px-4 py-3.5 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-offset-2"
        >
          <input
            type="radio"
            value={method}
            {...register('method')}
            className="border-border before:bg-brand before:glide-quick relative size-5 shrink-0 cursor-pointer appearance-none rounded-full border outline-none before:absolute before:inset-1 before:scale-0 before:rounded-full before:transition-transform checked:before:scale-100"
          />
          <span className="grow">
            <span className="type-field block">{t(`delivery.${method}.title`)}</span>
            <span className="text-quiet block text-sm leading-5 font-medium">{t(`delivery.${method}.text`)}</span>
          </span>
          <bdi className="type-field">{DELIVERY[method] ? formatPrice(DELIVERY[method]) : t('delivery.free')}</bdi>
        </label>
      ))}
    </fieldset>
  );
};

export default DeliveryOptions;
