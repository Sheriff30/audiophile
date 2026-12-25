import type { CSSProperties } from 'react';

import { useAppTranslation } from '@hooks/shared';

import { AboutSection, CategoryNav, Picture, ProductLink, Reveal } from '@views/store';

const step = (value: number) => ({ '--step': value }) as CSSProperties;

function HomePage() {
  const { t } = useAppTranslation('store');

  return (
    <>
      <section aria-labelledby="hero-title" className="bg-hero tablet:h-182.25 relative h-150 overflow-hidden text-white">
        <Picture
          isFirst
          source={(size) => `/assets/home/${size}/image-${size === 'desktop' ? 'hero' : 'header'}.jpg`}
          alt=""
          className="hero-in absolute inset-0 size-full object-cover object-center rtl:-scale-x-100"
        />
        <div className="store-column desktop:items-start desktop:pt-56.25 desktop:text-start tablet:pt-54 relative flex h-full flex-col items-center pt-49.5 text-center">
          <p className="type-overline rise-in text-white/50" style={step(0)}>
            {t('newProduct')}
          </p>
          <h1 id="hero-title" className="type-h1 rise-in tablet:mt-6 mt-4 whitespace-pre-line" style={step(1)}>
            {t('hero.title')}
          </h1>
          <p className="type-body rise-in tablet:w-87.25 mt-6 w-82 max-w-full text-white/75" style={step(2)}>
            {t('hero.text')}
          </p>
          <div className="rise-in tablet:mt-10 mt-7" style={step(3)}>
            <ProductLink slug="xx99-mark-two-headphones" />
          </div>
        </div>
      </section>

      <CategoryNav className="tablet:mt-24 desktop:mt-30 mt-10" />

      <div className="store-column tablet:mt-24 desktop:mt-42 desktop:gap-12 tablet:gap-8 mt-30 flex flex-col gap-6">
        <Reveal className="bg-brand rounded-panel desktop:h-140 tablet:h-180 relative h-150 overflow-hidden text-white">
          <img
            src="/assets/home/desktop/pattern-circles.svg"
            alt=""
            className="sound-wave desktop:-start-37.25 desktop:-top-9 tablet:-top-72 tablet:size-236 tablet:-ms-118 desktop:ms-0 absolute start-1/2 -top-30.25 -ms-69.75 size-139.5 max-w-none"
          />
          <Picture
            source={(size) => `/assets/home/${size}/image-speaker-zx9.png`}
            alt=""
            width="756"
            height="918"
            className="settle desktop:start-34.75 desktop:top-27.75 desktop:w-93.75 desktop:ms-0 tablet:top-14.75 tablet:w-45.25 tablet:-ms-22.75 absolute start-1/2 top-14.5 -ms-20.5 h-auto w-41 max-w-none origin-bottom"
          />
          <div className="desktop:start-166.5 desktop:top-33.25 desktop:ms-0 desktop:items-start desktop:text-start tablet:top-88.25 tablet:w-87.25 tablet:-ms-43.75 absolute start-1/2 top-73.5 -ms-35 flex w-70 flex-col items-center text-center">
            <h2 className="type-h1 whitespace-pre-line">{t('zx9.title')}</h2>
            <p className="type-body mt-6 text-white/75">{t('zx9.text')}</p>
            <ProductLink slug="zx9-speaker" tone="night" className="tablet:mt-10 mt-6" />
          </div>
        </Reveal>

        <Reveal className="bg-mist rounded-panel relative flex h-80 flex-col items-start justify-center gap-8 overflow-hidden">
          <Picture
            source={(size) => `/assets/home/${size}/image-speaker-zx7.jpg`}
            alt=""
            className="settle absolute inset-0 size-full object-cover rtl:-scale-x-100"
          />
          <h2 className="type-h4 desktop:ms-23.75 tablet:ms-15.5 relative ms-6">{t('zx7.title')}</h2>
          <ProductLink slug="zx7-speaker" tone="outline" className="desktop:ms-24 tablet:ms-15.75 relative ms-6.25" />
        </Reveal>

        <div className="tablet:grid-cols-2 tablet:gap-2.75 desktop:gap-7.5 grid gap-6">
          <Reveal className="bg-mist rounded-panel tablet:h-80 h-50 overflow-hidden">
            <Picture
              source={(size) => `/assets/home/${size}/image-earphones-yx1.jpg`}
              alt={t('yx1.picture')}
              className="settle size-full object-cover"
            />
          </Reveal>
          <Reveal step={1} className="bg-mist rounded-panel tablet:h-80 flex h-50 flex-col items-start justify-center gap-8">
            <h2 className="type-h4 desktop:ms-23.75 tablet:ms-10.25 ms-6">{t('yx1.title')}</h2>
            <ProductLink slug="yx1-earphones" tone="outline" className="desktop:ms-24 tablet:ms-10.5 ms-6.25" />
          </Reveal>
        </div>
      </div>

      <AboutSection className="tablet:my-24 desktop:my-50 my-30" />
    </>
  );
}

export default HomePage;
