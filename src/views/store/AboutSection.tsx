import type { FC } from 'react';

import { useAppTranslation } from '@hooks/shared';

import Picture from './Picture';
import Reveal from './Reveal';

const AboutSection: FC<{ className?: string }> = ({ className }) => {
  const { t } = useAppTranslation('store');

  return (
    <section aria-labelledby="about-title" className={className}>
      <div className="store-column desktop:grid-cols-2 desktop:gap-7.5 tablet:gap-15.75 grid items-center gap-10">
        <Reveal className="rounded-panel bg-mist desktop:order-2 desktop:h-147 h-75 overflow-hidden">
          <Picture
            source={(size) => `/assets/shared/${size}/image-best-gear.jpg`}
            alt={t('about.picture')}
            className="settle size-full object-cover"
          />
        </Reveal>
        <Reveal
          step={1}
          className="desktop:mx-0 desktop:w-111.25 tablet:w-143.25 desktop:text-start mx-auto flex max-w-full flex-col gap-8 text-center"
        >
          <h2 id="about-title" className="type-h2">
            {t('about.title')}
          </h2>
          <p className="type-body text-fg-muted">{t('about.text')}</p>
        </Reveal>
      </div>
    </section>
  );
};

export default AboutSection;
