import type { SVGProps } from 'react';

/** The tick of a placed order. `draw-tick` draws it as it appears. */
export default function OrderTickIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" aria-hidden="true" {...props}>
      <circle className="fill-brand" cx="32" cy="32" r="32" />
      <path className="draw-tick" d="m20.754 33.333 6.751 6.751 15.804-15.803" fill="none" stroke="currentColor" strokeWidth="4" />
    </svg>
  );
}
