export type Category = 'headphones' | 'speakers' | 'earphones' | 'turntables' | 'electronics' | 'accessories';

export type ProductSlug =
  | 'xx99-mark-two-headphones'
  | 'xx99-mark-one-headphones'
  | 'xx59-headphones'
  | 'zx9-speaker'
  | 'zx7-speaker'
  | 'yx1-earphones'
  | 'xx80-open-headphones'
  | 'xx40-headphones'
  | 'xx21-headphones'
  | 'yx3-earbuds'
  | 'yx5-monitors'
  | 'zx2-portable-speaker'
  | 'zx4-smart-speaker'
  | 'zx5-bookshelf-speakers'
  | 'zx12-floor-speakers'
  | 'zx15-subwoofer'
  | 'zx20-soundbar'
  | 'tt1-turntable'
  | 'tt5-turntable'
  | 'ax1-amplifier'
  | 'ax9-valve-amplifier'
  | 'dx1-dac'
  | 'sx1-streamer'
  | 'headphone-stand'
  | 'woven-cable'
  | 'record-brush'
  | 'travel-case';

export type Colour = 'black' | 'white' | 'silver' | 'walnut' | 'oak' | 'graphite' | 'sand' | 'clay' | 'navy' | 'sage' | 'red';

export type Trait =
  | 'closed-back'
  | 'wired'
  | 'over-ear'
  | 'wireless'
  | 'pair'
  | 'noise-cancelling'
  | 'in-ear'
  | 'open-back'
  | 'foldable'
  | 'on-ear'
  | 'waterproof'
  | 'portable'
  | 'multiroom'
  | 'belt-drive'
  | 'phono-input'
  | 'valve'
  | 'headphone-output';

export type Spec =
  | 'driver'
  | 'power'
  | 'impedance'
  | 'response'
  | 'speeds'
  | 'drive'
  | 'inputs'
  | 'outputs'
  | 'connection'
  | 'battery'
  | 'length'
  | 'material'
  | 'weight';

export type ProductForReadDto = {
  slug: ProductSlug;
  category: Category;
  isNew: boolean;
  /** Whole US dollars. */
  price: number;
  /** What it cost before, while it is reduced. */
  was: number | null;
  /** How it sells next to the others. Orders the shop by "most popular"; never shown. */
  rank: number;
  /** How many of each item is in the box, matching `includes` in the catalogue texts. */
  quantities: number[];
  others: ProductSlug[];
  /** What is bought along with it. */
  goesWith: ProductSlug[];
  /** The first is the one its pictures start with. */
  colours: Colour[];
  traits: Trait[];
  /** How it plays each of `FREQUENCIES`, in decibels above or below the recording; null for what makes no sound itself. */
  curve: number[] | null;
  specs: Partial<Record<Spec, string>>;
  /** One of the design's six, with its own full set of pictures. */
  isFeatured: boolean;
  /** Has pictures from all the way round. */
  hasSpin: boolean;
};

export type CartLine = { slug: ProductSlug; colour: Colour; quantity: number };

export type PaymentMethod = 'e-money' | 'cash';
export type DeliveryMethod = 'standard' | 'express' | 'collect';

export type Coupon = {
  code: string;
  kind: 'percent' | 'amount' | 'delivery';
  value: number;
  /** What the goods it covers have to come to. */
  minimum: number;
  /** The one category it covers; null for all of them. */
  category: Category | null;
};

/** What changes about a product: from the database, a minute old at most. */
export type ShelfItem = {
  price: number;
  was: number | null;
  rank: number;
  /** All its stars added up. */
  stars: number;
  reviews: number;
  stock: Partial<Record<Colour, number>>;
};
export type Shelf = Record<ProductSlug, ShelfItem>;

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
  method: DeliveryMethod;
  coupon: string | null;
  points: number;
  wrap: boolean;
  note: string;
  /** The total the buyer was shown: the database refuses to charge another. */
  expected: number;
  items: CartLine[];
};

export type OrderState = 'placed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
export type ReturnState = 'asked' | 'approved' | 'refused' | 'refunded';
export type ReturnReason = 'sound' | 'fit' | 'faulty' | 'wrong' | 'other';

export type OrderReturnDto = { slug: ProductSlug; colour: Colour; quantity: number; reason: ReturnReason; state: ReturnState };

export type OrderForReadDto = {
  id: string;
  number: number;
  createdAt: string;
  state: OrderState;
  method: DeliveryMethod;
  payment: PaymentMethod;
  name: string;
  email: string;
  phone: string;
  address: string;
  zip: string;
  city: string;
  country: string;
  coupon: string | null;
  note: string | null;
  subtotal: number;
  discount: number;
  pointsUsed: number;
  pointsWorth: number;
  shipping: number;
  wrap: number;
  vat: number;
  total: number;
  items: (CartLine & { price: number })[];
  steps: { state: OrderState; at: string }[];
  returns: OrderReturnDto[];
};

export type ReturnForCreateDto = {
  orderId: string;
  /** For a guest: the e-mail the order was placed with. */
  email: string | null;
  slug: ProductSlug;
  colour: Colour;
  quantity: number;
  reason: ReturnReason;
  note: string;
};

export type ReviewState = 'waiting' | 'shown' | 'hidden';
export type ReviewForReadDto = {
  id: string;
  slug: ProductSlug;
  author: string;
  stars: number;
  title: string;
  body: string;
  lang: 'en' | 'ar';
  isVerified: boolean;
  /** Written for this demonstration, and marked so. */
  isSample: boolean;
  isMine: boolean;
  state: ReviewState;
  helpful: number;
  createdAt: string;
};
export type ReviewForCreateDto = { slug: ProductSlug; stars: number; title: string; body: string; lang: 'en' | 'ar' };

export type QuestionForReadDto = {
  id: string;
  slug: ProductSlug;
  author: string;
  body: string;
  lang: 'en' | 'ar';
  answer: string | null;
  isSample: boolean;
  createdAt: string;
};

export type AddressForWriteDto = {
  label: string;
  name: string;
  phone: string;
  address: string;
  zip: string;
  city: string;
  country: string;
};
export type AddressForReadDto = AddressForWriteDto & { id: string };

export type PointsEntryDto = { id: number; amount: number; why: 'order' | 'spent' | 'cancelled' | 'review' | 'gift'; at: string };
export type StockAlertDto = { slug: ProductSlug; colour: Colour };

export type OfficeReturnDto = OrderReturnDto & { id: string; orderId: string; note: string | null; createdAt: string };
export type OfficeCouponDto = Coupon & { uses: number; isOn: boolean };

/** Everything the back office works on. */
export type OfficeData = {
  orders: OrderForReadDto[];
  shelf: Shelf;
  reviews: ReviewForReadDto[];
  questions: QuestionForReadDto[];
  returns: OfficeReturnDto[];
  coupons: OfficeCouponDto[];
};

export type OfficeAction =
  | { type: 'order'; id: string; state: OrderState }
  | { type: 'stock'; slug: ProductSlug; colour: Colour; stock: number }
  | { type: 'price'; slug: ProductSlug; price: number; was: number | null }
  | { type: 'review'; id: string; state: ReviewState }
  | { type: 'answer'; id: string; answer: string }
  | { type: 'return'; id: string; state: ReturnState }
  | { type: 'coupon'; coupon: Omit<OfficeCouponDto, 'uses'> };
