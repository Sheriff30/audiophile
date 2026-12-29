import { Conditional } from '@components/utils';

import { KitLink, useCart, useLists } from '@contexts';
import { useShelf } from '@hooks/queries';
import { useAppTranslation, useAuth } from '@hooks/shared';

import { findProduct } from '@constants';
import { FULL_ROUTES_PATH } from '@routes';
import { ProductTile, storeButton } from '@views/store';

/** What the visitor kept for later. */
function SavedPage() {
  const { t } = useAppTranslation('shop');
  const { isAuthed } = useAuth();
  const { saved } = useLists();
  const { addAll } = useCart();
  const { nowOf } = useShelf();

  const products = saved.flatMap((slug) => findProduct(slug) ?? []);
  const buyable = products.filter(({ slug }) => !nowOf(slug).isGone);
  const handleAll = () =>
    addAll(
      buyable.map(({ slug, colours }) => ({
        slug,
        colour: colours.find((colour) => nowOf(slug).stockOf(colour) !== 0) ?? colours[0],
        quantity: 1,
      })),
    );

  return (
    <div className="store-column tablet:py-20 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="type-h3">{t('saved.title')}</h1>
          <p className="type-body text-quiet mt-2">{t(isAuthed ? 'saved.everywhere' : 'saved.here')}</p>
        </div>
        <Conditional.If condition={buyable.length > 1}>
          <button type="button" onClick={handleAll} className={storeButton({ tone: 'outline' })}>
            {t('saved.addAll')}
          </button>
        </Conditional.If>
      </div>

      <Conditional>
        <Conditional.If condition={products.length > 0}>
          <ul className="tablet:grid-cols-3 desktop:grid-cols-4 phone:grid-cols-2 mt-10 grid gap-x-6 gap-y-12">
            {products.map((product) => (
              <li key={product.slug}>
                <ProductTile product={product} />
              </li>
            ))}
          </ul>
        </Conditional.If>
        <Conditional.Else>
          <div className="flex flex-col items-center gap-8 py-24 text-center">
            <p className="type-body text-quiet max-w-md">{t('saved.empty')}</p>
            <KitLink href={FULL_ROUTES_PATH.STORE.SHOP} className={storeButton()}>
              {t('shop.all')}
            </KitLink>
          </div>
        </Conditional.Else>
      </Conditional>
    </div>
  );
}

export default SavedPage;
