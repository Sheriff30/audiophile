import { useParams } from 'react-router';

import { Spinner } from '@components/ui';

import { useMyOrdersQuery } from '@hooks/queries';

import { OrderDetail } from '@views/orders';
import { GoBack } from '@views/store/GoBack';

import { NotFound } from '@routes/RoutePlaceholders';

/** One of the signed-in buyer's own orders. */
function OrderPage() {
  const { number } = useParams();
  const { data: orders, isPending, isFetching } = useMyOrdersQuery();
  const order = orders?.find((one) => String(one.number) === number);

  // One just placed isn't in the list this page may already hold.
  if (isPending || (!order && isFetching)) return <Spinner size="lg" className="mx-auto my-40" />;
  if (!order) return <NotFound />;

  return (
    <div className="store-column pb-20">
      <div className="mb-8 print:hidden">
        <GoBack />
      </div>
      <OrderDetail order={order} email={null} />
    </div>
  );
}

export default OrderPage;
