import type { FC } from 'react';
import { useLocation } from 'react-router';

import { KitLink, useLists } from '@contexts';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';
import { storeButton, thumbOf } from '@views/store';

import { X } from 'lucide-react';

/** What has been put side by side so far, along the bottom of the window until it is looked at. */
export const CompareTray: FC = () => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { compared, toggleCompared, clearCompared } = useLists();
  const { pathname } = useLocation();

  if (!compared.length || pathname === FULL_ROUTES_PATH.STORE.COMPARE || pathname === FULL_ROUTES_PATH.STORE.CHECKOUT) return null;

  return (
    <section aria-label={t('compare.title')} className="bg-night count-in sticky bottom-0 z-20 text-white print:hidden">
      <div className="store-column flex items-center gap-4 py-3">
        <ul className="flex gap-2">
          {compared.map((slug) => (
            <li key={slug} className="relative">
              <img src={thumbOf(slug)} alt={textsOf(slug).name} width="48" height="48" className="rounded-panel size-12 object-cover" />
              <button
                type="button"
                aria-label={t('compare.remove', { name: textsOf(slug).name })}
                onClick={() => toggleCompared(slug)}
                className="focus-ring hover:bg-brand absolute -end-1.5 -top-1.5 flex size-5 cursor-pointer items-center justify-center rounded-full bg-white text-black transition-colors"
              >
                <X aria-hidden className="size-3" />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={clearCompared}
          className="type-label focus-ring max-tablet:hidden ms-auto cursor-pointer text-white/70 transition-colors hover:text-white"
        >
          {t('compare.clear')}
        </button>
        <KitLink href={FULL_ROUTES_PATH.STORE.COMPARE} className={storeButton({ className: 'max-tablet:ms-auto h-11 min-w-0' })}>
          {t('compare.open', { count: compared.length })}
        </KitLink>
      </div>
    </section>
  );
};
