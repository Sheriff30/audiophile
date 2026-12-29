import { useState } from 'react';
import { useNavigate } from 'react-router';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { Conditional } from '@components/utils';

import { KitLink, mostPoints, toTotals, useCart } from '@contexts';
import { usePlaceOrderMutation } from '@hooks/mutations';
import { useAddressesQuery, usePointsQuery, useShelf } from '@hooks/queries';
import { useAppTranslation, useAuth, useProductTexts } from '@hooks/shared';

import { toRefusal } from '@api/handlers/orders';

import type { CartLine, Coupon, ProductSlug } from '@app-types';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import {
  CheckoutField,
  type CheckoutForm,
  type CheckoutMessages,
  checkoutSchema,
  CouponBox,
  DeliveryOptions,
  OrderDialog,
  OrderSummary,
  PaymentOption,
  PointsBox,
  SHOWROOM,
} from '@views/checkout';
import { storeButton } from '@views/store';
import { GoBack } from '@views/store/GoBack';

const EMPTY: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  method: 'standard',
  address: '',
  zip: '',
  city: '',
  country: '',
  wrap: false,
  note: '',
  payment: 'e-money',
  number: '',
  pin: '',
};

const PAIR = 'grid gap-6 tablet:grid-cols-2 tablet:gap-x-4';

