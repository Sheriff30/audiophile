export type Category = 'headphones' | 'speakers' | 'earphones';

export type ProductSlug =
  | 'xx99-mark-two-headphones'
  | 'xx99-mark-one-headphones'
  | 'xx59-headphones'
  | 'zx9-speaker'
  | 'zx7-speaker'
  | 'yx1-earphones';

export type ProductForReadDto = {
  slug: ProductSlug;
  category: Category;
  isNew: boolean;
  /** Whole US dollars. */
  price: number;
  /** How many of each item is in the box, matching `includes` in the catalogue texts. */
  quantities: number[];
  others: ProductSlug[];
};

export type CartLine = { slug: ProductSlug; quantity: number };

export type PaymentMethod = 'e-money' | 'cash';

export type OrderForCreateDto = {
  /** Made in the browser, so sending the same order twice stores it once. */
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  zip: string;
  city: string;
  country: string;
  payment: PaymentMethod;
  items: CartLine[];
};

export type OrderForReadDto = {
  id: string;
  number: number;
  createdAt: string;
  subtotal: number;
  shipping: number;
  vat: number;
  total: number;
  items: (CartLine & { price: number })[];
};
