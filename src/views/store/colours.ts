import type { Colour } from '@app-types';

/** What each colour looks like on a dot. */
export const COLOURS: Record<Colour, string> = {
  black: 'var(--swatch-black)',
  white: 'var(--swatch-white)',
  silver: 'var(--swatch-silver)',
  walnut: 'var(--swatch-walnut)',
  oak: 'var(--swatch-oak)',
  graphite: 'var(--swatch-graphite)',
  sand: 'var(--swatch-sand)',
  clay: 'var(--swatch-clay)',
  navy: 'var(--swatch-navy)',
  sage: 'var(--swatch-sage)',
  red: 'var(--swatch-red)',
};
export const COLOUR_NAMES = Object.keys(COLOURS) as Colour[];
