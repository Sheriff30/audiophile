import { type FC, useId } from 'react';

import { useAppTranslation } from '@hooks/shared';

import type { Colour } from '@app-types';

import { cn } from '@utils';

import { COLOURS } from './colours';

type ColourPickerProps = { colours: Colour[]; value: Colour; isGone: (colour: Colour) => boolean; onChange: (colour: Colour) => void };

/** One of the product's colours. One that has sold out can still be chosen: to see it, or to ask for it back. */
export const ColourPicker: FC<ColourPickerProps> = ({ colours, value, isGone, onChange }) => {
  const { t } = useAppTranslation('shop');
  const name = useId();

  return (
    <fieldset>
      <legend className="type-label">
        {t('colour')} <span className="text-quiet">{t(`colours.${value}`)}</span>
      </legend>
      <div className="mt-3 flex gap-3">
        {colours.map((colour) => (
          <label key={colour} className="relative cursor-pointer">
            <input
              type="radio"
              name={name}
              value={colour}
              checked={colour === value}
              onChange={() => onChange(colour)}
              className="peer absolute inset-0 cursor-pointer opacity-0"
            />
            <span
              style={{ backgroundColor: COLOURS[colour] }}
              className={cn(
                'ring-offset-canvas glide-quick block size-8 rounded-full ring-1 ring-black/15 transition-shadow ring-inset',
                'peer-checked:outline-brand peer-focus-visible:outline-brand peer-checked:outline-2 peer-checked:outline-offset-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-3',
                isGone(colour) && 'opacity-40',
              )}
            />
            <span className="sr-only">
              {t(`colours.${colour}`)}
              {isGone(colour) ? `, ${t('stock.gone')}` : ''}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
};
