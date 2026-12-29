import { type FormEvent, useState } from 'react';

import { Conditional } from '@components/utils';

import { KitLink, POINTS_STEP, POINTS_WORTH, useLists } from '@contexts';
import { useAlertMutation, useRemoveAddressMutation, useSaveAddressMutation } from '@hooks/mutations';
import { useAddressesQuery, useAlertsQuery, useMyOrdersQuery, usePointsQuery, useShelf } from '@hooks/queries';
import { useAppTranslation, useAuth, useDate, useProductTexts } from '@hooks/shared';

import type { AddressForReadDto, AddressForWriteDto } from '@app-types';

import { FULL_ROUTES_PATH } from '@routes';
import { Field, formatPrice, Given, storeButton, thumbOf } from '@views/store';

const FIELDS = ['label', 'name', 'phone', 'address', 'zip', 'city', 'country'] as const;
const LONGEST = { label: 40, name: 100, phone: 30, address: 200, zip: 12, city: 100, country: 100 } as const;
const EMPTY: AddressForWriteDto = { label: '', name: '', phone: '', address: '', zip: '', city: '', country: '' };

/** What the buyer keeps with the shop: points, addresses, and what they are waiting for. */
function AccountPage() {
  const { t } = useAppTranslation('shop');
  const { currentUser } = useAuth();
  const { data: orders = [] } = useMyOrdersQuery();
  const { saved } = useLists();

  const ways = [
    { key: 'orders', href: FULL_ROUTES_PATH.STORE.ORDERS, count: orders.length },
    { key: 'saved', href: FULL_ROUTES_PATH.STORE.SAVED, count: saved.length },
  ] as const;

  return (
    <div className="store-column tablet:py-20 py-10">
      <h1 className="type-h3">
        <bdi>{currentUser?.name || currentUser?.email}</bdi>
      </h1>
      <ul className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        {ways.map(({ key, href, count }) => (
          <li key={key}>
            <KitLink href={href} className="type-body-strong focus-ring hover:text-brand underline underline-offset-6 transition-colors">
              {t(`account.${key}`, { count })}
            </KitLink>
          </li>
        ))}
      </ul>
      <div className="desktop:grid-cols-[1fr_24rem] desktop:gap-20 mt-14 grid items-start gap-14">
        <Addresses />
        <div className="grid gap-14">
          <Points />
          <Alerts />
        </div>
      </div>
    </div>
  );
}

