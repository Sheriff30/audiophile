'use client';

import { createContext, type ReactElement, type ReactNode, useContext, useEffect, useState } from 'react';

import type { CartLine, ProductSlug } from '@app-types';

import { getPersistentData, persistData } from '@utils';

import { type CartTotals, MAX_QUANTITY, toLines, toTotals } from './cartMath';

const STORAGE_KEY = 'audiophile-cart';

type CartContextValue = {
  lines: CartLine[];
  /** How many things are in the cart. */
  count: number;
  totals: CartTotals;
  isOpen: boolean;
  setOpen: (isOpen: boolean) => void;
  /** Adds to what is there already, and opens the cart to show it. */
  add: (slug: ProductSlug, quantity: number) => void;
  /** Zero takes the product out. */
  setQuantity: (slug: ProductSlug, quantity: number) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

/** The cart, kept in this browser between visits and in step between its tabs. */
export function CartProvider({ children }: { children: ReactNode }): ReactElement {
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

  const setQuantity = (slug: ProductSlug, quantity: number) => {
    const capped = Math.min(quantity, MAX_QUANTITY);
    const isThere = lines.some((line) => line.slug === slug);
    const next = isThere
      ? lines.map((line) => (line.slug === slug ? { slug, quantity: capped } : line))
      : [...lines, { slug, quantity: capped }];
    save(next.filter((line) => line.quantity > 0));
  };

  const value: CartContextValue = {
    lines,
    count: lines.reduce((sum, line) => sum + line.quantity, 0),
    totals: toTotals(lines),
    isOpen,
    setOpen,
    add: (slug, quantity) => {
      setQuantity(slug, (lines.find((line) => line.slug === slug)?.quantity ?? 0) + quantity);
      setOpen(true);
    },
    setQuantity,
    clear: () => save([]),
  };

  return <CartContext value={value}>{children}</CartContext>;
}

export const useCart = (): CartContextValue => {
  const cart = useContext(CartContext);
  if (!cart) throw new Error('useCart must be used within a CartProvider');
  return cart;
};
