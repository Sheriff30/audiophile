import type { ComponentProps, FC } from 'react';

type PictureProps = Omit<ComponentProps<'img'>, 'src'> & {
  /** `(size) => path`, for the three sizes the design comes in. */
  source: (size: 'mobile' | 'tablet' | 'desktop') => string;
  alt: string;
  /** Loads at once: the page's first picture. */
  isFirst?: boolean;
};

/** One picture, cut for each of the three layouts. */
const Picture: FC<PictureProps> = ({ source, isFirst = false, alt, ...props }) => (
  <picture className="contents">
    <source media="(width >= 70rem)" srcSet={source('desktop')} />
    <source media="(width >= 48rem)" srcSet={source('tablet')} />
    <img
      src={source('mobile')}
      alt={alt}
      loading={isFirst ? 'eager' : 'lazy'}
      fetchPriority={isFirst ? 'high' : 'auto'}
      decoding="async"
      {...props}
    />
  </picture>
);

export default Picture;
