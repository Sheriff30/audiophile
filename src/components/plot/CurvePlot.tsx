'use client';

import { type FC, useEffect, useRef } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { cn } from '@utils';
import { FREQUENCIES, GRAPH, heightOf, placeOf, pointsOf, smooth } from '@views/listen/curve';

export type PlotLine = { id: string; name: string; curve: readonly number[]; color: string; isDim?: boolean };

const GRID = [-12, -6, 0, 6];
const NAMED = [40, 160, 630, 2500, 10000];

type CurvePlotProps = {
  lines: PlotLine[];
  label: string;
  /** Asked for on each frame while something plays: what is sounding, low to high. */
  readSpectrum?: ((into: Uint8Array<ArrayBuffer>) => void) | null;
  sampleRate?: number;
  className?: string;
};

/** How products play each note, from low to high, over what is sounding right now. */
export const CurvePlot: FC<CurvePlotProps> = ({ lines, label, readSpectrum = null, className }) => {
  const { t } = useAppTranslation('shop');
  const barsRef = useRef<SVGPathElement>(null);

  useEffect(() => {
    const bars = barsRef.current;
    if (!readSpectrum || !bars) return;
    const bins = new Uint8Array(1024);
    // Forty-eight bars, each an equal step up in pitch; a sound card gives equal steps in frequency.
    const edges = Array.from({ length: 49 }, (_, index) => 20 * 1000 ** (index / 48));
    const width = GRAPH.width / 48;
    let frame = 0;
    const draw = () => {
      readSpectrum(bins);
      const path = edges.slice(0, -1).map((from, index) => {
        const [low, high] = [from, edges[index + 1]].map((frequency) => Math.min(1023, Math.round((frequency / 24000) * 1024)));
        let most = 0;
        for (let bin = low; bin <= Math.max(low, high); bin += 1) most = Math.max(most, bins[bin]);
        const height = Math.round((most / 255) ** 1.6 * GRAPH.height * 0.8);
        return `M${(index * width + 1.5).toFixed(1)} ${GRAPH.height}v${-height}h${(width - 3).toFixed(1)}v${height}z`;
      });
      bars.setAttribute('d', path.join(''));
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => {
      cancelAnimationFrame(frame);
      bars.setAttribute('d', '');
    };
  }, [readSpectrum]);

  return (
    // Low notes are on the left in every language, as on a piano.
    <figure dir="ltr" className={cn('text-start', className)}>
      <svg viewBox={`0 0 ${GRAPH.width} ${GRAPH.height + 26}`} role="img" aria-label={label} className="w-full overflow-visible">
        {GRID.map((decibels) => (
          <line
            key={decibels}
            x1={0}
            x2={GRAPH.width}
            y1={heightOf(decibels)}
            y2={heightOf(decibels)}
            stroke="currentColor"
            strokeOpacity={decibels ? 0.12 : 0.4}
            strokeDasharray={decibels ? undefined : '3 5'}
          />
        ))}
        {NAMED.map((frequency) => (
          <text
            key={frequency}
            x={placeOf(frequency) * GRAPH.width}
            y={GRAPH.height + 20}
            textAnchor="middle"
            fontSize="13"
            fontWeight="700"
            fill="currentColor"
            fillOpacity="0.6"
          >
            {frequency < 1000 ? frequency : `${frequency / 1000}k`}
          </text>
        ))}
        <path ref={barsRef} fill="currentColor" fillOpacity="0.13" />
        {lines.map(({ id, curve, color, isDim }) => (
          <path
            key={id}
            d={smooth(pointsOf(curve))}
            fill="none"
            stroke={color}
            strokeWidth={isDim ? 2.5 : 4}
            strokeOpacity={isDim ? 0.45 : 1}
            strokeLinecap="round"
            className="glide-quick transition-[stroke-opacity,stroke-width]"
          />
        ))}
      </svg>
      <figcaption className="mt-1 flex justify-between text-xs font-bold opacity-60">
        <span>{t('listen.low')}</span>
        <span>{t('listen.high')}</span>
      </figcaption>
      <div className="sr-only">
        <table>
          <thead>
            <tr>
              <th scope="col">{t('listen.product')}</th>
              {FREQUENCIES.map((frequency) => (
                <th key={frequency} scope="col">
                  {frequency} Hz
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {lines.map(({ id, name, curve }) => (
              <tr key={id}>
                <th scope="row">{name}</th>
                {curve.map((decibels, index) => (
                  <td key={FREQUENCIES[index]}>{decibels} dB</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </figure>
  );
};
