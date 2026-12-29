import { type ComponentProps, type FC, type ReactNode, useId } from 'react';

import { Conditional } from '@components/utils';

import { cn } from '@utils';

const BOX =
  'type-field rounded-panel caret-brand border-border hover:border-brand focus:border-brand w-full border bg-white px-5 text-black transition-colors outline-none placeholder:text-black/40';

type Around = { label: ReactNode; error?: string; className?: string };
type FieldProps = Around &
  (
    | ({ as?: 'input' } & ComponentProps<'input'>)
    | ({ as: 'textarea' } & ComponentProps<'textarea'>)
    | ({ as: 'select' } & ComponentProps<'select'>)
  );

/** A label, what is wrong, and the box: the checkout's look, for the shop's smaller forms. */
export const Field: FC<FieldProps> = ({ label, error, className, ...control }) => {
  const id = useId();
  const shared = { id, 'aria-invalid': !!error, 'aria-describedby': error ? `${id}-error` : undefined };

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
      <Control control={control} shared={shared} isWrong={!!error} />
    </div>
  );
};

type ControlProps = { control: Omit<FieldProps, keyof Around>; shared: Record<string, unknown>; isWrong: boolean };

const Control: FC<ControlProps> = ({ control: { as = 'input', ...props }, shared, isWrong }) => {
  const Tag = as as 'input';
  const size = as === 'textarea' ? 'min-h-28 py-4 leading-6' : 'h-14';
  return <Tag {...shared} {...(props as ComponentProps<'input'>)} className={cn(BOX, size, isWrong && 'border-danger')} />;
};
