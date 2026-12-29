'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';

import { accountApi } from '@api/handlers/account';

export function useSaveAddressMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: accountApi.saveAddress, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }) });
}

export function useRemoveAddressMutation() {
  const queryClient = useQueryClient();
  return useMutation({ mutationFn: accountApi.removeAddress, onSuccess: () => queryClient.invalidateQueries({ queryKey: ['addresses'] }) });
}
