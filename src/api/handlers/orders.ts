import type { CartLine, OrderForCreateDto, OrderForReadDto } from '@app-types';

// Loaded when an order is placed or looked up, so browsing the shop never downloads Supabase.
const client = async () => (await import('@api/config/SupabaseClient')).supabase;

type Placed = { id: string; number: number; created_at: string; subtotal: number; shipping: number; vat: number; total: number };

export const ordersApi = {
  /** Places the order and answers with what the database charged. Sending the same id again stores nothing new. */
  async create({ id, items, ...details }: OrderForCreateDto): Promise<Omit<OrderForReadDto, 'items'>> {
    const { data, error } = await (await client()).rpc('place_order', { order_id: id, ...details, items });
    if (error) throw error;
    const { created_at: createdAt, ...order } = data as Placed;
    return { ...order, createdAt };
  },

  /** The signed-in buyer's own orders, newest first. */
  async getMine(): Promise<OrderForReadDto[]> {
    const { data, error } = await (
      await client()
    )
      .from('orders')
      .select('id, number, created_at, subtotal, shipping, vat, total, order_items(slug, quantity, price)')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data.map(({ created_at: createdAt, order_items: items, ...order }) => ({
      ...order,
      createdAt,
      items: items as (CartLine & { price: number })[],
    }));
  },
};
