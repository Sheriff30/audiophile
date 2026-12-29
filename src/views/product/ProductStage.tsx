import { type FC, type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';

import { Conditional } from '@components/utils';

import { useAppTranslation, useProductTexts } from '@hooks/shared';

import type { Colour, ProductForReadDto } from '@app-types';

import { cn } from '@utils';
import { closeUpOf, pictureOf, SPIN_FRAMES, spinOf } from '@views/store';

import { Rotate3d } from 'lucide-react';

const FRAMES = Array.from({ length: SPIN_FRAMES }, (_, frame) => frame);
/** How far a finger goes for one frame. */
const STEP = 14;

type ProductStageProps = { product: ProductForReadDto; colour: Colour };
type View = 'front' | 'close' | 'spin';

/** The product's pictures: standing, up close, and turning under the visitor's hand. */
export const ProductStage: FC<ProductStageProps> = ({ product: { slug, colours, hasSpin }, colour }) => {
  const { t } = useAppTranslation('shop');
  const textsOf = useProductTexts();
  const { name } = textsOf(slug);

  const [view, setView] = useState<View>('front');
  // It was turned in its first colour only.
  const canSpin = hasSpin && colour === colours[0];
  const shown = view === 'spin' && !canSpin ? 'front' : view;

  const views: { key: View; picture: string; label: string }[] = [
    { key: 'front', picture: pictureOf(slug, colour), label: t('stage.front') },
    { key: 'close', picture: closeUpOf(slug), label: t('stage.close') },
  ];

  return (
    <div>
      <div className="bg-mist rounded-panel tablet:h-120 desktop:h-140 desktop:w-135 tablet:aspect-auto relative aspect-square overflow-hidden">
        <Conditional>
          <Conditional.If condition={shown === 'spin'}>
            <Turntable slug={slug} name={name} />
          </Conditional.If>
          <Conditional.Else>
            <img
              key={`${shown}-${colour}`}
              src={shown === 'close' ? closeUpOf(slug) : pictureOf(slug, colour)}
              alt={shown === 'close' ? t('stage.closeOf', { name }) : `${name}, ${t(`colours.${colour}`)}`}
              width="800"
              height="830"
              fetchPriority="high"
              className="page-in size-full object-cover"
            />
          </Conditional.Else>
        </Conditional>
      </div>
      <div role="group" aria-label={t('stage.views')} className="mt-3 flex gap-3">
        {views.map(({ key, picture, label }) => (
          <button
            key={key}
            type="button"
            aria-pressed={shown === key}
            aria-label={label}
            onClick={() => setView(key)}
            className={cn(
              'focus-ring rounded-panel bg-mist size-18 cursor-pointer overflow-hidden border-2 transition-colors',
              shown === key ? 'border-brand' : 'hover:border-black/20 border-transparent',
            )}
          >
            <img src={picture} alt="" width="72" height="72" className="size-full object-cover" />
          </button>
        ))}
        <Conditional.If condition={canSpin}>
          <button
            type="button"
            aria-pressed={shown === 'spin'}
            onClick={() => setView('spin')}
            className={cn(
              'type-label focus-ring rounded-panel flex h-18 cursor-pointer items-center gap-2.5 border-2 px-4 transition-colors',
              shown === 'spin' ? 'border-brand' : 'bg-mist hover:border-black/20 border-transparent',
            )}
          >
            <Rotate3d aria-hidden className="text-brand size-6" />
            {t('stage.turn')}
          </button>
        </Conditional.If>
      </div>
    </div>
  );
};

/** Twenty-four pictures from all the way round, turned by dragging or with the arrow keys. */
const Turntable: FC<{ slug: ProductForReadDto['slug']; name: string }> = ({ slug, name }) => {
  const { t } = useAppTranslation('shop');
  const dragRef = useRef<{ x: number; frame: number } | null>(null);
  const [frame, setFrame] = useState(0);
  const [loaded, setLoaded] = useState(0);
  const isReady = loaded >= SPIN_FRAMES;

  const wrap = (next: number) => ((next % SPIN_FRAMES) + SPIN_FRAMES) % SPIN_FRAMES;

  const handleDown = (event: PointerEvent) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, frame };
  };
  const handleMove = (event: PointerEvent) => {
    if (dragRef.current) setFrame(wrap(dragRef.current.frame + Math.round((event.clientX - dragRef.current.x) / STEP)));
  };
  const handleUp = () => {
    dragRef.current = null;
  };
  const handleKey = (event: KeyboardEvent) => {
    const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[event.key];
    if (!step) return;
    event.preventDefault();
    setFrame(wrap(frame + step));
  };
  const handleLoad = () => setLoaded((count) => count + 1);

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={t('stage.turnName', { name })}
      aria-valuemin={0}
      aria-valuemax={359}
      aria-valuenow={(frame * 360) / SPIN_FRAMES}
      aria-valuetext={t('stage.degrees', { degrees: (frame * 360) / SPIN_FRAMES })}
      onPointerDown={handleDown}
      onPointerMove={handleMove}
      onPointerUp={handleUp}
      onPointerCancel={handleUp}
      onKeyDown={handleKey}
      className="focus-ring relative size-full cursor-ew-resize touch-pan-y select-none"
    >
      {FRAMES.map((one) => (
        <img
          key={one}
          src={spinOf(slug, one)}
          alt=""
          width="560"
          height="582"
          draggable={false}
          onLoad={handleLoad}
          onError={handleLoad}
          className={cn('absolute inset-0 size-full object-cover', one !== frame && 'invisible')}
        />
      ))}
      <p className="type-label absolute inset-x-0 bottom-5 text-center text-black/60">{t(isReady ? 'stage.drag' : 'stage.loading')}</p>
      <Conditional.If condition={!isReady}>
        <span
          aria-hidden
          className="bg-brand absolute start-0 bottom-0 h-1 transition-[width]"
          style={{ width: `${(loaded / SPIN_FRAMES) * 100}%` }}
        />
      </Conditional.If>
    </div>
  );
};
