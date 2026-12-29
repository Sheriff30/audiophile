import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';

import { Conditional } from '@components/utils';

import { KitLink, useCart } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductSlug } from '@app-types';

import { findProduct } from '@constants';
import { cn } from '@utils';
import { FULL_ROUTES_PATH } from '@routes';
import { formatPrice, Given, pictureOf, storeButton } from '@views/store';
import {
  type Cable,
  CHOICES,
  judge,
  partsOf,
  READY_SYSTEMS,
  type ReadySystem,
  readSystem,
  type Slot,
  SLOTS,
  type System,
  writeSystem,
} from '@views/system';

import { CircleCheck, Lightbulb, TriangleAlert } from 'lucide-react';

/** Puts a system together part by part, and says when two of them won't work with each other. */
function SystemPage() {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();
  const { addAll } = useCart();
  const [params, setParams] = useSearchParams();

  const system = readSystem(params);
  const verdict = judge(system);
  const parts = partsOf(system);
  const total = parts.reduce((sum, slug) => sum + nowOf(slug).price, 0);
  const isGone = parts.some((slug) => nowOf(slug).isGone);

  const change = (next: Partial<System>) => setParams(writeSystem({ ...system, ...next }), { replace: true, preventScrollReset: true });
  const cableTo = (slot: Slot) => verdict.cables.find(({ to }) => to === slot)?.cable;
  const handleAdd = () =>
    addAll(
      parts.map((slug) => {
        const colours = findProduct(slug)?.colours ?? ['black'];
        return { slug, colour: colours.find((colour) => nowOf(slug).stockOf(colour) !== 0) ?? colours[0], quantity: 1 };
      }),
    );

  return (
    <div className="store-column tablet:py-20 py-10">
      <h1 className="type-h2">{t('system.title')}</h1>
      <p className="type-body text-quiet mt-4 max-w-xl">{t('system.text')}</p>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <span className="type-label text-quiet">{t('system.startFrom')}</span>
        {(Object.keys(READY_SYSTEMS) as ReadySystem[]).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => change(READY_SYSTEMS[name])}
            className="type-label focus-ring text-rust cursor-pointer underline underline-offset-4"
          >
            {t(`system.ready.${name}`)}
          </button>
        ))}
      </div>

      <ol className="mt-10 grid gap-0">
        {SLOTS.map((slot) => (
          <li key={slot}>
            <Conditional.If condition={slot !== 'source'}>
              <CableLine cable={cableTo(slot)} />
            </Conditional.If>
            <fieldset className="tablet:p-8 rounded-panel bg-white p-5 ring-1 ring-black/8">
              <legend className="sr-only">{t(`system.slots.${slot}.title`)}</legend>
              <div className="desktop:grid-cols-[15rem_1fr] desktop:gap-10 grid gap-6">
                <div>
                  <h2 aria-hidden className="type-h5">
                    {t(`system.slots.${slot}.title`)}
                  </h2>
                  <p className="type-body text-quiet mt-2">{t(`system.slots.${slot}.text`)}</p>
                </div>
                <div className="tablet:grid-cols-4 grid grid-cols-2 gap-3">
                  {CHOICES[slot].map((slug) => (
                    <Part key={slug} slot={slot} slug={slug} isOn={system[slot] === slug} onPick={() => change({ [slot]: slug })} />
                  ))}
                  <label
                    className={cn(
                      'type-label has-focus-visible:outline-brand rounded-panel flex cursor-pointer items-center justify-center border-2 p-4 text-center transition-colors has-focus-visible:outline-2',
                      system[slot] ? 'text-quiet border-black/10 hover:border-black/25' : 'border-brand',
                    )}
                  >
                    <input type="radio" name={slot} checked={!system[slot]} onChange={() => change({ [slot]: null })} className="sr-only" />
                    {t('system.nothing')}
                  </label>
                </div>
              </div>
            </fieldset>
          </li>
        ))}
      </ol>

      <section aria-label={t('system.verdict')} className="bg-night rounded-panel tablet:p-10 mt-10 p-6 text-white">
        <div role="status" className="grid gap-5">
          {verdict.problems.map(({ kind, slot, fix }) => (
            <Note
              key={kind}
              Icon={TriangleAlert}
              className="text-rust"
              text={t(`system.problems.${kind}`, { name: system[slot] ? textsOf(system[slot]).name : '' })}
            >
              <FixButton fix={fix} onFix={change} />
            </Note>
          ))}
          {verdict.remarks.map(({ kind, fix }) => (
            <Note key={kind} Icon={Lightbulb} className="text-white/70" text={t(`system.problems.${kind}`)}>
              <FixButton fix={fix} onFix={change} />
            </Note>
          ))}
          <Conditional.If condition={verdict.isWhole}>
            <Note Icon={CircleCheck} className="text-mint" text={t('system.whole')} />
          </Conditional.If>
          <Conditional.If condition={!verdict.isWhole && !verdict.problems.length}>
            <p className="type-body text-white/70">{t(parts.length ? 'system.unfinished' : 'system.empty')}</p>
          </Conditional.If>
        </div>
        <Conditional.If condition={parts.length > 0}>
          <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-white/15 pt-8">
            <p>
              <span className="type-label block text-white/60">{t('system.parts', { count: parts.length })}</span>
              <bdi className="type-h3">{formatPrice(total)}</bdi>
            </p>
            <button type="button" disabled={isGone || verdict.problems.length > 0} onClick={handleAdd} className={storeButton()}>
              {t(isGone ? 'system.gone' : 'system.add')}
            </button>
          </div>
        </Conditional.If>
      </section>
    </div>
  );
}

