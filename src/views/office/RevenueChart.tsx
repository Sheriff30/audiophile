import type { FC } from 'react';

import { AreaChart } from '@components/charts';

import { DateFormats, useAppTranslation, useDate } from '@hooks/shared';

import { formatPrice } from '@views/store';

import type { Figures } from './figures';

const RevenueChart: FC<{ days: Figures['days'] }> = ({ days }) => {
  const { t } = useAppTranslation('office');
  const { toDate } = useDate();

  return (
    <AreaChart
      data={days}
      x={{ key: 'day', format: (day) => toDate(String(day), DateFormats.DAY_SHORT_MONTH) }}
      series={[
        { key: 'revenue', label: t('overview.this'), tone: 'chart-1' },
        { key: 'before', label: t('overview.last'), tone: 'neutral' },
      ]}
      valueFormat={formatPrice}
      height={280}
      aria-label={t('overview.byDay')}
    />
  );
};

export default RevenueChart;
