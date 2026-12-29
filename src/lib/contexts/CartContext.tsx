'use client';

import { createContext, type ReactElement, type ReactNode, useContext, useEffect, useState } from 'react';

import type { CartLine, Colour, ProductSlug } from '@app-types';

import { findProduct } from '@constants';
import { getPersistentData, persistData } from '@utils';

import { type CartTotals, isSameLine, MAX_QUANTITY, type PriceOf, toLines, toTotals } from './cartMath';

const STORAGE_KEY = 'audiophile-cart';

type CartContextValue = {
  lines: CartLine[];
  /** How many things are in the cart. */
  count: number;
  totals: CartTotals;
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
  /** Adds to what is there already, and opens the cart to show it. Without a colour, the product's first. */
  add: (slug: ProductSlug, quantity: number, colour?: Colour) => void;
  /** Several at once: a set, or an order again. */
  addAll: (lines: CartLine[]) => void;
  /** Zero takes the product out. */
  setQuantity: (slug: ProductSlug, quantity: number, colour?: Colour) => void;
  /** Puts a whole cart in place of this one: the account's. */
  replace: (lines: CartLine[]) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const firstColour = (slug: ProductSlug) => findProduct(slug)?.colours[0] ?? 'black';

type CartProviderProps = {
  children: ReactNode;
  /** Today's prices; without them, the catalogue's. */
  priceOf?: PriceOf;
};

/** The cart, kept in this browser between visits and in step between its tabs. */
export function CartProvider({ children, priceOf }: CartProviderProps): ReactElement {
  const [lines, setLines] = useState(() => toLines(getPersistentData(STORAGE_KEY)));
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setLines(toLines(getPersistentData(STORAGE_KEY)));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const save = (next: CartLine[]) => {
    setLines(next);
    try {
      persistData(STORAGE_KEY, next);
    } catch {
      // Storage blocked: the cart lasts for this visit only.
    }
  };

  const withLine = (all: CartLine[], line: CartLine) => {
    const capped = { ...line, quantity: Math.min(line.quantity, MAX_QUANTITY) };
    const next = all.some((other) => isSameLine(other, line))
      ? all.map((other) => (isSameLine(other, line) ? capped : other))
      : [...all, capped];
    return next.filter((other) => other.quantity > 0);
  };

  const setQuantity = (slug: ProductSlug, quantity: number, colour = firstColour(slug)) =>
    save(withLine(lines, { slug, colour, quantity }));

  const addAll = (added: CartLine[]) => {
    const there = (all: CartLine[], line: CartLine) => all.find((other) => isSameLine(other, line))?.quantity ?? 0;
    save(added.reduce((all, line) => withLine(all, { ...line, quantity: there(all, line) + line.quantity }), lines));
    setOpen(true);
  };

  const value: CartContextValue = {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    totals: toTotals(lines, {}, priceOf),
    isOpen,
    setOpen,
    add: (slug, quantity, colour = firstColour(slug)) => addAll([{ slug, colour, quantity }]),
    addAll,
    setQuantity,
    replace: save,
    clear: () => save([]),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export const useCart = (): CartContextValue => {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used within a CartProvider');
  return cart;
};
