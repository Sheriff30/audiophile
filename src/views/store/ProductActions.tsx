import type { FC } from 'react';

import { useLists } from '@contexts';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductSlug } from '@app-types';

import { MOST_COMPARED } from '@constants';
import { cn } from '@utils';

import { Heart, Scale } from 'lucide-react';

const ROUND =
  'focus-ring glide-quick inline-flex cursor-pointer items-center justify-center rounded-full transition hover:scale-108 active:scale-94 disabled:cursor-not-allowed disabled:opacity-40 motion-reduce:transform-none';

type ButtonProps = { slug: ProductSlug; className?: string };

export const SaveButton: FC<ButtonProps> = ({ slug, className }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { saved, toggleSaved } = useLists();
  const isSaved = saved.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={isSaved}
      aria-label={t('save', { name: textsOf(slug).name })}
      title={t(isSaved ? 'savedAlready' : 'saveShort')}
      onClick={() => toggleSaved(slug)}
      className={cn(ROUND, 'size-10 bg-white', isSaved ? 'text-rust' : 'hover:text-brand text-black', className)}
    >
      <Heart key={String(isSaved)} aria-hidden className={cn('size-5', isSaved && 'count-in fill-current')} />
    </button>
  );
};

export const CompareButton: FC<ButtonProps> = ({ slug, className }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { compared, toggleCompared } = useLists();
  const isIn = compared.includes(slug);

  return (
    <button
      type="button"
      aria-pressed={isIn}
      aria-label={t('compare.add', { name: textsOf(slug).name })}
      title={t(isIn ? 'compare.in' : 'compare.short')}
      disabled={!isIn && compared.length >= MOST_COMPARED}
      onClick={() => toggleCompared(slug)}
      className={cn(ROUND, 'size-10', isIn ? 'bg-black text-white' : 'hover:text-brand bg-white text-black', className)}
    >
      <Scale aria-hidden className="size-5" />
    </button>
  );
};
