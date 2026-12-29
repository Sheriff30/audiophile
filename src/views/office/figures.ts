import type { Category, Colour, OfficeData, OrderForReadDto, ProductSlug } from '@app-types';

import { findProduct } from '@constants';

const DAY = 86_400_000;
export const PERIODS = [7, 30, 90] as const;
export type Period = (typeof PERIODS)[number];

const isKept = ({ state }: OrderForReadDto) => state !== 'cancelled';
const sum = (orders: OrderForReadDto[]) => orders.reduce((total, order) => total + order.total, 0);
const startOf = (time: number) => new Date(time).setHours(0, 0, 0, 0);

const isBetween = (from: number, to: number) => (order: OrderForReadDto) => {
  const at = Date.parse(order.createdAt);
  return at >= from && at < to;
};

export type Figure = { now: number; before: number };
/** How much it grew, as a share of what it was; null with nothing to grow from. */
export const growth = ({ now, before }: Figure): number | null => (before ? (now - before) / before : null);

export type Figures = {
  revenue: Figure;
  orders: Figure;
  average: Figure;
  units: Figure;
  days: { day: string; revenue: number; before: number }[];
  best: { slug: ProductSlug; units: number; revenue: number }[];
  categories: { category: Category; revenue: number }[];
};

/** The period up to now, and the one just before it to compare with. Cancelled orders are left out. */
export function toFigures(orders: OrderForReadDto[], period: Period, now: number): Figures {
  const from = startOf(now) - (period - 1) * DAY;
  const kept = orders.filter(isKept);
  const current = kept.filter(isBetween(from, now + 1));
  const earlier = kept.filter(isBetween(from - period * DAY, from));
  const unitsOf = (some: OrderForReadDto[]) => some.flatMap(({ items }) => items).reduce((total, { quantity }) => total + quantity, 0);
  const averageOf = (some: OrderForReadDto[]) => (some.length ? Math.round(sum(some) / some.length) : 0);

  const products = new Map<ProductSlug, { units: number; revenue: number }>();
  const categories = new Map<Category, number>();
  for (const { slug, quantity, price } of current.flatMap(({ items }) => items)) {
    const product = products.get(slug) ?? { units: 0, revenue: 0 };
    products.set(slug, { units: product.units + quantity, revenue: product.revenue + quantity * price });
    const category = findProduct(slug)?.category ?? 'accessories';
    categories.set(category, (categories.get(category) ?? 0) + quantity * price);
  }

  return {
    revenue: { now: sum(current), before: sum(earlier) },
    orders: { now: current.length, before: earlier.length },
    average: { now: averageOf(current), before: averageOf(earlier) },
    units: { now: unitsOf(current), before: unitsOf(earlier) },
    days: Array.from({ length: period }, (_, index) => {
      const start = startOf(from + index * DAY + DAY / 2);
      const next = startOf(start + DAY * 1.5);
      return {
        day: new Date(start).toISOString(),
        revenue: sum(kept.filter(isBetween(start, next))),
        before: sum(kept.filter(isBetween(start - period * DAY, next - period * DAY))),
      };
    }),
    best: [...products].map(([slug, figures]) => ({ slug, ...figures })).toSorted((a, b) => b.revenue - a.revenue),
    categories: [...categories].map(([category, revenue]) => ({ category, revenue })).toSorted((a, b) => b.revenue - a.revenue),
  };
}

export type StockRow = {
  slug: ProductSlug;
  colour: Colour;
  stock: number;
  /** Sold in the last thirty days. */
  sold: number;
  /** Days until it runs out at that pace; null when none has sold. */
  daysLeft: number | null;
  /** What to order to last the next month and a half. */
  order: number;
};
const AHEAD = 45;

export function toStock({ orders, shelf }: Pick<OfficeData, 'orders' | 'shelf'>, now: number): StockRow[] {
  const sold = new Map<string, number>();
  for (const { items } of orders.filter(isKept).filter(isBetween(now - 30 * DAY, now + 1))) {
    for (const { slug, colour, quantity } of items) sold.set(`${slug}/${colour}`, (sold.get(`${slug}/${colour}`) ?? 0) + quantity);
  }
  const rows = Object.entries(shelf).flatMap(([slug, item]) =>
    Object.entries(item.stock).map(([colour, stock]) => {
      const month = sold.get(`${slug}/${colour}`) ?? 0;
      return {
        slug: slug as ProductSlug,
        colour: colour as Colour,
        stock,
        sold: month,
        daysLeft: month ? Math.floor(stock / (month / 30)) : null,
        order: Math.max(0, Math.ceil((month / 30) * AHEAD) - stock),
      };
    }),
  );
  // What runs out first is what needs a hand first.
  return rows.toSorted((a, b) => (a.daysLeft ?? 9999) - (b.daysLeft ?? 9999) || a.stock - b.stock);
}

export type Waiting = { orders: number; stock: number; reviews: number; questions: number; returns: number };

export function toWaiting(data: OfficeData, now: number): Waiting {
  return {
    orders: data.orders.filter(({ state }) => state === 'placed').length,
    stock: toStock(data, now).filter(({ stock, daysLeft }) => stock === 0 || (daysLeft !== null && daysLeft < 14)).length,
    reviews: data.reviews.filter(({ state }) => state === 'waiting').length,
    questions: data.questions.filter(({ answer }) => !answer).length,
    returns: data.returns.filter(({ state }) => state === 'asked' || state === 'approved').length,
  };
}

const cell = (value: string | number) => {
  // A value that starts like a formula is a formula to a spreadsheet: the quote makes it text again.
  const text = /^[=+\-@\t\r]/.test(String(value)) && typeof value === 'string' ? `'${value}` : String(value);
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
};
export const toCsv = (rows: (string | number)[][]) => `\uFEFF${rows.map((row) => row.map(cell).join(',')).join('\r\n')}`;
