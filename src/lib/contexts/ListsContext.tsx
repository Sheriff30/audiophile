'use client';

import { createContext, type ReactElement, type ReactNode, useContext, useEffect, useState } from 'react';

import type { ProductSlug } from '@app-types';

import { findProduct, MOST_COMPARED } from '@constants';
import { getPersistentData, persistData } from '@utils';

const STORAGE_KEY = 'audiophile-lists';
const MOST_RECENT = 8;

type Lists = {
  /** Kept for later, newest first. */
  saved: ProductSlug[];
  /** Put side by side. */
  compared: ProductSlug[];
  /** Looked at, latest first. */
  recent: ProductSlug[];
};

type ListsContextValue = Lists & {
  toggleSaved: (slug: ProductSlug) => void;
  replaceSaved: (slugs: ProductSlug[]) => void;
  /** Takes it out if it is in; a full table takes no more. */
  toggleCompared: (slug: ProductSlug) => void;
  clearCompared: () => void;
  look: (slug: ProductSlug) => void;
};

const ListsContext = createContext<ListsContextValue | null>(null);

const toSlugs = (stored: unknown): ProductSlug[] =>
  Array.isArray(stored) ? [...new Set(stored.filter((slug): slug is ProductSlug => !!findProduct(slug as string)))] : [];

const read = (): Lists => {
  const stored = getPersistentData<Partial<Lists>>(STORAGE_KEY);
  return {
    saved: toSlugs(stored?.saved),
    compared: toSlugs(stored?.compared).slice(0, MOST_COMPARED),
    recent: toSlugs(stored?.recent).slice(0, MOST_RECENT),
  };
};

const toggle = (slugs: ProductSlug[], slug: ProductSlug) =>
  slugs.includes(slug) ? slugs.filter((other) => other !== slug) : [slug, ...slugs];

/** The visitor's three lists: saved, compared and recently seen. Kept in this browser, in step between its tabs. */
export function ListsProvider({ children }: { children: ReactNode }): ReactElement {
  const [lists, setLists] = useState(read);

  useEffect(() => {
    const handleStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) setLists(read());
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const change = (step: (now: Lists) => Partial<Lists>) =>
    setLists((now) => {
      const next = { ...now, ...step(now) };
      try {
        persistData(STORAGE_KEY, next);
      } catch {
        // Storage blocked: the lists last for this visit only.
      }
      return next;
    });

  const value: ListsContextValue = {
    ...lists,
    toggleSaved: (slug) => change(({ saved }) => ({ saved: toggle(saved, slug) })),
    replaceSaved: (slugs) => change(() => ({ saved: toSlugs(slugs) })),
    toggleCompared: (slug) =>
      change(({ compared }) =>
        compared.includes(slug) || compared.length < MOST_COMPARED ? { compared: toggle(compared.toReversed(), slug).toReversed() } : {},
      ),
    clearCompared: () => change(() => ({ compared: [] })),
    look: (slug) => change(({ recent }) => ({ recent: [slug, ...recent.filter((other) => other !== slug)].slice(0, MOST_RECENT) })),
  };

  return <ListsContext value={value}>{children}</ListsContext>;
}

export const useLists = (): ListsContextValue => {
  const lists = useContext(ListsContext);
  if (!lists) throw new Error('useLists must be used within a ListsProvider');
  return lists;
};
