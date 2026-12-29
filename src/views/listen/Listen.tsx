'use client';

import { type FC, type KeyboardEvent, useEffect, useRef, useState } from 'react';

import { Spinner } from '@components/ui';

import { CurvePlot } from '@components/plot';
import { Conditional } from '@components/utils';

import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { ProductSlug } from '@app-types';

import { findProduct, PRODUCTS } from '@constants';
import { cn } from '@utils';
import { thumbOf } from '@views/store';

import { characterOf, FREQUENCIES } from './curve';
import { createPlayer, type Player, type Side } from './player';
import { type Track, TRACKS } from './tracks';

import { Pause, Play } from 'lucide-react';

const FLAT = FREQUENCIES.map(() => 0);
const COLOURS: Record<Side, string> = { a: 'var(--brand)', b: 'var(--line-white)' };
const LABEL = { still: 'listen.play', 'getting ready': 'listen.preparing', playing: 'listen.pause' } as const;
const RECORDING = 'recording';
type Heard = ProductSlug | typeof RECORDING;

const AUDIBLE = PRODUCTS.filter(({ curve }) => curve);

type ListenProps = {
  first: ProductSlug;
  second?: Heard;
  /** On a product's own page, its side is that product. */
  isFixed?: boolean;
};

/** One piece of music through two products: press the other one and hear what changes, at the same place and loudness. */
export const Listen: FC<ListenProps> = ({ first, second = RECORDING, isFixed = false }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();

  const playerRef = useRef<Player | null>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const [chosen, setChosen] = useState<Record<Side, Heard>>({ a: first, b: second });
  const [side, setSide] = useState<Side>('a');
  const [track, setTrack] = useState<Track>('night');
  const [state, setState] = useState<'still' | 'getting ready' | 'playing'>('still');
  // Set once there is a player, and with it something to draw.
  const [spectrum, setSpectrum] = useState<Player['readSpectrum'] | null>(null);

  const nameOf = (heard: Heard) => (heard === RECORDING ? t('listen.recording') : textsOf(heard).name);
  const curveOf = (heard: Heard) => (heard === RECORDING ? null : (findProduct(heard)?.curve ?? null));

  useEffect(() => () => playerRef.current?.close(), []);

  useEffect(() => {
    if (state !== 'playing') return;
    let frame = 0;
    const move = () => {
      if (barRef.current) barRef.current.style.transform = `scaleX(${playerRef.current?.progress() ?? 0})`;
      frame = requestAnimationFrame(move);
    };
    move();
    return () => cancelAnimationFrame(frame);
  }, [state]);

  const start = async (next: Track) => {
    if (!playerRef.current) {
      playerRef.current = createPlayer();
      playerRef.current.setSound('a', curveOf(chosen.a));
      playerRef.current.setSound('b', curveOf(chosen.b));
      playerRef.current.listenTo(side);
    }
    setState('getting ready');
    await playerRef.current.play(next);
    setSpectrum(() => playerRef.current?.readSpectrum ?? null);
    setState('playing');
  };

  const handlePlay = () => {
    if (state === 'still') {
      void start(track);
      return;
    }
    playerRef.current?.pause();
    setState('still');
  };
  const handleTrack = (next: Track) => {
    setTrack(next);
    if (state !== 'still') void start(next);
  };
  const handleSide = (next: Side) => {
    setSide(next);
    playerRef.current?.listenTo(next);
  };
  const handleChoose = (which: Side, heard: Heard) => {
    setChosen((now) => ({ ...now, [which]: heard }));
    playerRef.current?.setSound(which, curveOf(heard));
    handleSide(which);
  };
  /** The arrow keys go from one side to the other, as in any group of choices. */
  const handleKey = (event: KeyboardEvent) => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    const next = side === 'a' ? 'b' : 'a';
    handleSide(next);
    event.currentTarget.querySelector<HTMLElement>(`[data-side="${next}"]`)?.focus();
  };

  const heardNow = curveOf(chosen[side]);
  const lines = (['b', 'a'] as const)
    .toSorted((one) => (one === side ? 1 : -1))
    .map((which) => ({
      id: which,
      name: nameOf(chosen[which]),
      curve: curveOf(chosen[which]) ?? FLAT,
      color: COLOURS[which],
      isDim: which !== side,
    }));

  return (
    <div className="rounded-panel tablet:p-12 bg-night grid gap-8 p-6 text-white">
      <div className="desktop:grid-cols-[1fr_1.35fr] grid gap-10">
        <div className="flex flex-col gap-6">
          <div role="radiogroup" aria-label={t('listen.through')} onKeyDown={handleKey} className="grid gap-3">
            {(['a', 'b'] as const).map((which) => (
              <div
                key={which}
                className={cn(
                  'rounded-panel border-2 transition-colors',
                  side === which ? 'border-white/80 bg-white/8' : 'border-white/15',
                )}
              >
                <button
                  type="button"
                  role="radio"
                  data-side={which}
                  aria-checked={side === which}
                  tabIndex={side === which ? 0 : -1}
                  onClick={() => handleSide(which)}
                  className="focus-ring flex w-full cursor-pointer items-center gap-4 p-4 text-start"
                >
                  <SideMark heard={chosen[which]} color={COLOURS[which]} />
                  <span className="min-w-0">
                    <span className="type-body-strong block">
                      <bdi>{nameOf(chosen[which])}</bdi>
                    </span>
                    <span className="block text-sm leading-5 text-white/60">{t(side === which ? 'listen.hearing' : 'listen.press')}</span>
                  </span>
                </button>
                <Conditional.If condition={which === 'b' || !isFixed}>
                  <label className="block border-t border-white/15 px-4 py-2.5">
                    <span className="sr-only">{t('listen.change', { name: nameOf(chosen[which]) })}</span>
                    <select
                      value={chosen[which]}
                      onChange={(event) => handleChoose(which, event.target.value as Heard)}
                      className="type-label focus-ring w-full cursor-pointer bg-transparent text-white [&>option]:text-black"
                    >
                      <option value={RECORDING}>{t('listen.recording')}</option>
                      {AUDIBLE.map(({ slug }) => (
                        <option key={slug} value={slug}>
                          {textsOf(slug).name}
                        </option>
                      ))}
                    </select>
                  </label>
                </Conditional.If>
              </div>
            ))}
          </div>

          <div className="mt-auto flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={handlePlay}
              aria-label={t(LABEL[state])}
              className="bg-brand hover:bg-brand-light focus-ring glide-quick flex size-14 shrink-0 cursor-pointer items-center justify-center rounded-full text-black transition active:scale-94"
            >
              <Conditional>
                <Conditional.If condition={state === 'getting ready'}>
                  <Spinner size="sm" />
                </Conditional.If>
                <Conditional.If condition={state === 'playing'}>
                  <Pause aria-hidden className="size-6 fill-current" />
                </Conditional.If>
                <Conditional.Else>
                  <Play aria-hidden className="ms-0.5 size-6 fill-current" />
                </Conditional.Else>
              </Conditional>
            </button>
            <div className="min-w-0 grow">
              <div role="group" aria-label={t('listen.piece')} className="flex flex-wrap gap-x-5 gap-y-1">
                {TRACKS.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={track === name}
                    onClick={() => handleTrack(name)}
                    className={cn(
                      'type-label focus-ring cursor-pointer py-1 transition-colors',
                      track === name ? 'text-white' : 'text-white/60 hover:text-white',
                    )}
                  >
                    {t(`listen.tracks.${name}`)}
                  </button>
                ))}
              </div>
              <span className="mt-2 block h-0.75 overflow-hidden rounded-full bg-white/15">
                <span ref={barRef} className="bg-brand block h-full origin-left rtl:origin-right" style={{ transform: 'scaleX(0)' }} />
              </span>
            </div>
          </div>
        </div>

        <div>
          <CurvePlot
            lines={lines}
            readSpectrum={state === 'playing' ? spectrum : null}
            label={t('listen.graph', { a: nameOf(chosen.a), b: nameOf(chosen.b) })}
          />
          <p aria-live="polite" className="type-body tablet:min-h-14 mt-5 text-white/75">
            {t(`listen.characters.${heardNow ? characterOf(heardNow) : 'flat'}`)}
          </p>
        </div>
      </div>
      <p className="border-t border-white/15 pt-5 text-sm leading-5 text-white/60">{t('listen.note')}</p>
    </div>
  );
};

const SideMark: FC<{ heard: Heard; color: string }> = ({ heard, color }) => (
  <span className="rounded-panel relative size-14 shrink-0 overflow-hidden bg-white/10">
    <Conditional>
      <Conditional.If condition={heard !== RECORDING}>
        <img src={thumbOf(heard as ProductSlug)} alt="" width="56" height="56" className="size-full object-cover" />
      </Conditional.If>
      <Conditional.Else>
        <span className="absolute inset-x-3 top-1/2 h-0.5 bg-white/70" />
      </Conditional.Else>
    </Conditional>
    <span className="absolute inset-x-0 bottom-0 h-1" style={{ backgroundColor: color }} />
  </span>
);
