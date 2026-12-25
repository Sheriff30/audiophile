/** The part of the shared Supabase project that belongs to this app: the `audiophile` schema. */
type Tables = {
  products: {
    Row: { slug: string; category: string; price: number };
    Insert: never;
    Update: never;
    Relationships: [];
  };
  orders: {
    Row: {
      id: string;
      number: number;
      user_id: string | null;
      name: string;
      email: string;
      phone: string;
      address: string;
      zip: string;
      city: string;
      country: string;
      payment: string;
      subtotal: number;
      shipping: number;
      vat: number;
      total: number;
      created_at: string;
    };
    Insert: never;
    Update: never;
    Relationships: [];
  };
  order_items: {
    Row: { order_id: string; slug: string; quantity: number; price: number };
    Insert: never;
    Update: never;
    Relationships: [
      {
        foreignKeyName: 'order_items_order_id_fkey';
        columns: ['order_id'];
        isOneToOne: false;
        referencedRelation: 'orders';
        referencedColumns: ['id'];
      },
    ];
  };
};

export type Database = {
  audiophile: {
    Tables: Tables;
    Views: Record<never, never>;
    Functions: {
      place_order: {
        Args: {
          order_id: string;
          name: string;
          email: string;
          phone: string;
          address: string;
          zip: string;
          city: string;
          country: string;
          payment: string;
          items: { slug: string; quantity: number }[];
        };
        Returns: unknown;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
