// @vitest-environment happy-dom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { CartProvider, useCart } from './CartContext';
import { fitsCart, joinLines, MAX_QUANTITY, mostPoints, toLines, toTotals } from './cartMath';

import type { CartLine, Coupon, ProductSlug } from '@app-types';

const cart = () => renderHook(useCart, { wrapper: CartProvider }).result;

afterEach(() => {
  cleanup();
  localStorage.clear();
});

const black = (slug: ProductSlug, quantity: number): CartLine => ({ slug, colour: 'black', quantity });
const coupon = (change: Partial<Coupon>): Coupon => ({ code: 'X', kind: 'percent', value: 10, minimum: 0, category: null, ...change });

describe('the cart', () => {
  it("adds up as the design's summary does", () => {
    const lines = toLines([
      { slug: 'xx99-mark-two-headphones', quantity: 1 },
      { slug: 'xx59-headphones', quantity: 2 },
      { slug: 'yx1-earphones', quantity: 1 },
    ]);
    expect(toTotals(lines)).toMatchObject({ subtotal: 5396, discount: 0, shipping: 50, vat: 1079, total: 5446 });
  });

  it('adds to what is there, opens itself, and stops at the most one order takes', () => {
    const result = cart();
    act(() => result.current.add('zx7-speaker', 4));
    act(() => result.current.add('zx7-speaker', 9));
    expect(result.current.lines).toEqual([black('zx7-speaker', MAX_QUANTITY)]);
    expect(result.current.isOpen).toBe(true);
  });

  it('keeps two colours of a product apart', () => {
    const result = cart();
    act(() => result.current.add('xx40-headphones', 1, 'white'));
    act(() => result.current.add('xx40-headphones', 1));
    act(() => result.current.setQuantity('xx40-headphones', 3, 'white'));
    expect(result.current.lines).toEqual([{ slug: 'xx40-headphones', colour: 'white', quantity: 3 }, black('xx40-headphones', 1)]);
  });

  it('takes a product out at zero, and is there again on the next visit', () => {
    const first = cart();
    act(() => first.current.add('zx9-speaker', 1));
    act(() => first.current.add('yx1-earphones', 1));
    act(() => first.current.setQuantity('zx9-speaker', 0));
    cleanup();
    expect(cart().current.lines).toEqual([black('yx1-earphones', 1)]);
  });

  it.each([
    null,
    'x',
    [null],
    [{ slug: 'gone', quantity: 1 }],
    [{ slug: 'zx9-speaker', quantity: -2 }],
    [{ slug: 'zx9-speaker', quantity: 'x' }],
  ])('starts empty from a stored cart it can not sell: %j', (stored) => expect(toLines(stored)).toEqual([]));

  it('gives a colour that is not made the first one that is', () =>
    expect(toLines([{ slug: 'xx40-headphones', colour: 'pink', quantity: 1 }])).toEqual([black('xx40-headphones', 1)]));

  it('joins two carts with the larger of each', () =>
    expect(joinLines([black('zx9-speaker', 1), black('yx1-earphones', 4)], [black('zx9-speaker', 3), black('zx7-speaker', 1)])).toEqual([
      black('zx9-speaker', 3),
      black('yx1-earphones', 4),
      black('zx7-speaker', 1),
    ]));
});

describe('the sums', () => {
  const lines = [black('tt1-turntable', 1), black('record-brush', 1)]; // 649 + 45

  it('takes a share off, rounded down to whole dollars', () =>
    expect(toTotals(lines, { coupon: coupon({}) })).toMatchObject({ subtotal: 694, discount: 69, vat: 125, total: 675 }));
  it('takes it off its own category only', () =>
    expect(toTotals(lines, { coupon: coupon({ category: 'turntables', value: 15, minimum: 500 }) }).discount).toBe(97));
  it('takes no more than the goods cost', () =>
    expect(toTotals([black('record-brush', 1)], { coupon: coupon({ kind: 'amount', value: 90 }) })).toMatchObject({
      discount: 45,
      total: 50,
    }));
  it('delivers for nothing, whichever way', () =>
    expect(toTotals(lines, { method: 'express', coupon: coupon({ kind: 'delivery' }) })).toMatchObject({ shipping: 0, total: 694 }));
  it('leaves out a coupon the cart is too small for', () => {
    expect(fitsCart(coupon({ minimum: 700 }), lines)).toBe(false);
    expect(fitsCart(coupon({ category: 'earphones' }), lines)).toBe(false);
    expect(toTotals(lines, { coupon: coupon({ minimum: 700 }) }).discount).toBe(0);
  });
  it('counts delivery, wrapping and points', () =>
    expect(toTotals(lines, { method: 'collect', isWrapped: true, points: 300 })).toMatchObject({
      pointsWorth: 6,
      wrap: 5,
      shipping: 0,
      total: 693,
    }));
  it('charges the price of the day', () => expect(toTotals([black('record-brush', 2)], {}, () => 30).subtotal).toBe(60));
  it.each([
    [349, 694, 300],
    [99, 694, 0],
    [90_000, 45, 2200],
    [-40, 694, 0],
  ])('of %i points, on $%i, spends %i', (balance, goods, spent) => expect(mostPoints(balance, goods)).toBe(spent));
});
