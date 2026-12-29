import { type FC, type FormEvent, useState } from 'react';
import { useLocation } from 'react-router';

import { Conditional } from '@components/utils';

import { KitLink } from '@contexts';
import { useAskMutation } from '@hooks/mutations';
import { useQuestionsQuery } from '@hooks/queries';
import { useAppTranslation, useAuth } from '@hooks/shared';

import type { ProductSlug } from '@app-types';

import { FULL_ROUTES_PATH } from '@routes';
import { Field, storeButton } from '@views/store';

/** What people asked about it, and what the shop said. */
export const Questions: FC<{ slug: ProductSlug }> = ({ slug }) => {
  const { t, currentLanguage } = useAppTranslation('shop');
  const { pathname } = useLocation();
  const { isAuthed } = useAuth();
  const { data: questions = [] } = useQuestionsQuery(slug);
  const { mutateAsync: ask, isPending, isError, isSuccess } = useAskMutation(slug);
  const [body, setBody] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (body.trim().length < 3) return;
    try {
      await ask({ body, lang: currentLanguage === 'ar' ? 'ar' : 'en' });
      setBody('');
    } catch {
      // The form says so, from the mutation's own state.
    }
  };

  return (
    <section aria-labelledby="questions-title">
      <h2 id="questions-title" className="type-h3">
        {t('questions.title')}
      </h2>
      <div className="desktop:grid-cols-[1fr_22rem] desktop:gap-20 mt-8 grid items-start gap-10">
        <dl className="grid gap-8">
          {questions.map(({ id, body: question, lang, answer, isSample }) => (
            <div key={id} lang={lang} dir={lang === 'ar' ? 'rtl' : 'ltr'}>
              <dt className="flex items-baseline gap-3">
                <span className="type-body-strong">{question}</span>
                <Conditional.If condition={isSample}>
                  <span className="text-quiet shrink-0 border border-black/15 px-1.5 text-xs font-bold">{t('reviews.sample')}</span>
                </Conditional.If>
              </dt>
              <dd className="type-body text-quiet border-brand mt-2 border-s-2 ps-4">{answer ?? t('questions.waiting')}</dd>
            </div>
          ))}
          <Conditional.If condition={!questions.length}>
            <div>
              <dt className="type-body text-quiet">{t('questions.none')}</dt>
            </div>
          </Conditional.If>
        </dl>

        <Conditional>
          <Conditional.If condition={isAuthed}>
            <form noValidate onSubmit={handleSubmit} className="grid gap-4">
              <Field
                as="textarea"
                label={t('questions.ask')}
                value={body}
                maxLength={500}
                onChange={(event) => setBody(event.target.value)}
              />
              <button type="submit" disabled={isPending || body.trim().length < 3} className={storeButton({ tone: 'outline' })}>
                {t('questions.send')}
              </button>
              <p role="status" className="type-body text-quiet">
                {isError ? t('notSent') : isSuccess ? t('questions.sent') : ''}
              </p>
            </form>
          </Conditional.If>
          <Conditional.Else>
            <KitLink
              href={`${FULL_ROUTES_PATH.AUTH.LOGIN}?next=${encodeURIComponent(pathname)}`}
              className={storeButton({ tone: 'outline' })}
            >
              {t('questions.signIn')}
            </KitLink>
          </Conditional.Else>
        </Conditional>
      </div>
    </section>
  );
};
