import type { FC } from 'react';

import { MAX_QUANTITY } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';

type QuantityPickerProps = {
  value: number;
  /** 0 lets the last one be taken out. */
  min?: 0 | 1;
  /** What is being counted, for the buttons' names. */
  name: string;
  size?: 'md' | 'sm';
  onChange: (value: number) => void;
};

const BUTTON =
  'focus-ring text-fg/25 enabled:hover:text-brand flex h-full grow cursor-pointer items-center justify-center transition-colors disabled:cursor-not-allowed';

const QuantityPicker: FC<QuantityPickerProps> = ({ value, min = 1, name, size = 'md', onChange }) => {
  const { t } = useAppTranslation('store');

  const handleLess = () => onChange(value - 1);
  const handleMore = () => onChange(value + 1);

  return (
    <div
      role="group"
      aria-label={t('quantity.label', { name })}
      className={cn('type-button bg-mist flex shrink-0 items-center', size === 'md' ? 'h-12 w-30' : 'h-8 w-24')}
    >
      <button type="button" aria-label={t('quantity.less', { name })} disabled={value <= min} onClick={handleLess} className={BUTTON}>
        -
      </button>
      <span aria-live="polite" className="w-4 text-center">
        <span key={value} className="count-in inline-block">
          {value}
        </span>
      </span>
      <button
        type="button"
        aria-label={t('quantity.more', { name })}
        disabled={value >= MAX_QUANTITY}
        onClick={handleMore}
        className={BUTTON}
      >
        +
      </button>
    </div>
  );
};

export default QuantityPicker;
