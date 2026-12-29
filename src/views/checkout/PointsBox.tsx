import type { FC } from 'react';

import { mostPoints, POINTS_STEP, POINTS_WORTH } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { formatPrice } from '@views/store';

type PointsBoxProps = { balance: number; goods: number; isOn: boolean; onChange: (isOn: boolean) => void };

/** Spends what they have collected, as far as this order can take it. */
const PointsBox: FC<PointsBoxProps> = ({ balance, goods, isOn, onChange }) => {
  const { t } = useAppTranslation('shop');
  const points = mostPoints(balance, goods);

  if (!points) return null;

  return (
    <label className="type-body mb-8 flex cursor-pointer items-start gap-3 leading-5">
      <input
        type="checkbox"
        checked={isOn}
        onChange={(event) => onChange(event.target.checked)}
        className="accent-brand mt-0.5 size-4 shrink-0"
      />
      <span>
        {t('points.use', { points: points.toLocaleString('en-US'), worth: formatPrice((points / POINTS_STEP) * POINTS_WORTH) })}
        <span className="text-quiet block text-sm">{t('points.have', { points: balance.toLocaleString('en-US') })}</span>
      </span>
    </label>
  );
};

export default PointsBox;
