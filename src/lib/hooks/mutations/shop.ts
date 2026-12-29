'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { shopApi } from '@api/handlers/shop';

import type { ProductSlug, ReviewForReadDto, StockAlertDto } from '@app-types';

import { useAuth } from '../shared/useAuth';

export function useWriteReviewMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: shopApi.writeReview,
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ['reviews'] });
      void queryClient.invalidateQueries({ queryKey: ['shelf'] });
    },
  });
}

/** Counts at once; if the shop doesn't take it, the number goes back. */
export function useVoteMutation(slug: ProductSlug) {
  const queryClient = useQueryClient();
  const userId = useAuth().currentUser?.userId ?? null;
  const reviewsKey = ['reviews', slug, userId];

  const count = (id: string, isHelpful: boolean) => {
    queryClient.setQueryData<string[]>(['votes'], (votes = []) => (isHelpful ? [...votes, id] : votes.filter((vote) => vote !== id)));
    queryClient.setQueryData<ReviewForReadDto[]>(reviewsKey, (reviews) =>
      reviews?.map((review) => (review.id === id ? { ...review, helpful: review.helpful + (isHelpful ? 1 : -1) } : review)),
    );
  };

  return useMutation({
    mutationFn: ({ id, isHelpful }: { id: string; isHelpful: boolean }) => shopApi.vote(id, isHelpful),
    onMutate: ({ id, isHelpful }) => count(id, isHelpful),
    onError: (_error, { id, isHelpful }) => count(id, !isHelpful),
  });
}

export function useAskMutation(slug: ProductSlug) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ body, lang }: { body: string; lang: 'en' | 'ar' }) => shopApi.ask(slug, body, lang),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['questions', slug] }),
  });
}

export function useAlertMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ isOn, ...alert }: StockAlertDto & { isOn: boolean }) => shopApi.setAlert(alert, isOn),
    onSettled: () => queryClient.invalidateQueries({ queryKey: ['alerts'] }),
  });
}

export const useCouponMutation = () => useMutation({ mutationFn: shopApi.findCoupon });
