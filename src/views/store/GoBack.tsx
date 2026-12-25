import type { FC } from 'react';
import { useNavigate } from 'react-router';

import { useAppTranslation } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

/** Back to the last page, or home for someone who opened this one directly. */
export const GoBack: FC = () => {
  const navigate = useNavigate();
  const { t } = useAppTranslation('store');

  const handleClick = () => {
    const hasHistory = ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0;
    void (hasHistory ? navigate(-1) : navigate(FULL_ROUTES_PATH.HOME.INDEX));
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      className="type-body text-fg-muted focus-ring hover:text-brand tablet:mt-8.25 desktop:mt-19.75 mt-4 block cursor-pointer transition-colors"
    >
      {t('goBack')}
    </button>
  );
};
