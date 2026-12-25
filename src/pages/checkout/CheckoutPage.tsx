import { useState } from 'react';
import { useNavigate } from 'react-router';

import { zodResolver } from '@hookform/resolvers/zod';
import { FormProvider, useForm, useWatch } from 'react-hook-form';

import { Conditional } from '@components/utils';

import { KitLink, useCart } from '@contexts';
import { usePlaceOrderMutation } from '@hooks/mutations';
import { useAppTranslation } from '@hooks/shared';

import type { CartLine } from '@app-types';

import { FULL_ROUTES_PATH } from '@routes';
import {
  CheckoutField,
  type CheckoutForm,
  type CheckoutMessages,
  checkoutSchema,
  OrderDialog,
  OrderSummary,
  PaymentOption,
} from '@views/checkout';
import { storeButton } from '@views/store';
import { GoBack } from '@views/store/GoBack';

const EMPTY: CheckoutForm = {
  name: '',
  email: '',
  phone: '',
  address: '',
  zip: '',
  city: '',
  country: '',
  payment: 'e-money',
  number: '',
  pin: '',
};

const PAIR = 'grid gap-6 tablet:grid-cols-2 tablet:gap-x-4';

function CheckoutPage() {
  const navigate = useNavigate();
  const { t } = useAppTranslation('store');
  const { lines, clear } = useCart();
  const { mutateAsync: placeOrder, isError } = usePlaceOrderMutation();

  const form = useForm<CheckoutForm>({
    defaultValues: EMPTY,
    resolver: zodResolver(checkoutSchema(t('checkout.errors', { returnObjects: true }) as unknown as CheckoutMessages)),
    mode: 'onTouched',
  });
  const isCash = useWatch({ control: form.control, name: 'payment' }) === 'cash';

  // One id per visit, so pressing the button again after a lost answer can't order twice.
  const [orderId] = useState(() => crypto.randomUUID());
  const [done, setDone] = useState<{ lines: CartLine[]; total: number } | null>(null);

  const handleSubmit = form.handleSubmit(async ({ number: _number, pin: _pin, ...details }) => {
    try {
      const { total } = await placeOrder({ id: orderId, ...details, items: lines });
      window.scrollTo(0, 0);
      setDone({ lines, total });
      clear();
    } catch {
      // The page says so, from the mutation's own state.
    }
  });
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
                <div className={`${PAIR} mt-4`}>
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

                <Conditional.If condition={isError}>
                  <p role="alert" className="type-body text-danger mt-8">
                    {t('checkout.failed')}
                  </p>
                </Conditional.If>
              </div>

              <OrderSummary lines={done?.lines ?? lines} isSending={form.formState.isSubmitting} isCash={isCash} />
            </form>
          </FormProvider>
        </Conditional.If>
      </div>

      <OrderDialog order={done} onHome={handleHome} />
    </div>
  );
}

export default CheckoutPage;
