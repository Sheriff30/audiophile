import { type FC, type FormEvent, useState } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation } from '@hooks/shared';

import type { Category, OfficeAction, OfficeCouponDto, OfficeData } from '@app-types';

import { cn, toLatinDigits } from '@utils';
import { CATEGORIES } from '@views/shop';
import { Field, formatPrice } from '@views/store';

import { officeButton, Panel, State, TABLE } from './parts';

const KINDS = ['percent', 'amount', 'delivery'] as const;
const toNumber = (text: string) => Number.parseInt(toLatinDigits(text), 10) || 0;

type CouponsProps = { data: OfficeData; act: (action: OfficeAction) => Promise<boolean> };

/** The codes the shop takes: made here, and turned on and off. */
export const Coupons: FC<CouponsProps> = ({ data, act }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');

  const worthOf = ({ kind, value }: OfficeCouponDto) =>
    kind === 'percent' ? `${value}%` : kind === 'amount' ? formatPrice(value) : t('coupons.kinds.delivery');
  const handleToggle = ({ uses: _uses, ...coupon }: OfficeCouponDto) =>
    void act({ type: 'coupon', coupon: { ...coupon, isOn: !coupon.isOn } });

  return (
    <div className="desktop:grid-cols-[1fr_22rem] grid items-start gap-6">
      <Panel aria-labelledby="coupons-title">
        <h2 id="coupons-title" className="type-h6">
          {t('tabs.coupons')}
        </h2>
        <div className="relative mt-4 overflow-x-auto">
          <table className={cn(TABLE, 'min-w-130')}>
            <thead>
              <tr>
                {['code', 'worth', 'needs', 'uses', 'state'].map((key) => (
                  <th key={key} scope="col">
                    {t(`coupons.columns.${key}`)}
                  </th>
                ))}
                <th scope="col">
                  <span className="sr-only">{t('coupons.turn')}</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data.coupons.map((coupon) => (
                <tr key={coupon.code}>
                  <td className="font-bold">
                    <bdi>{coupon.code}</bdi>
                  </td>
                  <td>
                    <bdi>{worthOf(coupon)}</bdi>
                  </td>
                  <td>
                    {[
                      coupon.category && tShop(`categories.${coupon.category}`),
                      coupon.minimum ? t('coupons.from', { price: formatPrice(coupon.minimum) }) : '',
                    ]
                      .filter(Boolean)
                      .join(tShop('and')) || t('coupons.anything')}
                  </td>
                  <td>{coupon.uses}</td>
                  <td>
                    <State tone={coupon.isOn ? 'good' : 'bad'}>{t(coupon.isOn ? 'coupons.on' : 'coupons.off')}</State>
                  </td>
                  <td className="text-end">
                    <button type="button" onClick={() => handleToggle(coupon)} className={officeButton()}>
                      {t(coupon.isOn ? 'coupons.turnOff' : 'coupons.turnOn')}
                      <span className="sr-only"> {coupon.code}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <NewCoupon taken={data.coupons.map(({ code }) => code)} act={act} />
    </div>
  );
};

const NewCoupon: FC<{ taken: string[]; act: CouponsProps['act'] }> = ({ taken, act }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');
  const [code, setCode] = useState('');
  const [kind, setKind] = useState<(typeof KINDS)[number]>('percent');
  const [value, setValue] = useState('10');
  const [minimum, setMinimum] = useState('0');
  const [category, setCategory] = useState<Category | ''>('');
  const [isTried, setIsTried] = useState(false);

  const codeProblem = !/^[A-Z0-9]{3,20}$/.test(code) ? t('coupons.badCode') : taken.includes(code) ? t('coupons.taken') : undefined;
  const amount = toNumber(value);
  const valueProblem = kind !== 'delivery' && (amount < 1 || (kind === 'percent' && amount > 90)) ? t('coupons.badValue') : undefined;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsTried(true);
    if (codeProblem || valueProblem) return;
    const coupon = {
      code,
      kind,
      value: kind === 'delivery' ? 0 : amount,
      minimum: toNumber(minimum),
      category: category || null,
      isOn: true,
    };
    if (await act({ type: 'coupon', coupon })) {
      setCode('');
      setIsTried(false);
    }
  };

  return (
    <Panel aria-labelledby="new-title">
      <h2 id="new-title" className="type-body-strong">
        {t('coupons.new')}
      </h2>
      <form noValidate onSubmit={handleSubmit} className="mt-4 grid gap-4">
        <Field
          label={t('coupons.columns.code')}
          value={code}
          dir="ltr"
          maxLength={20}
          error={isTried ? codeProblem : undefined}
          onChange={(event) => setCode(event.target.value.toUpperCase().trim())}
        />
        <Field as="select" label={t('coupons.kind')} value={kind} onChange={(event) => setKind(event.target.value as typeof kind)}>
          {KINDS.map((name) => (
            <option key={name} value={name}>
              {t(`coupons.kinds.${name}`)}
            </option>
          ))}
        </Field>
        <Conditional.If condition={kind !== 'delivery'}>
          <Field
            label={t(kind === 'percent' ? 'coupons.percent' : 'coupons.dollars')}
            value={value}
            inputMode="numeric"
            dir="ltr"
            error={isTried ? valueProblem : undefined}
            onChange={(event) => setValue(event.target.value)}
          />
        </Conditional.If>
        <Field
          label={t('coupons.minimum')}
          value={minimum}
          inputMode="numeric"
          dir="ltr"
          onChange={(event) => setMinimum(event.target.value)}
        />
        <Field
          as="select"
          label={t('coupons.category')}
          value={category}
          onChange={(event) => setCategory(event.target.value as Category | '')}
        >
          <option value="">{t('coupons.anything')}</option>
          {CATEGORIES.map((name) => (
            <option key={name} value={name}>
              {tShop(`categories.${name}`)}
            </option>
          ))}
        </Field>
        <button type="submit" className={officeButton({ tone: 'main', className: 'h-11' })}>
          {t('coupons.make')}
        </button>
      </form>
    </Panel>
  );
};
