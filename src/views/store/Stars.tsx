import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';

import { Star } from 'lucide-react';

const FIVE = [1, 2, 3, 4, 5];

type StarsProps = { value: number; count?: number; size?: 'sm' | 'md'; className?: string };

/** Five stars filled as far as the value goes, and how many people that is. */
export const Stars: FC<StarsProps> = ({ value, count, size = 'sm', className }) => {
  const { t } = useAppTranslation('shop');
  const icon = size === 'sm' ? 'size-3.5' : 'size-5';

  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <span className="relative inline-flex" role="img" aria-label={t('stars', { value })}>
        {FIVE.map((star) => (
          <Star key={star} aria-hidden className={cn(icon, 'fill-black/12 text-transparent')} />
        ))}
        <span aria-hidden className="absolute inset-y-0 start-0 flex overflow-hidden" style={{ width: `${(value / 5) * 100}%` }}>
          {FIVE.map((star) => (
            <Star key={star} className={cn(icon, 'fill-brand shrink-0 text-transparent')} />
          ))}
        </span>
      </span>
      <CountOf count={count} />
    </span>
  );
};

const CountOf: FC<{ count?: number }> = ({ count }) => {
  if (count === undefined) return null;
  return <bdi className="text-quiet text-xs font-bold">({count})</bdi>;
};
