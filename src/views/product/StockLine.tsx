import type { FC } from 'react';
import { useLocation } from 'react-router';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAlertMutation } from '@hooks/mutations';
import { useAlertsQuery, useShelf } from '@hooks/queries';
import { useAppTranslation, useAuth } from '@hooks/shared';

import type { Colour, ProductSlug } from '@app-types';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';

const FEW = 5;

/** How many are left, as it changes; and when none are, a way to be told. */
export const StockLine: FC<{ slug: ProductSlug; colour: Colour }> = ({ slug, colour }) => {
  const { t } = useAppTranslation('shop');
  const { pathname, search } = useLocation();
  const { isAuthed } = useAuth();
  const { nowOf } = useShelf();
  const { data: alerts = [] } = useAlertsQuery();
  const { mutate: setAlert, isPending } = useAlertMutation();

  const stock = nowOf(slug).stockOf(colour);
  const isGone = stock === 0;
  const isWaiting = alerts.some((alert) => alert.slug === slug && alert.colour === colour);
  const state = stock === undefined ? 'asking' : isGone ? 'gone' : stock <= FEW ? 'few' : 'there';

  const handleAlert = () => setAlert({ slug, colour, isOn: !isWaiting });

  return (
    <div className="mt-5 min-h-6">
      <p role="status" className="type-label flex items-center gap-2.5">
        <span
          aria-hidden
          className={cn('size-2 rounded-full', { asking: 'bg-black/15', gone: 'bg-danger', few: 'bg-brand', there: 'bg-leaf' }[state])}
        />
        <span key={stock} className="count-in">
          {t(`stock.${state}`, { count: stock })}
        </span>
      </p>
      <Conditional.If condition={isGone}>
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <button
              type="button"
              aria-pressed={isWaiting}
              disabled={isPending}
              onClick={handleAlert}
              className="type-label text-rust focus-ring mt-3 cursor-pointer underline underline-offset-4 disabled:opacity-50"
            >
              {t(isWaiting ? 'stock.waiting' : 'stock.tellMe')}
            </button>
          </Conditional.If>
          <Conditional.Else>
            <KitLink
              href={`${FULL_ROUTES_PATH.AUTH.LOGIN}?next=${encodeURIComponent(pathname + search)}`}
              className="type-label text-rust focus-ring mt-3 inline-block underline underline-offset-4"
            >
              {t('stock.signIn')}
            </KitLink>
          </Conditional.Else>
        </Conditional>
      </Conditional.If>
    </div>
  );
};
