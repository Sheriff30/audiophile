import type { FC } from 'react';

import { useFormContext } from 'react-hook-form';

import type { PaymentMethod } from '@app-types';

import type { CheckoutForm } from './schema';

const PaymentOption: FC<{ value: PaymentMethod; label: string }> = ({ value, label }) => {
  const { register } = useFormContext<CheckoutForm>();

  return (
    <label className="type-field rounded-panel border-border hover:border-brand has-checked:border-brand has-focus-visible:ring-brand flex h-14 cursor-pointer items-center gap-4 border px-4 transition-colors has-focus-visible:ring-2 has-focus-visible:ring-offset-2">
      <input
        type="radio"
        value={value}
        {...register('payment')}
        className="border-border before:bg-brand before:glide-quick relative size-5 shrink-0 cursor-pointer appearance-none rounded-full border outline-none before:absolute before:inset-1 before:scale-0 before:rounded-full before:transition-transform checked:before:scale-100"
      />
      {label}
    </label>
  );
};

export default PaymentOption;
