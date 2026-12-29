import { describe, expect, it } from 'vite-plus/test';

import type { OfficeAction, OfficeData } from '@app-types';

import { growth, toCsv, toFigures, toStock, toWaiting } from './figures';
import { apply, makePractice } from './practice';

const NOW = Date.parse('2027-03-15T15:00:00Z');
const start = makePractice(NOW);
const after = (...actions: OfficeAction[]): OfficeData => actions.reduce((data, action) => apply(data, action, NOW), start);

describe('the practice shop', () => {
  it('is the same shop every time', () => expect(makePractice(NOW)).toEqual(start));
  it('has sums that add up, and nothing from the future', () => {
    expect(start.orders.length).toBeGreaterThan(100);
    for (const { items, subtotal, shipping, wrap, total, createdAt } of start.orders) {
      expect(items.reduce((sum, { price, quantity }) => sum + price * quantity, 0)).toBe(subtotal);
      expect(subtotal + shipping + wrap).toBe(total);
      expect(Date.parse(createdAt)).toBeLessThanOrEqual(NOW);
    }
  });
  it('puts things back when an order is cancelled, once', () => {
    const order = start.orders.find(({ state }) => state !== 'delivered' && state !== 'cancelled')!;
    const [{ slug, colour, quantity }] = order.items;
    const cancel = { type: 'order', id: order.id, state: 'cancelled' } as const;
    expect(after(cancel, cancel).shelf[slug].stock[colour]).toBe((start.shelf[slug].stock[colour] ?? 0) + quantity);
  });
  it('puts a return back on the shelf only when it is refunded', () => {
    const [{ id, slug, colour }] = start.returns;
    const stock = start.shelf[slug].stock[colour] ?? 0;
    expect(after({ type: 'return', id, state: 'approved' }).shelf[slug].stock[colour]).toBe(stock);
    expect(after({ type: 'return', id, state: 'approved' }, { type: 'return', id, state: 'refunded' }).shelf[slug].stock[colour]).toBe(
      stock + 1,
    );
  });
  it('has less waiting as it is dealt with', () => {
    const before = toWaiting(start, NOW);
    const now = toWaiting(
      after({ type: 'review', id: start.reviews[0].id, state: 'hidden' }, { type: 'answer', id: start.questions[0].id, answer: 'Yes.' }),
      NOW,
    );
    expect([now.reviews, now.questions]).toEqual([before.reviews - 1, before.questions - 1]);
  });
});

describe('the figures', () => {
  const figures = toFigures(start.orders, 30, NOW);
  it('count each kept order of the period once', () => {
    expect(figures.days).toHaveLength(30);
    expect(figures.days.reduce((sum, { revenue }) => sum + revenue, 0)).toBe(figures.revenue.now);
    expect(figures.days.reduce((sum, { before }) => sum + before, 0)).toBe(figures.revenue.before);
  });
  it('have nothing to grow from at first', () => {
    expect(growth({ now: 5, before: 0 })).toBeNull();
    expect(growth({ now: 5, before: 10 })).toBe(-0.5);
  });
  it('put what runs out first at the top, and order enough of it', () => {
    const [first] = toStock(start, NOW);
    expect(first.sold).toBeGreaterThan(0);
    expect(first.stock + first.order).toBeGreaterThanOrEqual(Math.floor((first.sold / 30) * 45));
  });
  it('write a file a spreadsheet can not be tricked by', () => {
    expect(toCsv([['=1+1', 'a,b', 'say "hi"', -4]])).toBe('\uFEFF\'=1+1,"a,b","say ""hi""",-4');
  });
});
