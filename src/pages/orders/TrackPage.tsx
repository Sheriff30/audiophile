import { type FormEvent, useState } from 'react';
import { useSearchParams } from 'react-router';

import { Conditional } from '@components/utils';

import { useTrackOrderMutation } from '@hooks/mutations';
import { useAppTranslation } from '@hooks/shared';

import type { OrderForReadDto } from '@app-types';

import { toLatinDigits } from '@utils';
import { OrderDetail } from '@views/orders';
import { Field, Given, storeButton } from '@views/store';

/** Follows an order bought without an account: its number and the e-mail it was placed with open it. */
function TrackPage() {
  const { t } = useAppTranslation('shop');
  const [params] = useSearchParams();
  const { mutateAsync: track, isPending, isError } = useTrackOrderMutation();
  const [number, setNumber] = useState(params.get('number') ?? '');
  const [email, setEmail] = useState('');
  const [found, setFound] = useState<OrderForReadDto | null>(null);
  const [isMissing, setIsMissing] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const digits = Number(toLatinDigits(number).replaceAll(/\D/g, ''));
    if (!digits || !email.trim()) return;
    try {
      const order = await track({ number: digits, email });
      setFound(order);
      setIsMissing(!order);
    } catch {
      // The page says so, from the mutation's own state.
    }
  };

  return (
    <div className="store-column tablet:py-20 py-10">
      <Conditional.If condition={!found}>
        <div className="mx-auto max-w-md">
          <h1 className="type-h3">{t('track.title')}</h1>
          <p className="type-body text-quiet mt-3">{t('track.text')}</p>
          <form onSubmit={handleSubmit} className="mt-8 grid gap-5">
            <Field
              label={t('track.number')}
              value={number}
              inputMode="numeric"
              dir="ltr"
              required
              placeholder="1001"
              onChange={(event) => setNumber(event.target.value)}
            />
            <Field
              label={t('track.email')}
              type="email"
              value={email}
              dir="ltr"
              required
              autoComplete="email"
              onChange={(event) => setEmail(event.target.value)}
            />
            <button type="submit" disabled={isPending} className={storeButton()}>
              {t('track.find')}
            </button>
            <p role="alert" className="type-body text-danger empty:hidden">
              {isError ? t('notSent') : isMissing ? t('track.none') : ''}
            </p>
          </form>
        </div>
      </Conditional.If>
      <Given value={found}>{(order) => <OrderDetail order={order} email={email} onChange={setFound} />}</Given>
    </div>
  );
}

export default TrackPage;
