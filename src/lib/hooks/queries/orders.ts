'use client';

import { useQuery } from '@tanstack/react-query';

import { ordersApi } from '@api/handlers/orders';

import { useAuth } from '../shared/useAuth';

const ORDERS_KEY = 'orders';

export function useMyOrdersQuery() {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId ?? '';
  return useQuery({ queryKey: [ORDERS_KEY, userId], queryFn: () => ordersApi.getMine(userId), enabled: !!userId });
}
