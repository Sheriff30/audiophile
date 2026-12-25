'use client';

import { useQuery } from '@tanstack/react-query';

import { ordersApi } from '@api/handlers/orders';

const ORDERS_KEY = 'orders';

export const useMyOrdersQuery = () => useQuery({ queryKey: [ORDERS_KEY], queryFn: ordersApi.getMine });
