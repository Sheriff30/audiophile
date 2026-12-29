import type { ComponentProps, FC, ReactNode } from 'react';

import { cva } from 'class-variance-authority';
import { cn } from '@utils';

/** The back office's small buttons. */
export const officeButton = cva(
  'type-label focus-ring rounded-panel inline-flex min-h-9 cursor-pointer items-center justify-center gap-2 px-3.5 whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-40',
  {
    variants: {
      tone: {
        main: 'bg-night hover:bg-accent-hover text-white',
        quiet: 'hover:border-black/40 border border-black/15 bg-white',
        danger: 'text-danger hover:bg-danger border border-black/15 bg-white hover:text-white',
      },
    },
    defaultVariants: { tone: 'quiet' },
  },
);

export const Panel: FC<ComponentProps<'section'>> = ({ className, ...props }) => (
  <section className={cn('min-w-0 rounded-panel bg-white p-5 ring-1 ring-black/8 tablet:p-7', className)} {...props} />
);

/** Said when a list has nothing in it. */
export const Nothing: FC<{ children: ReactNode }> = ({ children }) => <p className="type-body text-quiet py-14 text-center">{children}</p>;

const TONES = {
  wait: 'bg-brand/15 text-rust-ink',
  going: 'bg-black/8 text-black',
  good: 'bg-leaf-soft text-leaf-ink',
  bad: 'bg-danger/12 text-ruby-ink',
} as const;
export type Tone = keyof typeof TONES;

export const State: FC<{ tone: Tone; children: ReactNode }> = ({ tone, children }) => (
  <span className={cn('inline-block rounded-full px-2.5 py-1 text-xs font-bold whitespace-nowrap', TONES[tone])}>{children}</span>
);

export const TABLE =
  'w-full border-collapse text-start text-sm font-medium [&_td]:border-t [&_td]:border-black/8 [&_td]:px-3 [&_td]:py-3 [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-start [&_th]:text-xs [&_th]:font-bold [&_th]:text-black/60 [&_th]:whitespace-nowrap';
