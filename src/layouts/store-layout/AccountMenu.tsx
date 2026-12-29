import type { FC } from 'react';
import { useLocation } from 'react-router';

import { Avatar, DropdownMenu } from '@components/ui';
import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAlertsQuery, useShelf } from '@hooks/queries';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { FULL_ROUTES_PATH } from '@routes';

import { Heart, LogIn, LogOut, Package, Settings2, UserPlus, UserRound } from 'lucide-react';

const ITEM = 'h-10 gap-3 px-3 font-medium';

/** The header's account corner: signing up and in for a guest, the buyer's own menu once signed in. */
export const AccountMenu: FC = () => {
  const { t } = useAppTranslation('store');
  const { currentUser, isAuthed, signOut } = useAuth();
  const { t: tShop } = useAppTranslation('shop');
  const { pathname } = useLocation();
  const { nowOf } = useShelf();
  const { data: alerts = [] } = useAlertsQuery();
  /** What they asked about that can be bought again. */
  const back = alerts.filter(({ slug, colour }) => nowOf(slug).stockOf(colour)).length;

  const name = currentUser?.name.trim() || currentUser?.email || '';
  const [initial] = name;
  /** Back to the page they were on, once they are in. */
  const next = `?next=${encodeURIComponent(pathname)}`;

  return (
    <DropdownMenu modal={false}>
      <DropdownMenu.Trigger
        aria-label={isAuthed ? t('account.open', { name }) : t('account.title')}
        className="hover:text-brand data-[state=open]:text-brand relative cursor-pointer rounded-full transition hover:scale-110 active:scale-95 motion-reduce:transform-none"
      >
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <Avatar size="md" className="count-in">
              <Avatar.Image src={currentUser?.picture} alt="" />
              <Avatar.Fallback className="bg-brand text-sm font-bold text-black uppercase">{initial}</Avatar.Fallback>
            </Avatar>
          </Conditional.If>
          <Conditional.Else>
            <span className="flex size-8 items-center justify-center">
              <UserRound aria-hidden className="size-6" />
            </span>
          </Conditional.Else>
        </Conditional>
        <Conditional.If condition={back > 0}>
          <span className="bg-danger count-in absolute -end-0.5 -top-0.5 size-3 rounded-full border-2 border-black">
            <span className="sr-only">{tShop('alerts.backCount', { count: back })}</span>
          </span>
        </Conditional.If>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content align="end" sideOffset={14} className="w-60">
        <Conditional>
          <Conditional.If condition={isAuthed}>
            <DropdownMenu.Label className="px-3 py-2">
              <bdi className="text-fg block truncate text-sm font-bold">{name}</bdi>
              <bdi className="text-fg-muted block truncate text-xs font-normal">{currentUser?.email}</bdi>
            </DropdownMenu.Label>
            <DropdownMenu.Separator />
          </Conditional.If>
          <Conditional.Else>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={`${FULL_ROUTES_PATH.AUTH.SIGN_UP}${next}`}>
                <UserPlus aria-hidden />
                {t('account.signUp')}
              </KitLink>
            </DropdownMenu.Item>
            <DropdownMenu.Item asChild className={ITEM}>
              <KitLink href={`${FULL_ROUTES_PATH.AUTH.LOGIN}${next}`}>
                <LogIn aria-hidden className="rtl:-scale-x-100" />
                {t('account.signIn')}
              </KitLink>
            </DropdownMenu.Item>
          </Conditional.Else>
        </Conditional>
        <DropdownMenu.Item asChild className={ITEM}>
          <KitLink href={isAuthed ? FULL_ROUTES_PATH.STORE.ORDERS : FULL_ROUTES_PATH.STORE.TRACK}>
            <Package aria-hidden />
            {isAuthed ? t('orders.title') : tShop('track.title')}
          </KitLink>
        </DropdownMenu.Item>
        <DropdownMenu.Item asChild className={ITEM}>
          <KitLink href={FULL_ROUTES_PATH.STORE.SAVED}>
            <Heart aria-hidden />
            {tShop('saved.title')}
          </KitLink>
        </DropdownMenu.Item>
        <Conditional.If condition={isAuthed}>
          <DropdownMenu.Item asChild className={ITEM}>
            <KitLink href={FULL_ROUTES_PATH.STORE.ACCOUNT}>
              <Settings2 aria-hidden />
              {tShop('account.title')}
              <Conditional.If condition={back > 0}>
                <span className="text-danger ms-auto text-xs font-bold">{tShop('alerts.back')}</span>
              </Conditional.If>
            </KitLink>
          </DropdownMenu.Item>
          <DropdownMenu.Item onSelect={signOut} className={ITEM}>
            <LogOut aria-hidden className="rtl:-scale-x-100" />
            {t('orders.signOut')}
          </DropdownMenu.Item>
        </Conditional.If>
      </DropdownMenu.Content>
    </DropdownMenu>
  );
};
