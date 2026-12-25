import type { ComponentProps, CSSProperties, FC } from 'react';

import { cn } from '@utils';

type RevealProps = ComponentProps<'div'> & {
  /** Its place in a row: each step comes in a little later. */
  step?: number;
};

/** Marks an element once it scrolls into view. Where the browser can't tell, it is seen at once. */
const watch = (node: HTMLElement | null) => {
  if (!node) return;
  if (typeof IntersectionObserver === 'undefined') {
    node.dataset.seen = '';
    return;
  }
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      node.dataset.seen = '';
      observer.disconnect();
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );
  observer.observe(node);
  return () => observer.disconnect();
};

/** Brings its content in, once, as it is reached. `settle` on a picture inside makes the picture come to rest with it. */
const Reveal: FC<RevealProps> = ({ step = 0, className, style, ...props }) => (
  <div ref={watch} className={cn('reveal', className)} style={{ ...style, '--step': step } as CSSProperties} {...props} />
);

export default Reveal;
