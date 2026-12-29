import { type FC, type FormEvent, useState } from 'react';
import { useLocation } from 'react-router';

import { Spinner } from '@components/ui';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useVoteMutation, useWriteReviewMutation } from '@hooks/mutations';
import { useMyVotesQuery, useReviewsQuery } from '@hooks/queries';
import { useAppTranslation, useAuth, useDate } from '@hooks/shared';

import type { ProductSlug, ReviewForReadDto } from '@app-types';

import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { Field, Given, Stars, storeButton } from '@views/store';

import { BadgeCheck, Star, ThumbsUp } from 'lucide-react';

const FIVE = [5, 4, 3, 2, 1];
const AT_FIRST = 4;
const ORDERS = {
  helpful: (a: ReviewForReadDto, b: ReviewForReadDto) => b.helpful - a.helpful || Date.parse(b.createdAt) - Date.parse(a.createdAt),
  latest: (a: ReviewForReadDto, b: ReviewForReadDto) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  worst: (a: ReviewForReadDto, b: ReviewForReadDto) => a.stars - b.stars || Date.parse(b.createdAt) - Date.parse(a.createdAt),
} as const;
type Order = keyof typeof ORDERS;

/** What people thought of it: the spread of stars, each review, and a place to write one. */
export const Reviews: FC<{ slug: ProductSlug }> = ({ slug }) => {
  const { t } = useAppTranslation('shop');
  const { isAuthed } = useAuth();
  const { pathname } = useLocation();
  const { data: reviews, isPending, isError } = useReviewsQuery(slug);

  const [stars, setStars] = useState<number | null>(null);
  const [order, setOrder] = useState<Order>('helpful');
  const [isLong, setIsLong] = useState(false);
  const [isWriting, setIsWriting] = useState(false);

  const shown = reviews?.filter(({ state }) => state === 'shown') ?? [];
  const mine = reviews?.find(({ isMine }) => isMine);
  const average = shown.length ? Math.round((shown.reduce((sum, review) => sum + review.stars, 0) / shown.length) * 10) / 10 : 0;
  const picked = shown.filter((review) => stars === null || review.stars === stars).toSorted(ORDERS[order]);
  const hasSamples = shown.some(({ isSample }) => isSample);

  return (
    <section id="reviews" aria-labelledby="reviews-title" className="scroll-mt-8">
      <h2 id="reviews-title" className="type-h3">
        {t('reviews.title')}
      </h2>
      <Conditional.If condition={isPending}>
        <Spinner size="lg" className="mx-auto my-16" />
      </Conditional.If>
      <Conditional.If condition={isError}>
        <p role="alert" className="type-body text-danger mt-8">
          {t('reviews.failed')}
        </p>
      </Conditional.If>

      <Conditional.If condition={!!reviews}>
        <div className="desktop:grid-cols-[17rem_1fr] desktop:gap-20 mt-8 grid gap-12">
          <div>
            <p className="flex items-center gap-4">
              <bdi className="text-5xl font-bold">{average.toFixed(1)}</bdi>
              <span>
                <Stars value={average} size="md" />
                <span className="text-quiet mt-1 block text-sm font-medium">{t('reviews.count', { count: shown.length })}</span>
              </span>
            </p>
            <ul className="mt-6 flex flex-col gap-1">
              {FIVE.map((value) => {
                const count = shown.filter((review) => review.stars === value).length;
                return (
                  <li key={value}>
                    <button
                      type="button"
                      aria-pressed={stars === value}
                      aria-label={t('reviews.only', { value, count })}
                      disabled={!count}
                      onClick={() => setStars(stars === value ? null : value)}
                      className={cn(
                        'focus-ring rounded-panel flex w-full cursor-pointer items-center gap-3 px-2 py-1.5 text-sm font-bold transition-colors disabled:cursor-default disabled:opacity-40',
                        stars === value ? 'bg-mist' : 'enabled:hover:bg-mist',
                      )}
                    >
                      <bdi className="w-2">{value}</bdi>
                      <span className="h-1.5 grow overflow-hidden rounded-full bg-black/8">
                        <span
                          className="bg-brand block h-full rounded-full"
                          style={{ width: `${shown.length ? (count / shown.length) * 100 : 0}%` }}
                        />
                      </span>
                      <bdi className="text-quiet w-4 text-end">{count}</bdi>
                    </button>
                  </li>
                );
              })}
            </ul>
            <Conditional>
              <Conditional.If condition={isAuthed}>
                <button
                  type="button"
                  onClick={() => setIsWriting(!isWriting)}
                  aria-expanded={isWriting}
                  className={storeButton({ tone: 'outline', className: 'mt-6 w-full' })}
                >
                  {t(mine ? 'reviews.change' : 'reviews.write')}
                </button>
              </Conditional.If>
              <Conditional.Else>
                <KitLink
                  href={`${FULL_ROUTES_PATH.AUTH.LOGIN}?next=${encodeURIComponent(`${pathname}#reviews`)}`}
                  className={storeButton({ tone: 'outline', className: 'mt-6 w-full' })}
                >
                  {t('reviews.signIn')}
                </KitLink>
              </Conditional.Else>
            </Conditional>
          </div>

          <div>
            <Conditional.If condition={isWriting}>
              <ReviewForm key={mine?.id} slug={slug} mine={mine} onDone={() => setIsWriting(false)} />
            </Conditional.If>
            <Conditional.If condition={mine?.state === 'waiting'}>
              <p role="status" className="type-body bg-mist rounded-panel mb-8 p-5">
                {t('reviews.waiting')}
              </p>
            </Conditional.If>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-quiet max-w-md text-sm leading-5">{hasSamples ? t('reviews.samples') : ''}</p>
              <label className="type-label flex items-center gap-2">
                <span className="sr-only">{t('sort.title')}</span>
                <select
                  value={order}
                  onChange={(event) => setOrder(event.target.value as Order)}
                  className="focus-ring cursor-pointer bg-transparent py-1"
                >
                  {(Object.keys(ORDERS) as Order[]).map((name) => (
                    <option key={name} value={name}>
                      {t(`reviews.${name}`)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <ul className="mt-2">
              {picked.slice(0, isLong ? undefined : AT_FIRST).map((review) => (
                <li key={review.id} className="border-t border-black/10 py-7 first:border-t-0">
                  <ReviewText review={review} />
                </li>
              ))}
            </ul>
            <Conditional.If condition={!shown.length}>
              <p className="type-body text-quiet">{t('reviews.none')}</p>
            </Conditional.If>
            <Conditional.If condition={picked.length > AT_FIRST && !isLong}>
              <button type="button" onClick={() => setIsLong(true)} className="type-button text-rust focus-ring cursor-pointer">
                {t('reviews.more', { count: picked.length - AT_FIRST })}
              </button>
            </Conditional.If>
          </div>
        </div>
      </Conditional.If>
    </section>
  );
};

const ReviewText: FC<{ review: ReviewForReadDto }> = ({ review }) => {
  const { t } = useAppTranslation('shop');
  const { toDate } = useDate();
  const { isAuthed } = useAuth();
  const { data: votes = [] } = useMyVotesQuery();
  const { mutate: vote, isPending } = useVoteMutation(review.slug);
  const isHelpful = votes.includes(review.id);
  const direction = review.lang === 'ar' ? 'rtl' : 'ltr';

  return (
    <article>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
        <Stars value={review.stars} />
        <h3 className="type-body-strong">
          <bdi>{review.author}</bdi>
        </h3>
        <Conditional.If condition={review.isVerified}>
          <span className="text-quiet flex items-center gap-1 text-xs font-bold">
            <BadgeCheck aria-hidden className="text-brand size-4" />
            {t('reviews.verified')}
          </span>
        </Conditional.If>
        <Conditional.If condition={review.isSample}>
          <span className="text-quiet border border-black/15 px-1.5 text-xs font-bold">{t('reviews.sample')}</span>
        </Conditional.If>
        <time dateTime={review.createdAt} className="text-quiet ms-auto text-sm">
          {toDate(review.createdAt)}
        </time>
      </div>
      <div lang={review.lang} dir={direction}>
        <p className="mt-3 font-bold">{review.title}</p>
        <p className="type-body text-quiet mt-1 whitespace-pre-line">{review.body}</p>
      </div>
      <Conditional.If condition={!review.isMine && (isAuthed || review.helpful > 0)}>
        <button
          type="button"
          aria-pressed={isHelpful}
          disabled={!isAuthed || isPending}
          onClick={() => vote({ id: review.id, isHelpful: !isHelpful })}
          className={cn(
            'focus-ring mt-4 flex cursor-pointer items-center gap-2 text-sm font-bold transition-colors disabled:cursor-default',
            isHelpful ? 'text-rust' : 'text-quiet enabled:hover:text-brand',
          )}
        >
          <ThumbsUp aria-hidden className="size-4" />
          {t('reviews.helpfulButton')}
          <bdi>{review.helpful || ''}</bdi>
        </button>
      </Conditional.If>
    </article>
  );
};

type ReviewFormProps = { slug: ProductSlug; mine?: ReviewForReadDto; onDone: () => void };

const ReviewForm: FC<ReviewFormProps> = ({ slug, mine, onDone }) => {
  const { t, currentLanguage } = useAppTranslation('shop');
  const { mutateAsync: write, isPending, isError } = useWriteReviewMutation();
  const [stars, setStars] = useState(mine?.stars ?? 0);
  const [title, setTitle] = useState(mine?.title ?? '');
  const [body, setBody] = useState(mine?.body ?? '');
  const [isTried, setIsTried] = useState(false);

  const missing = (value: string) => (isTried && !value.trim() ? t('required') : undefined);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setIsTried(true);
    if (!stars || !title.trim() || !body.trim()) return;
    try {
      await write({ slug, stars, title, body, lang: currentLanguage === 'ar' ? 'ar' : 'en' });
      onDone();
    } catch {
      // The form says so, from the mutation's own state.
    }
  };

  return (
    <form noValidate onSubmit={handleSubmit} className="rounded-panel count-in mb-10 grid gap-5 bg-white p-6 ring-1 ring-black/8">
      <fieldset>
        <legend className="type-label">{t('reviews.stars')}</legend>
        <div className="mt-2 flex">
          {FIVE.toReversed().map((value) => (
            <label key={value} className="has-focus-visible:outline-brand cursor-pointer p-1 has-focus-visible:outline-2">
              <input
                type="radio"
                name="stars"
                value={value}
                checked={stars === value}
                onChange={() => setStars(value)}
                className="sr-only"
              />
              <Star
                aria-hidden
                className={cn(
                  'glide-quick size-7 text-transparent transition hover:scale-110',
                  value <= stars ? 'fill-brand' : 'fill-black/12',
                )}
              />
              <span className="sr-only">{t('stars', { value })}</span>
            </label>
          ))}
        </div>
        <Conditional.If condition={isTried && !stars}>
          <p role="alert" className="type-label text-danger mt-1">
            {t('reviews.pickStars')}
          </p>
        </Conditional.If>
      </fieldset>
      <Field
        label={t('reviews.formTitle')}
        value={title}
        maxLength={80}
        error={missing(title)}
        onChange={(event) => setTitle(event.target.value)}
      />
      <Field
        as="textarea"
        label={t('reviews.formBody')}
        value={body}
        maxLength={1500}
        error={missing(body)}
        onChange={(event) => setBody(event.target.value)}
      />
      <Given value={isError}>
        {() => (
          <p role="alert" className="type-body text-danger">
            {t('notSent')}
          </p>
        )}
      </Given>
      <div className="flex gap-3">
        <button type="submit" disabled={isPending} className={storeButton()}>
          {t('reviews.send')}
        </button>
        <button type="button" onClick={onDone} className={storeButton({ tone: 'outline', className: 'min-w-0' })}>
          {t('cancel')}
        </button>
      </div>
    </form>
  );
};
