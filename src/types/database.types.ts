export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  audiophile: {
    Tables: {
      addresses: {
        Row: {
          id: string;
          user_id: string;
          label: string;
          name: string;
          phone: string;
          address: string;
          zip: string;
          city: string;
          country: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          user_id?: string;
          label: string;
          name: string;
          phone: string;
          address: string;
          zip: string;
          city: string;
          country: string;
          created_at?: string;
        };
        Update: {
          id?: string;
          user_id?: string;
          label?: string;
          name?: string;
          phone?: string;
          address?: string;
          zip?: string;
          city?: string;
          country?: string;
          created_at?: string;
        };
        Relationships: [];
      };
      alerts: {
        Row: {
          user_id: string;
          slug: string;
          colour: string;
          created_at: string;
        };
        Insert: {
          user_id?: string;
          slug: string;
          colour: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          slug?: string;
          colour?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'alerts_slug_colour_fkey';
            columns: ['slug', 'colour'];
            isOneToOne: false;
            referencedRelation: 'variants';
            referencedColumns: ['slug', 'colour'];
          },
        ];
      };
      carts: {
        Row: {
          user_id: string;
          lines: Json;
          updated_at: string;
        };
        Insert: {
          user_id?: string;
          lines: Json;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          lines?: Json;
          updated_at?: string;
        };
        Relationships: [];
      };
      coupons: {
        Row: {
          code: string;
          kind: 'percent' | 'amount' | 'delivery';
          value: number;
          minimum: number;
          category: string | null;
          uses: number;
          most: number | null;
          ends_at: string | null;
          is_on: boolean;
          created_at: string;
        };
        Insert: {
          code: string;
          kind: 'percent' | 'amount' | 'delivery';
          value?: number;
          minimum?: number;
          category?: string | null;
          uses?: number;
          most?: number | null;
          ends_at?: string | null;
          is_on?: boolean;
          created_at?: string;
        };
        Update: {
          code?: string;
          kind?: 'percent' | 'amount' | 'delivery';
          value?: number;
          minimum?: number;
          category?: string | null;
          uses?: number;
          most?: number | null;
          ends_at?: string | null;
          is_on?: boolean;
          created_at?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          order_id: string;
          slug: string;
          quantity: number;
          price: number;
          colour: string;
        };
        Insert: {
          order_id: string;
          slug: string;
          quantity: number;
          price: number;
          colour?: string;
        };
        Update: {
          order_id?: string;
          slug?: string;
          quantity?: number;
          price?: number;
          colour?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'order_items_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'order_items_slug_fkey';
            columns: ['slug'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['slug'];
          },
        ];
      };
      order_steps: {
        Row: {
          order_id: string;
          state: string;
          at: string;
        };
        Insert: {
          order_id: string;
          state: string;
          at?: string;
        };
        Update: {
          order_id?: string;
          state?: string;
          at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'order_steps_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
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
          payment: 'e-money' | 'cash';
          subtotal: number;
          shipping: number;
          vat: number;
          total: number;
          created_at: string;
          state: 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
          method: 'standard' | 'express' | 'collect';
          coupon: string | null;
          discount: number;
          points_used: number;
          points_worth: number;
          wrap: number;
          note: string | null;
        };
        Insert: {
          id: string;
          number?: number;
          user_id?: string | null;
          name: string;
          email: string;
          phone: string;
          address: string;
          zip: string;
          city: string;
          country: string;
          payment: 'e-money' | 'cash';
          subtotal: number;
          shipping: number;
          vat: number;
          total: number;
          created_at?: string;
          state?: 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
          method?: 'standard' | 'express' | 'collect';
          coupon?: string | null;
          discount?: number;
          points_used?: number;
          points_worth?: number;
          wrap?: number;
          note?: string | null;
        };
        Update: {
          id?: string;
          number?: number;
          user_id?: string | null;
          name?: string;
          email?: string;
          phone?: string;
          address?: string;
          zip?: string;
          city?: string;
          country?: string;
          payment?: 'e-money' | 'cash';
          subtotal?: number;
          shipping?: number;
          vat?: number;
          total?: number;
          created_at?: string;
          state?: 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
          method?: 'standard' | 'express' | 'collect';
          coupon?: string | null;
          discount?: number;
          points_used?: number;
          points_worth?: number;
          wrap?: number;
          note?: string | null;
        };
        Relationships: [];
      };
      points: {
        Row: {
          id: number;
          user_id: string;
          order_id: string | null;
          amount: number;
          why: 'order' | 'spent' | 'cancelled' | 'review' | 'gift';
          created_at: string;
        };
        Insert: {
          id?: number;
          user_id: string;
          order_id?: string | null;
          amount: number;
          why: 'order' | 'spent' | 'cancelled' | 'review' | 'gift';
          created_at?: string;
        };
        Update: {
          id?: number;
          user_id?: string;
          order_id?: string | null;
          amount?: number;
          why?: 'order' | 'spent' | 'cancelled' | 'review' | 'gift';
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'points_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
        ];
      };
      products: {
        Row: {
          slug: string;
          category: 'headphones' | 'speakers' | 'earphones' | 'turntables' | 'electronics' | 'accessories';
          price: number;
          was: number | null;
          rank: number;
          stars_sum: number;
          stars_count: number;
        };
        Insert: {
          slug: string;
          category: 'headphones' | 'speakers' | 'earphones' | 'turntables' | 'electronics' | 'accessories';
          price: number;
          was?: number | null;
          rank?: number;
          stars_sum?: number;
          stars_count?: number;
        };
        Update: {
          slug?: string;
          category?: 'headphones' | 'speakers' | 'earphones' | 'turntables' | 'electronics' | 'accessories';
          price?: number;
          was?: number | null;
          rank?: number;
          stars_sum?: number;
          stars_count?: number;
        };
        Relationships: [];
      };
      questions: {
        Row: {
          id: string;
          slug: string;
          user_id: string | null;
          author: string;
          body: string;
          lang: 'en' | 'ar';
          answer: string | null;
          is_sample: boolean;
          answered_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          user_id?: string | null;
          author: string;
          body: string;
          lang: 'en' | 'ar';
          answer?: string | null;
          is_sample?: boolean;
          answered_at?: string | null;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          user_id?: string | null;
          author?: string;
          body?: string;
          lang?: 'en' | 'ar';
          answer?: string | null;
          is_sample?: boolean;
          answered_at?: string | null;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'questions_slug_fkey';
            columns: ['slug'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['slug'];
          },
        ];
      };
      returns: {
        Row: {
          id: string;
          order_id: string;
          slug: string;
          colour: string;
          quantity: number;
          reason: 'sound' | 'fit' | 'faulty' | 'wrong' | 'other';
          note: string | null;
          state: 'asked' | 'approved' | 'refused' | 'refunded';
          created_at: string;
        };
        Insert: {
          id?: string;
          order_id: string;
          slug: string;
          colour: string;
          quantity: number;
          reason: 'sound' | 'fit' | 'faulty' | 'wrong' | 'other';
          note?: string | null;
          state?: 'asked' | 'approved' | 'refused' | 'refunded';
          created_at?: string;
        };
        Update: {
          id?: string;
          order_id?: string;
          slug?: string;
          colour?: string;
          quantity?: number;
          reason?: 'sound' | 'fit' | 'faulty' | 'wrong' | 'other';
          note?: string | null;
          state?: 'asked' | 'approved' | 'refused' | 'refunded';
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'returns_order_id_fkey';
            columns: ['order_id'];
            isOneToOne: false;
            referencedRelation: 'orders';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'returns_order_id_slug_colour_fkey';
            columns: ['order_id', 'slug', 'colour'];
            isOneToOne: false;
            referencedRelation: 'order_items';
            referencedColumns: ['order_id', 'slug', 'colour'];
          },
        ];
      };
      review_votes: {
        Row: {
          review_id: string;
          user_id: string;
        };
        Insert: {
          review_id: string;
          user_id?: string;
        };
        Update: {
          review_id?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'review_votes_review_id_fkey';
            columns: ['review_id'];
            isOneToOne: false;
            referencedRelation: 'reviews';
            referencedColumns: ['id'];
          },
        ];
      };
      reviews: {
        Row: {
          id: string;
          slug: string;
          user_id: string | null;
          author: string;
          stars: number;
          title: string;
          body: string;
          lang: 'en' | 'ar';
          is_verified: boolean;
          is_sample: boolean;
          state: 'waiting' | 'shown' | 'hidden';
          helpful: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          slug: string;
          user_id?: string | null;
          author: string;
          stars: number;
          title: string;
          body: string;
          lang: 'en' | 'ar';
          is_verified?: boolean;
          is_sample?: boolean;
          state?: 'waiting' | 'shown' | 'hidden';
          helpful?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          slug?: string;
          user_id?: string | null;
          author?: string;
          stars?: number;
          title?: string;
          body?: string;
          lang?: 'en' | 'ar';
          is_verified?: boolean;
          is_sample?: boolean;
          state?: 'waiting' | 'shown' | 'hidden';
          helpful?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'reviews_slug_fkey';
            columns: ['slug'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['slug'];
          },
        ];
      };
      saved: {
        Row: {
          user_id: string;
          slug: string;
          created_at: string;
        };
        Insert: {
          user_id?: string;
          slug: string;
          created_at?: string;
        };
        Update: {
          user_id?: string;
          slug?: string;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'saved_slug_fkey';
            columns: ['slug'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['slug'];
          },
        ];
      };
      staff: {
        Row: {
          user_id: string;
        };
        Insert: {
          user_id: string;
        };
        Update: {
          user_id?: string;
        };
        Relationships: [];
      };
      variants: {
        Row: {
          slug: string;
          colour: string;
          stock: number;
          usual: number;
          position: number;
          touched_at: string;
        };
        Insert: {
          slug: string;
          colour: string;
          stock: number;
          usual: number;
          position: number;
          touched_at?: string;
        };
        Update: {
          slug?: string;
          colour?: string;
          stock?: number;
          usual?: number;
          position?: number;
          touched_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'variants_slug_fkey';
            columns: ['slug'];
            isOneToOne: false;
            referencedRelation: 'products';
            referencedColumns: ['slug'];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      ask_question: {
        Args: { p_slug: string; p_body: string; p_lang: string };
        Returns: undefined;
      };
      ask_return: {
        Args: { p_id: string; p_email: string; p_slug: string; p_colour: string; p_quantity: number; p_reason: string; p_note: string };
        Returns: Json;
      };
      cancel_order: {
        Args: { p_id: string; p_email: string };
        Returns: Json;
      };
      checkout: {
        Args: { details: Json; items: Json };
        Returns: Json;
      };
      find_coupon: {
        Args: { p_code: string };
        Returns: Json;
      };
      is_staff: {
        Args: never;
        Returns: boolean;
      };
      office_answer: {
        Args: { p_id: string; p_answer: string };
        Returns: undefined;
      };
      office_coupon: {
        Args: { p_code: string; p_kind: string; p_value: number; p_minimum: number; p_category: string; p_is_on: boolean };
        Returns: undefined;
      };
      office_order: {
        Args: { p_id: string; p_state: string };
        Returns: undefined;
      };
      office_price: {
        Args: { p_slug: string; p_price: number; p_was: number };
        Returns: undefined;
      };
      office_return: {
        Args: { p_id: string; p_state: string };
        Returns: undefined;
      };
      office_review: {
        Args: { p_id: string; p_state: string };
        Returns: undefined;
      };
      office_stock: {
        Args: { p_slug: string; p_colour: string; p_stock: number };
        Returns: undefined;
      };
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
          items: Json;
        };
        Returns: Json;
      };
      shelf: {
        Args: never;
        Returns: Json;
      };
      track_order: {
        Args: { p_number: number; p_email: string };
        Returns: Json;
      };
      write_review: {
        Args: { p_slug: string; p_stars: number; p_title: string; p_body: string; p_lang: string };
        Returns: string;
      };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};
