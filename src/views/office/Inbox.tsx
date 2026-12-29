import { type FC, type FormEvent, useState } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation, useDate, useProductTexts } from '@hooks/shared';

import type { OfficeAction, OfficeData, QuestionForReadDto, ReturnState } from '@app-types';

import { Field, formatPrice, Given, Stars, thumbOf } from '@views/store';

import { Nothing, officeButton, Panel, State, type Tone } from './parts';

type InboxProps = { data: OfficeData; act: (action: OfficeAction) => Promise<boolean> };

/** Reviews to read before they are shown, and the ones shown already. */
export const ReviewsBox: FC<InboxProps> = ({ data, act }) => {
  const { t } = useAppTranslation('office');
  const { toDate } = useDate();
  const textsOf = useProductTexts();
  const rank = { waiting: 0, shown: 1, hidden: 2 };
  const reviews = data.reviews.toSorted((a, b) => rank[a.state] - rank[b.state]);
  const tones = { waiting: 'wait', shown: 'good', hidden: 'bad' } as const;

  return (
    <Panel aria-labelledby="reviews-title">
      <h2 id="reviews-title" className="type-h6">
        {t('tabs.reviews')}
      </h2>
      <Conditional.If condition={!reviews.length}>
        <Nothing>{t('reviews.none')}</Nothing>
      </Conditional.If>
      <ul className="mt-3">
        {reviews.map(({ id, slug, author, stars, title, body, lang, state, createdAt }) => (
          <li key={id} className="tablet:flex-row flex flex-col gap-4 border-t border-black/8 py-5 first:border-t-0">
            <img src={thumbOf(slug)} alt="" width="48" height="48" loading="lazy" className="rounded-panel bg-mist size-12 object-cover" />
            <div className="min-w-0 grow">
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                <bdi className="font-bold">{textsOf(slug).card}</bdi>
                <Stars value={stars} />
                <span className="text-quiet">
                  <bdi>{author}</bdi>, {toDate(createdAt)}
                </span>
              </div>
              <div lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
                <p className="mt-2 font-bold">{title}</p>
                <p className="type-body text-quiet">{body}</p>
              </div>
            </div>
            <div className="flex shrink-0 items-start gap-2">
              <State tone={tones[state]}>{t(`reviews.${state}`)}</State>
              <Conditional.If condition={state !== 'shown'}>
                <button
                  type="button"
                  onClick={() => act({ type: 'review', id, state: 'shown' })}
                  className={officeButton({ tone: 'main' })}
                >
                  {t('reviews.show')}
                </button>
              </Conditional.If>
              <Conditional.If condition={state !== 'hidden'}>
                <button
                  type="button"
                  onClick={() => act({ type: 'review', id, state: 'hidden' })}
                  className={officeButton({ tone: 'danger' })}
                >
                  {t('reviews.hide')}
                </button>
              </Conditional.If>
            </div>
          </li>
        ))}
      </ul>
    </Panel>
  );
};

/** Questions, the unanswered ones first. */
export const QuestionsBox: FC<InboxProps> = ({ data, act }) => {
  const { t } = useAppTranslation('office');
  const questions = data.questions.toSorted((a, b) => Number(!!a.answer) - Number(!!b.answer));

  return (
    <Panel aria-labelledby="questions-title">
      <h2 id="questions-title" className="type-h6">
        {t('tabs.questions')}
      </h2>
      <Conditional.If condition={!questions.length}>
        <Nothing>{t('questions.none')}</Nothing>
      </Conditional.If>
      <ul className="mt-3">
        {questions.map((question) => (
          <li key={question.id} className="border-t border-black/8 py-5 first:border-t-0">
            <QuestionRow question={question} act={act} />
          </li>
        ))}
      </ul>
    </Panel>
  );
};

