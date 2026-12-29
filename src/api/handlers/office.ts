import type { OfficeAction, OfficeCouponDto, OfficeData, OfficeReturnDto } from '@app-types';

import { ordersApi } from './orders';
import { shopApi, toQuestion, toReview } from './shop';

const client = async () => (await import('@api/config/SupabaseClient')).supabase;

const rows = <T>({ data, error }: { data: unknown; error: unknown }): T => {
  if (error) throw error;
  return data as T;
};

type ReturnRow = Omit<OfficeReturnDto, 'orderId' | 'createdAt'> & { order_id: string; created_at: string };
type CouponRow = Omit<OfficeCouponDto, 'isOn'> & { is_on: boolean };

/** The real shop, for the people who work in it. The database answers no one else. */
export const officeApi = {
  async isStaff(): Promise<boolean> {
    return rows<boolean>(await (await client()).rpc('is_staff'));
  },

  async getAll(): Promise<OfficeData> {
    const supabase = await client();
    const [orders, shelf, reviews, questions, returns, coupons] = await Promise.all([
      ordersApi.getAll(),
      shopApi.getShelf(),
      supabase.from('reviews').select('*').order('created_at', { ascending: false }).limit(300),
      supabase.from('questions').select('*').order('created_at', { ascending: false }).limit(300),
      supabase.from('returns').select('*').order('created_at', { ascending: false }).limit(300),
      supabase.from('coupons').select('code, kind, value, minimum, category, uses, is_on').order('created_at'),
    ]);
    return {
      orders,
      shelf,
      reviews: rows<Parameters<typeof toReview>[0][]>(reviews).map((row) => toReview(row, null)),
      questions: rows<Parameters<typeof toQuestion>[0][]>(questions).map(toQuestion),
      returns: rows<ReturnRow[]>(returns).map(({ order_id: orderId, created_at: createdAt, ...row }) => ({ ...row, orderId, createdAt })),
      coupons: rows<CouponRow[]>(coupons).map(({ is_on: isOn, ...row }) => ({ ...row, isOn })),
    };
  },

  async act(action: OfficeAction): Promise<void> {
    const supabase = await client();
    switch (action.type) {
      case 'order':
        rows(await supabase.rpc('office_order', { p_id: action.id, p_state: action.state }));
        break;
      case 'stock':
        rows(await supabase.rpc('office_stock', { p_slug: action.slug, p_colour: action.colour, p_stock: action.stock }));
        break;
      case 'price':
        // The generated type has no nulls for a function's arguments; the database takes one here.
        rows(await supabase.rpc('office_price', { p_slug: action.slug, p_price: action.price, p_was: action.was as number }));
        break;
      case 'review':
        rows(await supabase.rpc('office_review', { p_id: action.id, p_state: action.state }));
        break;
      case 'answer':
        rows(await supabase.rpc('office_answer', { p_id: action.id, p_answer: action.answer }));
        break;
      case 'return':
        rows(await supabase.rpc('office_return', { p_id: action.id, p_state: action.state }));
        break;
      case 'coupon': {
        const { code, kind, value, minimum, category, isOn } = action.coupon;
        const answer = await supabase.rpc('office_coupon', {
          p_code: code,
          p_kind: kind,
          p_value: value,
          p_minimum: minimum,
          p_category: category as string,
          p_is_on: isOn,
        });
        rows(answer);
      }
    }
  },
};
