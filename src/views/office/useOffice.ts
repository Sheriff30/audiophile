import { useState } from 'react';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import { useAuth } from '@hooks/shared';
import { officeApi } from '@api/handlers/office';

import type { OfficeAction, OfficeData } from '@app-types';

import { getPersistentData, persistData } from '@utils';

import { apply, makePractice } from './practice';

const PRACTICE_KEY = 'audiophile-practice';
const FRESH_FOR = 7 * 86_400_000;

type Practice = { start: number; done: { action: OfficeAction; at: number }[] };

const save = (practice: Practice) => {
  try {
    persistData(PRACTICE_KEY, practice);
  } catch {
    // Storage blocked: the practice lasts for this visit only.
  }
};

/** The practice shop as this browser left it; after a week it opens again as new. */
const readPractice = (): Practice => {
  const stored = getPersistentData<Practice>(PRACTICE_KEY);
  return stored?.start && Array.isArray(stored.done) && Date.now() - stored.start < FRESH_FOR ? stored : { start: Date.now(), done: [] };
};
const replay = ({ start, done }: Practice) => done.reduce((data, { action, at }) => apply(data, action, at), makePractice(start));

export type Office = {
  isPractice: boolean;
  data: OfficeData | undefined;
  isError: boolean;
  /** Changes the shop. Answers with whether it was taken. */
  act: (action: OfficeAction) => Promise<boolean>;
  /** Practice only: puts everything back as it was. */
  restart: () => void;
};

/** The real shop for staff; for anyone else a practice one, whose changes stay in this browser. */
export function useOffice(): Office | null {
  const queryClient = useQueryClient();
  const { isAuthed } = useAuth();
  const staff = useQuery({ queryKey: ['staff'], queryFn: officeApi.isStaff, enabled: isAuthed });
  const isStaff = isAuthed && staff.data === true;
  const real = useQuery({ queryKey: ['office'], queryFn: officeApi.getAll, enabled: isStaff });
  const mutation = useMutation({
    mutationFn: officeApi.act,
    onSettled: () =>
      Promise.all([['office'], ['shelf'], ['reviews'], ['questions']].map((queryKey) => queryClient.invalidateQueries({ queryKey }))),
  });

  const [practice, setPractice] = useState(readPractice);
  const [data, setData] = useState(() => replay(practice));

  const actInPractice = (action: OfficeAction) => {
    const at = Date.now();
    const next = { ...practice, done: [...practice.done, { action, at }] };
    setPractice(next);
    setData((now) => apply(now, action, at));
    save(next);
    return Promise.resolve(true);
  };
  const restart = () => {
    const next = { start: Date.now(), done: [] };
    setPractice(next);
    setData(replay(next));
    save(next);
  };
  const actForReal = (action: OfficeAction) =>
    mutation.mutateAsync(action).then(
      () => true,
      () => false,
    );

  // Neither shop until it is known which: the practice one would flash up in front of staff.
  if (isAuthed && staff.isPending) return null;
  return isStaff
    ? { isPractice: false, data: real.data, isError: real.isError, act: actForReal, restart }
    : { isPractice: true, data, isError: false, act: actInPractice, restart };
}
