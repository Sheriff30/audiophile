'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { ordersApi } from '@api/handlers/orders';

/** What an order changes: the buyer's orders and points, and what is left on the shelf. */
function useOrderChange() {
  const queryClient = useQueryClient();
  return () => Promise.all(['orders', 'points', 'shelf'].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
}

export function usePlaceOrderMutation() {
  const refresh = useOrderChange();
  // After a refusal too: the shelf or the prices are not what the buyer was looking at.
  return useMutation({ mutationFn: ordersApi.create, onSettled: () => void refresh() });
}

export function useCancelOrderMutation() {
  const refresh = useOrderChange();
  return useMutation({
    mutationFn: ({ id, email }: { id: string; email: string | null }) => ordersApi.cancel(id, email),
    onSettled: () => void refresh(),
  });
}

export function useAskReturnMutation() {
  const refresh = useOrderChange();
  return useMutation({ mutationFn: ordersApi.askReturn, onSettled: () => void refresh() });
}

export const useTrackOrderMutation = () =>
  useMutation({ mutationFn: ({ number, email }: { number: number; email: string }) => ordersApi.track(number, email) });
