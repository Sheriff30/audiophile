import { useRef, useState } from 'react';

import { Conditional } from '@components/utils';

import { KitLink, useCart } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import { findProduct, PRODUCTS } from '@constants';
import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { type Answers, findFor, type Found, QUESTION_NAMES, QUESTIONS } from '@views/finder';
import { pictureOf, Price, storeButton } from '@views/store';

import { Check, TriangleAlert } from 'lucide-react';

/** Four questions, then three products and why each. */
function FinderPage() {
  const { t } = useAppTranslation('shop');
  const { nowOf } = useShelf();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const [answers, setAnswers] = useState<Answers>({});
  const [step, setStep] = useState(0);

  const question = QUESTION_NAMES.at(step);
  const isDone = step >= QUESTION_NAMES.length;
  const found = isDone ? findFor(PRODUCTS, answers, (slug) => nowOf(slug).price) : [];

  const go = (next: number) => {
    setStep(next);
    // The new question is read out, and the keyboard carries on from it.
    requestAnimationFrame(() => headingRef.current?.focus());
  };
  const handleAnswer = (answer: string) => {
    if (!question) return;
    setAnswers({ ...answers, [question]: answer });
    go(step + 1);
  };
  const handleAgain = () => {
    setAnswers({});
    go(0);
  };

  return (
    <div className="bg-night min-h-[calc(100dvh-6rem)] text-white">
      <div className="store-column tablet:py-20 py-10">
        <ol aria-label={t('finder.progress')} className="flex gap-2">
          {QUESTION_NAMES.map((name, index) => (
            <li key={name} className="grow">
              <button
                type="button"
                disabled={index >= step}
                aria-label={t(`finder.questions.${name}`)}
                aria-current={index === step ? 'step' : undefined}
                onClick={() => go(index)}
                className="focus-ring block w-full cursor-pointer py-3 disabled:cursor-default"
              >
                <span
                  className={cn(
                    'block h-1 rounded-full transition-colors',
                    index < step ? 'bg-brand' : index === step ? 'bg-white' : 'bg-white/20',
                  )}
                />
              </button>
            </li>
          ))}
        </ol>

        <Conditional>
          <Conditional.If condition={!isDone}>
            <div key={step} className="page-in mt-10">
              <h1 ref={headingRef} tabIndex={-1} className="type-h2 outline-none">
                {t(`finder.questions.${question}`)}
              </h1>
              <ul className="tablet:grid-cols-2 desktop:grid-cols-4 mt-10 grid gap-4">
                {QUESTIONS[question ?? 'where'].map((answer) => (
                  <li key={answer}>
                    <button
                      type="button"
                      aria-pressed={question ? (answers[question] as string) === answer : false}
                      onClick={() => handleAnswer(answer)}
                      className="rounded-panel focus-ring glide-quick hover:border-brand aria-pressed:border-brand tablet:min-h-44 flex w-full cursor-pointer flex-col justify-end gap-2 border-2 border-white/20 p-6 text-start transition hover:-translate-y-1 motion-reduce:transform-none"
                    >
                      <span className="type-h6">{t(`finder.answers.${answer}.title`)}</span>
                      <span className="type-body text-white/65">{t(`finder.answers.${answer}.text`)}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </Conditional.If>
          <Conditional.Else>
            <div className="page-in mt-10">
              <h1 ref={headingRef} tabIndex={-1} className="type-h2 outline-none">
                {t(found.length ? 'finder.found' : 'finder.none')}
              </h1>
              <ol className="desktop:grid-cols-3 mt-10 grid gap-6">
                {found.map((one, index) => (
                  <li key={one.slug}>
                    <FoundCard found={one} isBest={index === 0} />
                  </li>
                ))}
              </ol>
              <div className="mt-10 flex flex-wrap items-center gap-6">
                <button type="button" onClick={handleAgain} className={storeButton()}>
                  {t('finder.again')}
                </button>
                <Conditional.If condition={found.length > 1}>
                  <KitLink
                    href={`${FULL_ROUTES_PATH.STORE.LISTEN}?a=${found[0]?.slug}&b=${found[1]?.slug}`}
                    className="type-button focus-ring hover:text-brand underline underline-offset-6 transition-colors"
                  >
                    {t('finder.listen')}
                  </KitLink>
                </Conditional.If>
              </div>
            </div>
          </Conditional.Else>
        </Conditional>
      </div>
    </div>
  );
}

function FoundCard({ found: { slug, reasons, warnings }, isBest }: { found: Found; isBest: boolean }) {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { add } = useCart();
  const { price, was, isGone } = nowOf(slug);
  const { colours = [] } = findProduct(slug) ?? {};

  return (
    <article className={cn('rounded-panel flex h-full flex-col overflow-hidden bg-white text-black', isBest && 'outline-brand outline-4')}>
      <KitLink href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}`} tabIndex={-1} aria-hidden className="bg-mist block">
        <img src={pictureOf(slug)} alt="" width="800" height="830" className="aspect-[1.2] w-full object-cover" />
      </KitLink>
      <div className="flex grow flex-col p-6">
        <Conditional.If condition={isBest}>
          <p className="type-label text-rust mb-2">{t('finder.best')}</p>
        </Conditional.If>
        <h2 className="type-h5">
          <KitLink href={`${FULL_ROUTES_PATH.STORE.PRODUCT}/${slug}`} className="focus-ring hover:text-brand transition-colors">
            <bdi>{textsOf(slug).card}</bdi>
          </KitLink>
        </h2>
        <Price price={price} was={was} className="type-body-strong mt-1" />
        <ul className="type-body mt-5 mb-6 grid gap-2">
          {reasons.map((reason) => (
            <li key={reason} className="flex gap-3">
              <Check aria-hidden className="text-brand mt-1 size-4 shrink-0" strokeWidth={3} />
              {t(`finder.reasons.${reason}`)}
            </li>
          ))}
          {warnings.map((warning) => (
            <li key={warning} className="text-quiet flex gap-3">
              <TriangleAlert aria-hidden className="mt-1 size-4 shrink-0" />
              {t(`finder.reasons.${warning}`)}
            </li>
          ))}
        </ul>
        <button
          type="button"
          disabled={isGone}
          onClick={() =>
            add(
              slug,
              1,
              colours.find((colour) => nowOf(slug).stockOf(colour) !== 0),
            )
          }
          className={storeButton({ className: 'mt-auto w-full' })}
        >
          {t(isGone ? 'stock.gone' : 'add')}
        </button>
      </div>
    </article>
  );
}

export default FinderPage;