const QuestionRow: FC<{ question: QuestionForReadDto; act: InboxProps['act'] }> = ({
  question: { id, slug, author, body, lang, answer },
  act,
}) => {
  const { t } = useAppTranslation('office');
  const textsOf = useProductTexts();
  const [text, setText] = useState(answer ?? '');
  const [isEditing, setIsEditing] = useState(!answer);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (text.trim() && (await act({ type: 'answer', id, answer: text }))) setIsEditing(false);
  };

  return (
    <div className="grid gap-3">
      <p className="text-sm">
        <bdi className="font-bold">{textsOf(slug).card}</bdi>{' '}
        <span className="text-quiet">
          <bdi>{author}</bdi>
        </span>
      </p>
      <p lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'} className="type-body-strong">
        {body}
      </p>
      <Conditional>
        <Conditional.If condition={isEditing}>
          <form onSubmit={handleSubmit} className="grid max-w-2xl justify-items-start gap-3">
            <Field
              as="textarea"
              label={t('questions.answer')}
              value={text}
              maxLength={1000}
              dir="auto"
              onChange={(event) => setText(event.target.value)}
              className="w-full"
            />
            <button type="submit" disabled={!text.trim()} className={officeButton({ tone: 'main' })}>
              {t('questions.send')}
            </button>
          </form>
        </Conditional.If>
        <Conditional.Else>
          <div className="flex items-start justify-between gap-4">
            <p dir="auto" className="type-body text-quiet border-brand border-s-2 ps-4">
              {answer}
            </p>
            <button type="button" onClick={() => setIsEditing(true)} className={officeButton()}>
              {t('questions.edit')}
            </button>
          </div>
        </Conditional.Else>
      </Conditional>
    </div>
  );
};

const RETURN_TONE: Record<ReturnState, Tone> = { asked: 'wait', approved: 'going', refunded: 'good', refused: 'bad' };
const RETURN_STEPS: Partial<Record<ReturnState, ReturnState[]>> = { asked: ['approved', 'refused'], approved: ['refunded'] };

/** What people want to send back: said yes to, waited for, then paid back. */
export const ReturnsBox: FC<InboxProps> = ({ data, act }) => {
  const { t } = useAppTranslation('office');
  const { t: tShop } = useAppTranslation('shop');
  const textsOf = useProductTexts();

  return (
    <Panel aria-labelledby="returns-title">
      <h2 id="returns-title" className="type-h6">
        {t('tabs.returns')}
      </h2>
      <Conditional.If condition={!data.returns.length}>
        <Nothing>{t('returns.none')}</Nothing>
      </Conditional.If>
      <ul className="mt-3">
        {data.returns.map(({ id, orderId, slug, colour, quantity, reason, note, state }) => {
          const order = data.orders.find((one) => one.id === orderId);
          const price = order?.items.find((item) => item.slug === slug && item.colour === colour)?.price ?? 0;
          return (
            <li key={id} className="flex flex-wrap items-center gap-4 border-t border-black/8 py-5 first:border-t-0">
              <img
                src={thumbOf(slug, colour)}
                alt=""
                width="48"
                height="48"
                loading="lazy"
                className="rounded-panel bg-mist size-12 object-cover"
              />
              <div className="min-w-0 grow basis-60">
                <p className="font-bold">
                  <bdi>{textsOf(slug).card}</bdi> <bdi className="text-quiet">x{quantity}</bdi>
                </p>
                <p className="text-quiet text-sm">
                  {t('returns.from', { number: order?.number ?? '', name: order?.name ?? '' })} {tShop(`returns.reasons.${reason}`)}
                </p>
                <Given value={note}>
                  {(text) => (
                    <p dir="auto" className="mt-1 text-sm">
                      {text}
                    </p>
                  )}
                </Given>
              </div>
              <State tone={RETURN_TONE[state]}>{t(`returns.${state}`)}</State>
              <div className="flex gap-2">
                {(RETURN_STEPS[state] ?? []).map((next) => (
                  <button
                    key={next}
                    type="button"
                    onClick={() => act({ type: 'return', id, state: next })}
                    className={officeButton({ tone: next === 'refused' ? 'danger' : 'main' })}
                  >
                    {t(`returns.do.${next}`, { price: formatPrice(price * quantity) })}
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </Panel>
  );
};
