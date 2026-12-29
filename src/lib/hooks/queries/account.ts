'use client';

import { useQuery } from '@tanstack/react-query';

import { accountApi } from '@api/handlers/account';

import { useAuth } from '../shared/useAuth';

const ADDRESSES_KEY = 'addresses';
const POINTS_KEY = 'points';

export function useAddressesQuery() {
  const { isAuthed } = useAuth();
  return useQuery({ queryKey: [ADDRESSES_KEY], queryFn: accountApi.getAddresses, enabled: isAuthed });
}

export function usePointsQuery() {
  const { isAuthed } = useAuth();
  return useQuery({ queryKey: [POINTS_KEY], queryFn: accountApi.getPoints, enabled: isAuthed });
}
