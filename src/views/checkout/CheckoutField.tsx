import { type ComponentProps, type FC, useId } from 'react';

import { useFormContext } from 'react-hook-form';

import { Conditional } from '@components/utils';

import { cn } from '@utils';

import type { CheckoutForm, CheckoutText } from './schema';

type CheckoutFieldProps = Omit<ComponentProps<'input'>, 'name'> & { name: CheckoutText; label: string };

/** The design's field: its label, and what is wrong with it, on one line above the box. */
const CheckoutField: FC<CheckoutFieldProps> = ({ name, label, className, ...props }) => {
  const id = useId();
  const {
    register,
    formState: { errors },
  } = useFormContext<CheckoutForm>();
  const error = errors[name]?.message;

  return (
    <div className={cn('flex flex-col gap-2.25', className)}>
      <div className={cn('type-label flex justify-between gap-2', error && 'text-danger')}>
        <label htmlFor={id}>{label}</label>
        <Conditional.If condition={!!error}>
          <span id={`${id}-error`} role="alert" className="count-in font-medium">
            {error}
          </span>
        </Conditional.If>
      </div>
      <input
        id={id}
        aria-invalid={!!error}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          'type-field rounded-panel caret-brand border-border hover:border-brand focus:border-brand h-14 w-full border bg-white px-6 text-black transition-colors outline-none placeholder:text-black/40 rtl:placeholder:text-end',
          error && 'border-danger hover:border-danger focus:border-danger border-2 px-5.75',
        )}
        {...register(name)}
        {...props}
      />
    </div>
  );
};

export default CheckoutField;
