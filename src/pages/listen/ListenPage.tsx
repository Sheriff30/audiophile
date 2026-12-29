import { useSearchParams } from 'react-router';

import { KitLink } from '@contexts';
import { useAppTranslation } from '@hooks/shared';

import { findProduct } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { Listen } from '@views/listen/Listen';
import { storeButton } from '@views/store';

/** The listening room: any two of the shop's products, one after the other, on the same music. */
function ListenPage() {
  const { t } = useAppTranslation('shop');
  const [params] = useSearchParams();
  const audible = (key: string) => {
    const product = findProduct(params.get(key) ?? undefined);
    return product?.curve ? product.slug : undefined;
  };

  return (
    <div className="store-column tablet:py-20 py-10">
      <h1 className="type-h2">{t('listen.title')}</h1>
      <p className="type-body text-quiet mt-4 mb-10 max-w-xl">{t('listen.text')}</p>
      <Listen first={audible('a') ?? 'xx99-mark-one-headphones'} second={audible('b') ?? 'zx2-portable-speaker'} />
      <div className="mt-10 flex flex-wrap items-center justify-between gap-6">
        <p className="type-body text-quiet max-w-md">{t('finder.invite')}</p>
        <KitLink href={FULL_ROUTES_PATH.STORE.FINDER} className={storeButton()}>
          {t('finder.start')}
        </KitLink>
      </div>
    </div>
  );
}

export default ListenPage;