function Part({ slot, slug, isOn, onPick }: { slot: Slot; slug: ProductSlug; isOn: boolean; onPick: () => void }) {
  const textsOf = useProductTexts();
  const { nowOf } = useShelf();

  return (
    <label
      className={cn(
        'has-focus-visible:outline-brand rounded-panel relative cursor-pointer overflow-hidden border-2 transition-colors has-focus-visible:outline-2',
        isOn ? 'border-brand' : 'border-black/10 hover:border-black/25',
      )}
    >
      <input type="radio" name={slot} checked={isOn} onChange={onPick} className="sr-only" />
      <img src={pictureOf(slug)} alt="" width="800" height="830" loading="lazy" className="bg-mist aspect-[1.15] w-full object-cover" />
      <span className="block p-3">
        <bdi className="type-label block">{textsOf(slug).card}</bdi>
        <bdi className="text-quiet text-xs font-bold">{formatPrice(nowOf(slug).price)}</bdi>
      </span>
    </label>
  );
}

/** What joins a part to the one above it: orange once both are there. */
function CableLine({ cable }: { cable?: Cable }) {
  const { t } = useAppTranslation('shop');
  return (
    <div className="flex h-14 items-center gap-4 ps-10">
      <span aria-hidden className={cn('glide h-full w-0.75 transition-colors', cable ? 'bg-brand' : 'bg-black/10')} />
      <Given value={cable}>{(name) => <span className="type-label text-quiet count-in">{t(`system.cables.${name}`)}</span>}</Given>
    </div>
  );
}

function FixButton({ fix, onFix }: { fix: Partial<System> | null; onFix: (fix: Partial<System>) => void }) {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const [added] = Object.values(fix ?? {});

  return (
    <Given value={fix}>
      {(change) => (
        <button
          type="button"
          onClick={() => onFix(change)}
          className="type-label focus-ring hover:text-brand cursor-pointer whitespace-nowrap underline underline-offset-4"
        >
          {added ? t('system.put', { name: textsOf(added).card }) : t('system.takeOut')}
        </button>
      )}
    </Given>
  );
}

type NoteProps = { Icon: typeof TriangleAlert; className: string; text: string; children?: ReactNode };

function Note({ Icon, className, text, children }: NoteProps) {
  return (
    <div className="count-in flex flex-wrap items-start gap-x-4 gap-y-2">
      <Icon aria-hidden className={cn('mt-0.5 size-5 shrink-0', className)} />
      <p className="type-body min-w-0 grow basis-64">{text}</p>
      {children}
    </div>
  );
}

export default SystemPage;
