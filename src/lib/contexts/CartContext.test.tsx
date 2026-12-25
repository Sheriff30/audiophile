// @vitest-environment happy-dom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { CartProvider, useCart } from './CartContext';
import { MAX_QUANTITY, toLines, toTotals } from './cartMath';

const cart = () => renderHook(useCart, { wrapper: CartProvider }).result;

afterEach(() => {
  cleanup();
  localStorage.clear();
});

describe('the cart', () => {
  it("adds up as the design's summary does", () => {
    const lines = toLines([
      { slug: 'xx99-mark-two-headphones', quantity: 1 },
      { slug: 'xx59-headphones', quantity: 2 },
      { slug: 'yx1-earphones', quantity: 1 },
    ]);
    expect(toTotals(lines)).toEqual({ subtotal: 5396, shipping: 50, vat: 1079, total: 5446 });
  });

  it('adds to what is there, opens itself, and stops at the most one order takes', () => {
    const result = cart();
    act(() => result.current.add('zx7-speaker', 4));
    act(() => result.current.add('zx7-speaker', 9));
    expect(result.current.lines).toEqual([{ slug: 'zx7-speaker', quantity: MAX_QUANTITY }]);
    expect(result.current.isOpen).toBe(true);
  });

  it('takes a product out at zero, and is there again on the next visit', () => {
    const first = cart();
    act(() => first.current.add('zx9-speaker', 1));
    act(() => first.current.add('yx1-earphones', 1));
    act(() => first.current.setQuantity('zx9-speaker', 0));
    cleanup();
    expect(cart().current.lines).toEqual([{ slug: 'yx1-earphones', quantity: 1 }]);
  });

  it.each([
    null,
    'x',
    [null],
    [{ slug: 'gone', quantity: 1 }],
    [{ slug: 'zx9-speaker', quantity: -2 }],
    [{ slug: 'zx9-speaker', quantity: 'x' }],
  ])('starts empty from a stored cart it can not sell: %j', (stored) => expect(toLines(stored)).toEqual([]));
});