function CheckoutPage() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('store');
  const { t: tShop } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { currentUser, isAuthed } = useAuth();
  const { nowOf } = useShelf();
  const { lines, clear } = useCart();
  const { data: entries = [] } = usePointsQuery();
  const { data: addresses = [] } = useAddressesQuery();
  const { mutateAsync: placeOrder, error } = usePlaceOrderMutation();

  const form = useForm<CheckoutForm>({
    defaultValues: { ...EMPTY, name: currentUser?.name ?? '', email: currentUser?.email ?? '' },
    resolver: zodResolver(checkoutSchema(t('checkout.errors', { returnObjects: true }) as unknown as CheckoutMessages)),
    mode: 'onTouched',
  });
  const [payment, method, isWrapped] = useWatch({ control: form.control, name: ['payment', 'method', 'wrap'] });
  const isCash = payment === 'cash';
  const isCollected = method === 'collect';

  // One id per visit, so pressing the button again after a lost answer can't order twice.
  const [orderId] = useState(() => crypto.randomUUID());
  const [done, setDone] = useState<{ lines: CartLine[]; total: number; number: number } | null>(null);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [isUsingPoints, setIsUsingPoints] = useState(false);

  const priceOf = (slug: ProductSlug) => nowOf(slug).price;
  const balance = entries.reduce((sum, { amount }) => sum + amount, 0);
  const beforePoints = toTotals(lines, { method, coupon, isWrapped }, priceOf);
  const goods = beforePoints.subtotal - beforePoints.discount;
  const points = isUsingPoints ? mostPoints(balance, goods) : 0;
  const totals = toTotals(lines, { method, coupon, isWrapped, points }, priceOf);

  const refusal = toRefusal(error);
  const [missing, missingColour] = refusal?.reason === 'stock' ? refusal.hint.split('/') : [];
  const problem = refusal
    ? tShop(`refused.${refusal.reason}`, {
        name: missing ? textsOf(missing as ProductSlug).name : '',
        colour: missingColour ? tShop(`colours.${missingColour}`) : '',
      })
    : t('checkout.failed');

  const handleSubmit = form.handleSubmit(async ({ number: _number, pin: _pin, ...details }) => {
    try {
      const { total, number } = await placeOrder({
        id: orderId,
        ...details,
        ...(isCollected ? SHOWROOM : {}),
        // One that no longer fits the cart takes nothing off, so it isn't sent.
        coupon: totals.discount || coupon?.kind === 'delivery' ? (coupon?.code ?? null) : null,
        points,
        expected: totals.total,
        items: lines,
      });
      window.scrollTo(0, 0);
      setDone({ lines, total, number });
      clear();
    } catch {
      // The page says so, from the mutation's own state.
    }
  });
  const handleAddress = (id: string) => {
    const address = addresses.find((one) => one.id === id);
    if (!address) return;
    for (const field of ['name', 'phone', 'address', 'zip', 'city', 'country'] as const) {
      form.setValue(field, address[field], { shouldValidate: form.formState.isSubmitted });
    }
  };
  const handleHome = () => navigate(FULL_ROUTES_PATH.HOME.INDEX, { replace: true });

  const isEmpty = !lines.length && !done;

  return (
    <div className="desktop:bg-mist desktop:pb-35.25 tablet:pb-29 overflow-hidden pb-24.25">
      <div className="store-column">
        <GoBack />

        <Conditional.If condition={isEmpty}>
          <div className="rounded-panel tablet:mt-9.5 mt-6 flex flex-col items-center gap-8 bg-white px-6 py-24 text-center">
            <h1 className="type-h3">{t('checkout.title')}</h1>
            <p className="type-body text-fg-muted">{t('checkout.empty')}</p>
            <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} className={storeButton()}>
              {t('cart.keepLooking')}
            </KitLink>
          </div>
        </Conditional.If>

        <Conditional.If condition={!isEmpty}>
          <FormProvider {...form}>
            <form
              noValidate
              onSubmit={handleSubmit}
              className="desktop:flex-row desktop:items-start desktop:gap-7.5 desktop:mt-9.5 mt-6 flex flex-col gap-8"
            >
              <div className="rounded-panel desktop:px-12 desktop:pt-13.5 desktop:pb-12 tablet:px-6.75 tablet:pt-11.25 tablet:pb-6.75 grow bg-white px-5.75 pt-6 pb-7.75">
                <h1 className="type-h4 tablet:type-h3">{t('checkout.title')}</h1>

                <h2 className="type-subtitle text-brand tablet:mt-10.25 mt-8">{t('checkout.billing')}</h2>
                <div className={`${PAIR} mt-4`}>
                  <CheckoutField name="name" label={t('checkout.name')} placeholder="Alexei Ward" autoComplete="name" />
                  <CheckoutField
                    name="email"
                    label={t('checkout.email')}
                    placeholder="alexei@mail.com"
                    type="email"
                    autoComplete="email"
                    dir="ltr"
                  />
                  <CheckoutField
                    name="phone"
                    label={t('checkout.phone')}
                    placeholder="+1 202-555-0136"
                    type="tel"
                    autoComplete="tel"
                    dir="ltr"
                  />
                </div>

                <h2 className="type-subtitle text-brand tablet:mt-13.25 mt-8">{t('checkout.shipping')}</h2>
                <Conditional.If condition={addresses.length > 0 && !isCollected}>
                  <label className="mt-4 flex flex-col gap-2.25">
                    <span className="type-label">{tShop('addresses.pick')}</span>
                    <select
                      defaultValue=""
                      onChange={(event) => handleAddress(event.target.value)}
                      className="type-field rounded-panel border-border hover:border-brand focus:border-brand h-14 cursor-pointer border bg-white px-5 transition-colors outline-none"
                    >
                      <option value="">{tShop('addresses.another')}</option>
                      {addresses.map(({ id, label, address }) => (
                        <option key={id} value={id}>
                          {label}: {address}
                        </option>
                      ))}
                    </select>
                  </label>
                </Conditional.If>
                <Conditional.If condition={isCollected}>
                  <p className="type-body bg-mist rounded-panel mt-4 p-5">
                    {tShop('delivery.collect.where')} <bdi>{Object.values(SHOWROOM).join(', ')}</bdi>
                  </p>
                </Conditional.If>
                <div className={cn(PAIR, 'mt-4', isCollected && 'hidden')}>
                  <CheckoutField
                    name="address"
                    label={t('checkout.address')}
                    placeholder="1137 Williams Avenue"
                    autoComplete="street-address"
                    className="tablet:col-span-2"
                  />
                  <CheckoutField name="zip" label={t('checkout.zip')} placeholder="10001" autoComplete="postal-code" dir="ltr" />
                  <CheckoutField name="city" label={t('checkout.city')} placeholder="New York" autoComplete="address-level2" />
                  <CheckoutField name="country" label={t('checkout.country')} placeholder="United States" autoComplete="country-name" />
                </div>

                <h2 className="type-subtitle text-brand tablet:mt-13.25 mt-8 mb-4">{tShop('delivery.title')}</h2>
                <DeliveryOptions />
                <label className="type-body mt-6 flex cursor-pointer items-center gap-3">
                  <input type="checkbox" {...form.register('wrap')} className="accent-brand size-4 shrink-0" />
                  {tShop('wrap.add')}
                </label>
                <Conditional.If condition={isWrapped}>
                  <CheckoutField name="note" label={tShop('wrap.note')} maxLength={200} className="count-in mt-4" />
                </Conditional.If>

                <h2 className="type-subtitle text-brand tablet:mt-15.25 mt-8">{t('checkout.payment')}</h2>
                <fieldset className={`${PAIR} mt-4 gap-4.25`}>
                  <legend className="type-label tablet:float-start tablet:mb-0 mb-4.25">{t('checkout.method')}</legend>
                  <div className="tablet:col-start-2 flex flex-col gap-4">
                    <PaymentOption value="e-money" label={t('checkout.eMoney')} />
                    <PaymentOption value="cash" label={t('checkout.cash')} />
                  </div>
                </fieldset>

                <Conditional>
                  <Conditional.If condition={isCash}>
                    <div className="count-in mt-7.5 flex items-center gap-8">
                      <img src="/assets/checkout/icon-cash-on-delivery.svg" alt="" width="48" height="48" />
                      <p className="type-body text-fg-muted">{t('checkout.cashText')}</p>
                    </div>
                  </Conditional.If>
                  <Conditional.Else>
                    <div className={`${PAIR} count-in tablet:mt-6 mt-8`}>
                      <CheckoutField
                        name="number"
                        label={t('checkout.number')}
                        placeholder="238521993"
                        inputMode="numeric"
                        autoComplete="off"
                        dir="ltr"
                      />
                      <CheckoutField
                        name="pin"
                        label={t('checkout.pin')}
                        placeholder="6891"
                        inputMode="numeric"
                        autoComplete="off"
                        dir="ltr"
                      />
                    </div>
                  </Conditional.Else>
                </Conditional>

                <Conditional.If condition={!!error}>
                  <p role="alert" className="type-body text-danger mt-8">
                    {problem}
                  </p>
                </Conditional.If>
              </div>

              <OrderSummary
                lines={done?.lines ?? lines}
                totals={totals}
                priceOf={priceOf}
                isSending={form.formState.isSubmitting}
                isCash={isCash}
              >
                <CouponBox coupon={coupon} lines={lines} priceOf={priceOf} onChange={setCoupon} />
                <PointsBox balance={balance} goods={goods} isOn={isUsingPoints} onChange={setIsUsingPoints} />
              </OrderSummary>
            </form>
          </FormProvider>
        </Conditional.If>
      </div>

      <OrderDialog
        order={done}
        href={isAuthed ? `${FULL_ROUTES_PATH.STORE.ORDERS}/${done?.number}` : `${FULL_ROUTES_PATH.STORE.TRACK}?number=${done?.number}`}
        onHome={handleHome}
      />
    </div>
  );
}

export default CheckoutPage;
