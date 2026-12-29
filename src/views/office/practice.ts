import type {
  CartLine,
  Colour,
  OfficeAction,
  OfficeData,
  OrderForReadDto,
  OrderState,
  ProductSlug,
  QuestionForReadDto,
  ReviewForReadDto,
  Shelf,
} from '@app-types';

import { toTotals } from '@contexts';

import { PRODUCTS } from '@constants';

const DAY = 86_400_000;
const DAYS = 120;
const NAMES = [
  'Karim Nabil', 'Daniel Okafor', 'Marek Sowa', 'Omar Galal', 'Peter Holt', 'Samir Kamel', 'Luca Bianchi', 'Adam Whitlock', 'Tarek Aziz',
  'Hugo Martin', 'Ziad Mansour', 'Oscar Lind', 'Nabil Fahmy', 'Erik Jansen', 'Simon Park', 'Rashid Bakr', 'Anton Gruber', 'Hany Saleh',
  'Ben Rowe', 'Khaled Darwish', 'Willem Kok', 'Yassin Rady', 'Philip Nash', 'Magdi Hassan', 'Lars Thorsen', 'Ali Zaki', 'Colin Frost', 'Mina Girgis',
]; // prettier-ignore
const CITIES = [
  ['New York', 'United States'],
  ['Cairo', 'Egypt'],
  ['Berlin', 'Germany'],
  ['Alexandria', 'Egypt'],
  ['Oslo', 'Norway'],
  ['Dubai', 'United Arab Emirates'],
] as const;

/** The same numbers in the same order each time, so the practice shop is the same shop on every visit. */
function makeRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const PATH: OrderState[] = ['placed', 'packed', 'shipped', 'delivered'];

function makeOrders(now: number): OrderForReadDto[] {
  const random = makeRandom(20261);
  const pick = <T>(items: readonly T[]) => items[Math.floor(random() * items.length)];
  const byRank = PRODUCTS.flatMap((product) => Array.from({ length: Math.max(1, Math.round(product.rank / 120)) }, () => product));
  const today = Math.floor(now / DAY) * DAY;
  const orders: OrderForReadDto[] = [];

  for (let day = DAYS; day >= 0; day -= 1) {
    const at = today - day * DAY;
    const isWeekend = [0, 6].includes(new Date(at).getUTCDay());
    // A shop that is slowly doing better, and busier at the weekend.
    const count = Math.floor(random() * 2.6 + (DAYS - day) / 60 + (isWeekend ? 1.2 : 0));
    for (let index = 0; index < count; index += 1) {
      const placed = Math.min(at + Math.floor((8 + random() * 14) * 3_600_000), now - 600_000);
      const first = pick(byRank);
      const also = random() < 0.38 ? PRODUCTS.find(({ slug }) => slug === pick(first.goesWith)) : undefined;
      const items = [first, ...(also ? [also] : [])].map(({ slug, colours, price }) => ({
        slug,
        colour: pick(colours),
        quantity: price < 100 && random() < 0.3 ? 2 : 1,
        price,
      }));
      const hours = (now - placed) / 3_600_000;
      const isCancelled = random() < 0.04;
      const reached = hours > 110 ? 3 : hours > 40 ? 2 : hours > 14 ? 1 : 0;
      const method = random() < 0.7 ? 'standard' : random() < 0.6 ? 'express' : 'collect';
      const isWrapped = random() < 0.12;
      const totals = toTotals(items, { method, isWrapped });
      const name = pick(NAMES);
      const [city, country] = pick(CITIES);
      orders.push({
        id: `practice-${orders.length}`,
        number: 4001 + orders.length,
        createdAt: new Date(placed).toISOString(),
        state: isCancelled ? 'cancelled' : PATH[reached],
        method,
        payment: random() < 0.6 ? 'e-money' : 'cash',
        name,
        email: `${name.toLowerCase().replace(' ', '.')}@example.com`,
        phone: `+1 202-555-01${String(Math.floor(random() * 90) + 10)}`,
        address: `${Math.floor(random() * 180) + 2} Harbour Street`,
        zip: String(10000 + Math.floor(random() * 80000)),
        city,
        country,
        coupon: null,
        note: isWrapped ? 'Happy birthday!' : null,
        subtotal: totals.subtotal,
        discount: 0,
        pointsUsed: 0,
        pointsWorth: 0,
        shipping: totals.shipping,
        wrap: totals.wrap,
        vat: totals.vat,
        total: totals.total,
        items,
        steps: isCancelled
          ? [{ state: 'placed', at: new Date(placed).toISOString() }]
          : PATH.slice(0, reached + 1).map((state, step) => ({
              state,
              at: new Date(placed + [0, 14, 40, 110][step] * 3_600_000).toISOString(),
            })),
        returns: [],
      });
    }
  }
  return orders.toReversed();
}

const REVIEWS: Pick<ReviewForReadDto, 'slug' | 'author' | 'stars' | 'title' | 'body' | 'lang'>[] = [
  {
    slug: 'zx2-portable-speaker',
    author: 'Oscar L.',
    stars: 5,
    title: 'Left it on the roof',
    body: 'It rained. It was still playing in the morning.',
    lang: 'en',
  },
  {
    slug: 'xx40-headphones',
    author: 'خالد د.',
    stars: 2,
    title: 'ضيقة عليا',
    body: 'الصوت ممتاز بس بعد ساعتين بحس بيها. ممكن أبدلها؟',
    lang: 'ar',
  },
  {
    slug: 'record-brush',
    author: 'Ben R.',
    stars: 4,
    title: 'Does one thing',
    body: 'And does it well. The bottle could be bigger.',
    lang: 'en',
  },
  {
    slug: 'ax1-amplifier',
    author: 'CHEAPWATTS',
    stars: 1,
    title: 'BUY FROM ME INSTEAD',
    body: 'Better prices at my shop, write to me.',
    lang: 'en',
  },
];
const QUESTIONS: Pick<QuestionForReadDto, 'slug' | 'author' | 'body' | 'lang'>[] = [
  { slug: 'zx20-soundbar', author: 'Lars T.', body: 'Will it fit under a 43-inch television with 6 cm of space?', lang: 'en' },
  { slug: 'tt1-turntable', author: 'منصور', body: 'الإبرة بتتغير لوحدها ولا لازم الراس كله؟', lang: 'ar' },
  { slug: 'dx1-dac', author: 'Colin F.', body: 'Can I leave it on all day?', lang: 'en' },
];

