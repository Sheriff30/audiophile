import { cva, type VariantProps } from 'class-variance-authority';

/** The design system's buttons 1 and 2, and the black one on the orange banner. */
export const storeButton = cva(
  'type-button focus-ring inline-flex h-12 min-w-40 cursor-pointer items-center justify-center px-7.5 whitespace-nowrap transition glide-quick active:scale-97 disabled:pointer-events-none disabled:opacity-50 motion-reduce:active:scale-100',
  {
    variants: {
      tone: {
        brand: 'bg-brand hover:bg-brand-light text-white',
        outline: 'hover:bg-night text-fg border-night border bg-transparent hover:text-white',
        night: 'bg-night text-white hover:bg-accent-hover',
      },
    },
    defaultVariants: { tone: 'brand' },
  },
);

export type StoreButtonTone = NonNullable<VariantProps<typeof storeButton>['tone']>;
