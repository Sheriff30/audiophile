import type { FC, ReactNode } from 'react';

import { useAppTranslation } from '@hooks/shared';

import type { Colour, Trait } from '@app-types';

import { cn } from '@utils';
import { COLOURS, formatPrice } from '@views/store';

import { CATEGORIES, type Counts, type Filters, PRICE_STEPS, type PriceStep } from './search';

type FilterPanelProps = {
  filters: Filters;
  counts: Counts;
  colours: readonly Colour[];
  traits: readonly Trait[];
  onChange: (change: Partial<Filters>) => void;
};

const toggle = <T,>(all: T[], one: T) => (all.includes(one) ? all.filter((other) => other !== one) : [...all, one]);

/** Every way to narrow the shop, each with how many products it would leave. */
export const FilterPanel: FC<FilterPanelProps> = ({ filters, counts, colours, traits, onChange }) => {
  const { t } = useAppTranslation('shop');

  const priceName = (step: PriceStep) => {
    const next = PRICE_STEPS[PRICE_STEPS.indexOf(step) + 1];
    if (!step) return t('filters.under', { price: formatPrice(next) });
    return next
      ? t('filters.between', { from: formatPrice(step), to: formatPrice(next) })
      : t('filters.over', { price: formatPrice(step) });
  };

  return (
    <div className="flex flex-col gap-9">
      <Group name={t('filters.category')}>
        {CATEGORIES.map((category) => (
          <Check
            key={category}
            isOn={filters.categories.includes(category)}
            count={counts.categories[category]}
            onChange={() => onChange({ categories: toggle(filters.categories, category) })}
          >
            {t(`categories.${category}`)}
          </Check>
        ))}
      </Group>

      <Group name={t('filters.price')}>
        {PRICE_STEPS.map((step) => (
          <Check
            key={step}
            isOn={filters.prices.includes(step)}
            count={counts.prices[step]}
            onChange={() => onChange({ prices: toggle(filters.prices, step) })}
          >
            <bdi>{priceName(step)}</bdi>
          </Check>
        ))}
      </Group>

      <Group name={t('filters.only')}>
        <Check isOn={filters.isInStock} count={counts.isInStock} onChange={() => onChange({ isInStock: !filters.isInStock })}>
          {t('filters.inStock')}
        </Check>
        <Check isOn={filters.isReduced} count={counts.isReduced} onChange={() => onChange({ isReduced: !filters.isReduced })}>
          {t('filters.reduced')}
        </Check>
      </Group>

      <Group name={t('filters.colour')} className="grid-cols-2">
        {colours.map((colour) => (
          <Check
            key={colour}
            isOn={filters.colours.includes(colour)}
            count={counts.colours[colour]}
            swatch={COLOURS[colour]}
            onChange={() => onChange({ colours: toggle(filters.colours, colour) })}
          >
            {t(`colours.${colour}`)}
          </Check>
        ))}
      </Group>

      <Group name={t('filters.traits')}>
        {traits.map((trait) => (
          <Check
            key={trait}
            isOn={filters.traits.includes(trait)}
            count={counts.traits[trait]}
            onChange={() => onChange({ traits: toggle(filters.traits, trait) })}
          >
            {t(`traits.${trait}`)}
          </Check>
        ))}
      </Group>
    </div>
  );
};

const Group: FC<{ name: string; className?: string; children: ReactNode }> = ({ name, className, children }) => (
  <fieldset>
    <legend className="type-subtitle mb-3">{name}</legend>
    <div className={cn('grid gap-x-4', className)}>{children}</div>
  </fieldset>
);

type CheckProps = { isOn: boolean; count?: number; swatch?: string; onChange: () => void; children: ReactNode };

const Check: FC<CheckProps> = ({ isOn, count = 0, swatch, onChange, children }) => (
  <label
    className={cn(
      'type-body hover:text-brand has-focus-visible:outline-brand flex cursor-pointer items-center gap-3 py-1 transition-colors has-focus-visible:outline-2',
      !count && !isOn && 'pointer-events-none opacity-40',
    )}
  >
    <input type="checkbox" checked={isOn} disabled={!count && !isOn} onChange={onChange} className="peer sr-only" />
    <span
      aria-hidden
      style={swatch ? { backgroundColor: swatch } : undefined}
      className={cn(
        'glide-quick size-4 shrink-0 ring-1 ring-black/25 transition ring-inset',
        swatch
          ? 'rounded-full peer-checked:outline-brand peer-checked:outline-2 peer-checked:outline-offset-2'
          : 'peer-checked:bg-brand peer-checked:ring-brand',
      )}
    />
    <span className="min-w-0 grow">{children}</span>
    <span className="text-quiet text-xs font-bold tabular-nums">{count}</span>
  </label>
);