function Points() {
  const { t } = useAppTranslation('shop');
  const { toDate } = useDate();
  const { data: entries = [] } = usePointsQuery();
  const balance = entries.reduce((sum, { amount }) => sum + amount, 0);
  const worth = Math.floor(balance / POINTS_STEP) * POINTS_WORTH;

  return (
    <section aria-labelledby="points-title" className="bg-night rounded-panel p-8 text-white">
      <h2 id="points-title" className="type-h6">
        {t('points.title')}
      </h2>
      <p className="mt-4">
        <bdi className="text-5xl font-bold">{balance.toLocaleString('en-US')}</bdi>
      </p>
      <p className="type-body mt-2 text-white/70">{worth ? t('points.worth', { worth: formatPrice(worth) }) : t('points.how')}</p>
      <ul className="mt-6 grid gap-2.5 border-t border-white/15 pt-5">
        {entries.slice(0, 6).map(({ id, amount, why, at }) => (
          <li key={id} className="flex items-baseline justify-between gap-3 text-sm">
            <span className="font-medium">{t(`points.why.${why}`)}</span>
            <span className="ms-auto text-white/60">{toDate(at)}</span>
            <bdi dir="ltr" className="w-14 text-end font-bold">
              {amount > 0 ? '+' : ''}
              {amount.toLocaleString('en-US')}
            </bdi>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Alerts() {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { data: alerts = [] } = useAlertsQuery();
  const { mutate: setAlert } = useAlertMutation();

  return (
    <section aria-labelledby="alerts-title">
      <h2 id="alerts-title" className="type-h6">
        {t('alerts.title')}
      </h2>
      <Conditional.If condition={!alerts.length}>
        <p className="type-body text-quiet mt-3">{t('alerts.none')}</p>
      </Conditional.If>
      <ul className="mt-5 grid gap-4">
        {alerts.map(({ slug, colour }) => (
          <li key={`${slug}-${colour}`} className="flex items-center gap-4">
            <img src={thumbOf(slug, colour)} alt="" width="64" height="64" className="rounded-panel bg-mist size-16 object-cover" />
            <div className="min-w-0 grow">
              <KitLink
                href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}?colour=${colour}`}
                className="type-body-strong focus-ring hover:text-brand transition-colors"
              >
                <bdi>{textsOf(slug).card}</bdi>, {t(`colours.${colour}`)}
              </KitLink>
              <p className={nowOf(slug).stockOf(colour) ? 'text-rust text-sm font-bold' : 'text-quiet text-sm'}>
                {t(nowOf(slug).stockOf(colour) ? 'alerts.back' : 'alerts.waiting')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAlert({ slug, colour, isOn: false })}
              className="type-label text-quiet focus-ring hover:text-brand cursor-pointer transition-colors"
            >
              {t('remove')}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Addresses() {
  const { t } = useAppTranslation('shop');
  const { data: addresses = [], isPending } = useAddressesQuery();
  const { mutate: remove } = useRemoveAddressMutation();
  const [edited, setEdited] = useState<AddressForReadDto | 'new' | null>(null);

  return (
    <section aria-labelledby="addresses-title">
      <div className="flex items-center justify-between gap-4">
        <h2 id="addresses-title" className="type-h6">
          {t('addresses.title')}
        </h2>
        <Conditional.If condition={!edited}>
          <button type="button" onClick={() => setEdited('new')} className="type-button text-rust focus-ring cursor-pointer">
            {t('addresses.add')}
          </button>
        </Conditional.If>
      </div>
      <Given value={edited}>
        {(one) => (
          <AddressForm
            key={one === 'new' ? one : one.id}
            id={one === 'new' ? null : one.id}
            start={one === 'new' ? EMPTY : one}
            onDone={() => setEdited(null)}
          />
        )}
      </Given>
      <Conditional.If condition={!isPending && !addresses.length && !edited}>
        <p className="type-body text-quiet mt-3">{t('addresses.none')}</p>
      </Conditional.If>
      <ul className="tablet:grid-cols-2 mt-6 grid gap-5">
        {addresses.map((one) => (
          <li key={one.id} className="rounded-panel flex flex-col bg-white p-6 ring-1 ring-black/8">
            <h3 className="type-body-strong">
              <bdi>{one.label}</bdi>
            </h3>
            <address className="type-body text-quiet mt-1 mb-5 not-italic">
              <bdi className="block">{one.name}</bdi>
              <bdi className="block">{one.address}</bdi>
              <bdi className="block">
                {one.zip} {one.city}, {one.country}
              </bdi>
            </address>
            <div className="type-label mt-auto flex gap-5">
              <button type="button" onClick={() => setEdited(one)} className="focus-ring hover:text-brand cursor-pointer transition-colors">
                {t('edit')}
                <span className="sr-only"> {one.label}</span>
              </button>
              <button
                type="button"
                onClick={() => remove(one.id)}
                className="text-quiet focus-ring hover:text-danger cursor-pointer transition-colors"
              >
                {t('remove')}
                <span className="sr-only"> {one.label}</span>
              </button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

function AddressForm({ id, start, onDone }: { id: string | null; start: AddressForWriteDto; onDone: () => void }) {
  const { t } = useAppTranslation('shop');
  const { mutateAsync: save, isPending, isError } = useSaveAddressMutation();
  const [values, setValues] = useState<AddressForWriteDto>(
    () => Object.fromEntries(FIELDS.map((field) => [field, start[field]])) as AddressForWriteDto,
  );
  const [isTried, setIsTried] = useState(false);

  const problemOf = (field: (typeof FIELDS)[number]) => {
    if (!isTried) return undefined;
    if (!values[field].trim()) return t('required');
    return field === 'phone' && !/^\+?[\d\s().-]{5,}$/.test(values.phone) ? t('wrong') : undefined;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsTried(true);
    if (FIELDS.some((field) => !values[field].trim()) || !/^\+?[\d\s().-]{5,}$/.test(values.phone)) return;
    try {
      await save({ id, ...values });
      onDone();
    } catch {
      // The form says so, from the mutation's own state.
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="bg-mist rounded-panel count-in tablet:grid-cols-2 mt-6 grid gap-4 p-6">
      {FIELDS.map((field) => (
        <Field
          key={field}
          label={t(`addresses.fields.${field}`)}
          value={values[field]}
          maxLength={LONGEST[field]}
          error={problemOf(field)}
          dir={field === 'phone' || field === 'zip' ? 'ltr' : undefined}
          onChange={(event) => setValues({ ...values, [field]: event.target.value })}
          className={field === 'address' ? 'tablet:col-span-2' : undefined}
        />
      ))}
      <div className="tablet:col-span-2 flex items-center gap-3">
        <button type="submit" disabled={isPending} className={storeButton()}>
          {t('keep')}
        </button>
        <button type="button" onClick={onDone} className="type-button focus-ring hover:text-brand cursor-pointer px-3 py-3">
          {t('cancel')}
        </button>
        <Conditional.If condition={isError}>
          <p role="alert" className="type-body text-danger">
            {t('notSent')}
          </p>
        </Conditional.If>
      </div>
    </form>
  );
}

export default AccountPage;
