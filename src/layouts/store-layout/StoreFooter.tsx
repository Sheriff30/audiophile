import type { FC } from 'react';

import { useSetLanguage } from '@contexts';
import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { AudiophileLogo, FacebookIcon, InstagramIcon, TwitterIcon } from '@assets/icons';
import { FULL_ROUTES_PATH } from '@routes';

import { MoreLinks } from './MoreLinks';
import { StoreLinks } from './StoreLinks';

const SOCIAL = [
  { name: 'Facebook', href: 'https://www.facebook.com', Icon: FacebookIcon },
  { name: 'Twitter', href: 'https://x.com', Icon: TwitterIcon },
  { name: 'Instagram', href: 'https://www.instagram.com', Icon: InstagramIcon },
] as const;

const QUIET = 'type-body-strong focus-ring cursor-pointer text-white/50 transition-colors hover:text-brand';

export const StoreFooter: FC = () => {
  const { t, currentLanguage } = useAppTranslation('store');
  const setLanguage = useSetLanguage();

  const handleLanguage = () => setLanguage(currentLanguage === 'ar' ? 'en' : 'ar');

  return (
    <footer className="bg-coal text-white print:hidden">
      <div className="store-column before:bg-brand tablet:items-start tablet:before:start-0 tablet:before:left-auto tablet:before:translate-x-0 tablet:pt-15 tablet:pb-11.5 desktop:pt-18.75 desktop:pb-12 relative flex flex-col items-center pt-13 pb-9.5 text-center before:absolute before:top-0 before:left-1/2 before:h-1 before:w-25.25 before:-translate-x-1/2">
        <div className="tablet:items-start desktop:flex-row desktop:justify-between tablet:gap-8 flex w-full flex-col items-center gap-12">
          <KitLink href={FULL_ROUTES_PATH.HOME.INDEX} aria-label={t('nav.home')} className="focus-ring">
            <AudiophileLogo />
          </KitLink>
          <nav aria-label={t('nav.footer')}>
            <StoreLinks className="tablet:flex-row tablet:gap-8 flex flex-col items-center gap-4" />
          </nav>
        </div>

        <p className="type-body tablet:mt-8 desktop:mt-9 desktop:w-135 tablet:text-start mt-12 text-white/50">{t('footer.text')}</p>

        <div className="tablet:mt-20 desktop:mt-14 tablet:flex-row tablet:justify-between mt-12 flex w-full flex-col items-center gap-12">
          <p className="type-body-strong text-white/50">{t('footer.copyright')}</p>
          <ul className="desktop:absolute desktop:end-0 desktop:bottom-32.25 flex items-center gap-4">
            {SOCIAL.map(({ name, href, Icon }) => (
              <li key={name}>
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={name}
                  className="focus-ring hover:text-brand glide-quick block transition hover:-translate-y-1 motion-reduce:transform-none"
                >
                  <Icon />
                </a>
              </li>
            ))}
          </ul>
          <ul className="desktop:static tablet:absolute tablet:end-0 tablet:top-15 flex items-center gap-6">
            <li>
              <KitLink href={FULL_ROUTES_PATH.STORE.ORDERS} className={QUIET}>
                {t('footer.orders')}
              </KitLink>
            </li>
            <li>
              <button type="button" lang={currentLanguage === 'ar' ? 'en' : 'ar'} onClick={handleLanguage} className={QUIET}>
                {t('footer.language')}
              </button>
            </li>
          </ul>
        </div>
      </div>
      <div className="store-column mb-12 border-t border-white/12 pt-10">
        <MoreLinks />
      </div>
      <p lang="en" dir="ltr" className="type-body-strong px-6 pb-8 text-center text-white/50">
        Made with love by Sherif Fouad
      </p>
    </footer>
  );
};