/** A shop to practise on: four months of made-up orders, a stock room, and people waiting for an answer. */
export function makePractice(now: number): OfficeData {
  const random = makeRandom(77);
  const orders = makeOrders(now);
  const shelf = Object.fromEntries(
    PRODUCTS.map(({ slug, colours, price, was, rank }) => [
      slug,
      {
        price,
        was,
        rank,
        stars: 0,
        reviews: 0,
        stock: Object.fromEntries(
          colours.map((colour) => [colour, random() < 0.07 ? 0 : 1 + Math.floor(random() ** 1.4 * Math.max(6, rank / 22))]),
        ),
      },
    ]),
  ) as Shelf;
  const ago = (hours: number) => new Date(now - hours * 3_600_000).toISOString();
  const arrived = orders.filter(({ state }) => state === 'delivered').slice(0, 3);

  return {
    orders,
    shelf,
    reviews: REVIEWS.map((review, index) => ({
      ...review,
      id: `practice-review-${index}`,
      isVerified: index < 3,
      isSample: false,
      isMine: false,
      state: 'waiting',
      helpful: 0,
      createdAt: ago(5 + index * 9),
    })),
    questions: QUESTIONS.map((question, index) => ({
      ...question,
      id: `practice-question-${index}`,
      answer: null,
      isSample: false,
      createdAt: ago(3 + index * 14),
    })),
    returns: arrived.map(({ id, items: [{ slug, colour }] }, index) => ({
      id: `practice-return-${index}`,
      orderId: id,
      slug,
      colour,
      quantity: 1,
      reason: (['fit', 'faulty', 'sound'] as const)[index],
      note: [null, 'The left side crackles when I turn it up.', null][index],
      state: 'asked',
      createdAt: ago(8 + index * 20),
    })),
    coupons: [
      { code: 'WELCOME10', kind: 'percent', value: 10, minimum: 0, category: null, uses: 184, isOn: true },
      { code: 'VINYL15', kind: 'percent', value: 15, minimum: 500, category: 'turntables', uses: 23, isOn: true },
      { code: 'SUMMER', kind: 'amount', value: 40, minimum: 300, category: null, uses: 311, isOn: false },
    ],
  };
}

const putBack = (shelf: Shelf, lines: Pick<CartLine, 'slug' | 'colour' | 'quantity'>[]): Shelf => {
  const next = { ...shelf };
  for (const { slug, colour, quantity } of lines) {
    next[slug] = { ...next[slug], stock: { ...next[slug].stock, [colour]: (next[slug].stock[colour] ?? 0) + quantity } };
  }
  return next;
};
const setItem = (shelf: Shelf, slug: ProductSlug, change: Partial<Shelf[ProductSlug]>): Shelf => ({
  ...shelf,
  [slug]: { ...shelf[slug], ...change },
});
const setStock = (shelf: Shelf, slug: ProductSlug, colour: Colour, stock: number) =>
  setItem(shelf, slug, { stock: { ...shelf[slug].stock, [colour]: stock } });

/** What the database does for the real shop, done to the practice one. */
export function apply(data: OfficeData, action: OfficeAction, now: number): OfficeData {
  switch (action.type) {
    case 'order': {
      const order = data.orders.find(({ id }) => id === action.id);
      if (!order || order.state === 'delivered' || order.state === 'cancelled') return data;
      const moved = { ...order, state: action.state, steps: [...order.steps, { state: action.state, at: new Date(now).toISOString() }] };
      return {
        ...data,
        orders: data.orders.map((one) => (one.id === action.id ? moved : one)),
        shelf: action.state === 'cancelled' ? putBack(data.shelf, order.items) : data.shelf,
      };
    }
    case 'stock':
      return { ...data, shelf: setStock(data.shelf, action.slug, action.colour, action.stock) };
    case 'price':
      return { ...data, shelf: setItem(data.shelf, action.slug, { price: action.price, was: action.was }) };
    case 'review':
      return { ...data, reviews: data.reviews.map((review) => (review.id === action.id ? { ...review, state: action.state } : review)) };
    case 'answer':
      return {
        ...data,
        questions: data.questions.map((one) => (one.id === action.id ? { ...one, answer: action.answer.trim() || null } : one)),
      };
    case 'return': {
      const sent = data.returns.find(({ id }) => id === action.id);
      return {
        ...data,
        returns: data.returns.map((one) => (one.id === action.id ? { ...one, state: action.state } : one)),
        shelf: sent && action.state === 'refunded' ? putBack(data.shelf, [sent]) : data.shelf,
      };
    }
    case 'coupon': {
      const there = data.coupons.find(({ code }) => code === action.coupon.code);
      const next = { ...action.coupon, uses: there?.uses ?? 0 };
      return { ...data, coupons: there ? data.coupons.map((one) => (one.code === next.code ? next : one)) : [...data.coupons, next] };
    }
  }
}
