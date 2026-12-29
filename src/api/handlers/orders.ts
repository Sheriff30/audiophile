import type { CartLine, OrderForCreateDto, OrderForReadDto, OrderReturnDto, OrderState, ReturnForCreateDto } from '@app-types';

// Loaded when an order is placed or looked up, so browsing the shop never downloads Supabase.
const client = async () => (await import('@api/config/SupabaseClient')).supabase;

/** An order as the database writes it, from a function or from the tables. */
export type OrderRow = Omit<OrderForReadDto, 'createdAt' | 'pointsUsed' | 'pointsWorth' | 'items' | 'steps'> & {
  created_at: string;
  points_used: number;
  points_worth: number;
  order_items: (CartLine & { price: number })[] | null;
  order_steps: { state: OrderState; at: string }[] | null;
  returns: OrderReturnDto[] | null;
};

const ORDER =
  'id, number, created_at, state, method, payment, name, email, phone, address, zip, city, country, coupon, note, subtotal, discount, points_used, points_worth, shipping, wrap, vat, total, order_items(slug, colour, quantity, price), order_steps(state, at), returns(slug, colour, quantity, reason, state)';

export const toOrder = ({
  created_at: createdAt,
  points_used: pointsUsed,
  points_worth: pointsWorth,
  order_items: items,
  order_steps: steps,
  returns,
  ...order
}: OrderRow): OrderForReadDto => ({
  ...order,
  createdAt,
  pointsUsed,
  pointsWorth,
  items: items ?? [],
  steps: (steps ?? []).toSorted((a, b) => Date.parse(a.at) - Date.parse(b.at)),
  returns: returns ?? [],
});

/** The database's own refusals say what was wrong in `details`; anything else is a failure to get through. */
export type Refusal = 'stock' | 'price' | 'coupon' | 'points' | 'state';
export const toRefusal = (error: unknown): { reason: Refusal; hint: string } | null => {
  const { code, details, hint } = (error ?? {}) as { code?: string; details?: string; hint?: string };
  return code === 'P0001' && details ? { reason: details as Refusal, hint: hint ?? '' } : null;
};

const answer = ({ data, error }: { data: unknown; error: unknown }): OrderForReadDto => {
  if (error) throw error;
  return toOrder(data as OrderRow);
};

export const ordersApi = {
  /** Places the order and answers with what the database charged. Sending the same id again stores nothing new. */
  async create({ items, ...details }: OrderForCreateDto): Promise<OrderForReadDto> {
    return answer(await (await client()).rpc('checkout', { details, items }));
  },

  /** The signed-in buyer's own orders, newest first. */
  async getMine(userId: string): Promise<OrderForReadDto[]> {
    const { data, error } = await (
      await client()
    )
      .from('orders')
      .select(ORDER)
      .eq('user_id', userId)
      .order('created_at', { ascending: false });
    if (error) throw error;
    return (data as unknown as OrderRow[]).map(toOrder);
  },

  /** Every order, for the people who work here. */
  async getAll(): Promise<OrderForReadDto[]> {
    const { data, error } = await (await client()).from('orders').select(ORDER).order('created_at', { ascending: false }).limit(500);
    if (error) throw error;
    return (data as unknown as OrderRow[]).map(toOrder);
  },

  /** For someone who bought without an account. Null when no order has both. */
  async track(number: number, email: string): Promise<OrderForReadDto | null> {
    const { data, error } = await (await client()).rpc('track_order', { p_number: number, p_email: email });
    if (error) throw error;
    return data ? toOrder(data as unknown as OrderRow) : null;
  },

  async cancel(id: string, email: string | null): Promise<OrderForReadDto> {
    return answer(await (await client()).rpc('cancel_order', { p_id: id, p_email: email ?? '' }));
  },

  async askReturn({ orderId, email, slug, colour, quantity, reason, note }: ReturnForCreateDto): Promise<OrderForReadDto> {
    return answer(
      await (
        await client()
      ).rpc('ask_return', {
        p_id: orderId,
        p_email: email ?? '',
        p_slug: slug,
        p_colour: colour,
        p_quantity: quantity,
        p_reason: reason,
        p_note: note,
      }),
    );
  },
};
