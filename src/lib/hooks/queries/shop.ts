'use client';

import { useEffect } from 'react';

import { useQuery, useQueryClient } from '@tanstack/react-query';

import { shopApi } from '@api/handlers/shop';

import type { Colour, ProductSlug } from '@app-types';

import { findProduct } from '@constants';

import { useAuth } from '../shared/useAuth';

const SHELF_KEY = 'shelf';
const REVIEWS_KEY = 'reviews';
const VOTES_KEY = 'votes';
const QUESTIONS_KEY = 'questions';
const ALERTS_KEY = 'alerts';

export type ProductNow = {
  price: number;
  was: number | null;
  /** From 0 to 5, to one decimal; 0 before the first review. */
  stars: number;
  reviews: number;
  /** How many are left in a colour; undefined until the shop has answered. */
  stockOf: (colour: Colour) => number | undefined;
  /** Every colour has gone. */
  isGone: boolean;
};

/** Each product as it is now: the catalogue's price until the shop answers with today's. */
export function useShelf() {
  const { data: shelf, isPending } = useQuery({ queryKey: [SHELF_KEY], queryFn: shopApi.getShelf, staleTime: 60_000 });

  const nowOf = (slug: ProductSlug): ProductNow => {
    const product = findProduct(slug);
    const item = shelf?.[slug];
    return {
      price: item?.price ?? product?.price ?? 0,
      was: item ? item.was : (product?.was ?? null),
      stars: item?.reviews ? Math.round((item.stars / item.reviews) * 10) / 10 : 0,
      reviews: item?.reviews ?? 0,
      stockOf: (colour) => item?.stock[colour],
      isGone: !!item && Object.values(item.stock).every((count) => count === 0),
    };
  };

  return { nowOf, isPending };
}

/** Keeps the numbers left in step with everyone else's shopping while the page is open. */
export function useLiveShelf(): void {
  const queryClient = useQueryClient();

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    // An order changes several counts at once: one look answers for all of them.
    const handleChange = () => {
      timer ??= setTimeout(() => {
        timer = undefined;
        void queryClient.invalidateQueries({ queryKey: [SHELF_KEY] });
      }, 400);
    };
    const stop = shopApi.watchShelf(handleChange);
    return () => {
      clearTimeout(timer);
      stop();
    };
  }, [queryClient]);
}

export function useReviewsQuery(slug: ProductSlug) {
  const userId = useAuth().currentUser?.userId ?? null;
  return useQuery({ queryKey: [REVIEWS_KEY, slug, userId], queryFn: () => shopApi.getReviews(slug, userId) });
}

/** The reviews this reader has called helpful. */
export function useMyVotesQuery() {
  const { isAuthed } = useAuth();
  return useQuery({ queryKey: [VOTES_KEY], queryFn: shopApi.getMyVotes, enabled: isAuthed });
}

export function useQuestionsQuery(slug: ProductSlug) {
  const userId = useAuth().currentUser?.userId ?? null;
  return useQuery({ queryKey: [QUESTIONS_KEY, slug, userId], queryFn: () => shopApi.getQuestions(slug, userId) });
}

/** What they asked to be told about once it is back. */
export function useAlertsQuery() {
  const { isAuthed } = useAuth();
  return useQuery({ queryKey: [ALERTS_KEY], queryFn: shopApi.getAlerts, enabled: isAuthed });
}
