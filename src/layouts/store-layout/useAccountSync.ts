import { useCallback, useEffect, useRef } from 'react';

import { joinLines, toLines, useCart, useLists } from '@contexts';
import { useAuth } from '@hooks/shared';
import { accountApi } from '@api/handlers/account';

import type { ProductSlug } from '@app-types';

import { getPersistentData, persistData } from '@utils';

const SYNC_KEY = 'audiophile-sync';
const WAIT = 700;

/** Whose account this browser's lists belong to, and whether it has everything that was done here. */
type Sync = { userId: string; isSent: boolean };

const readSync = () => getPersistentData<Sync>(SYNC_KEY);
const writeSync = (sync: Sync | null) => {
  try {
    persistData(SYNC_KEY, sync);
  } catch {
    // Storage blocked: the two are joined again next time, which adds nothing new.
  }
};

/**
 * Keeps a signed-in buyer's cart and saved list with their account. The first time on a device, what was gathered before
 * signing in joins what the account has. After that the account's is the one that counts, unless something done here never
 * reached it. Signing out leaves an empty shop behind.
 */
export function useAccountSync(): void {
  const { currentUser } = useAuth();
  const userId = currentUser?.userId ?? null;
  const { lines, replace, clear } = useCart();
  const { saved, replaceSaved } = useLists();

  // What the account is known to hold; null until it has answered, so nothing is written over it before then.
  const heldRef = useRef<{ lines: string; saved: ProductSlug[] } | null>(null);
  const latestRef = useRef({ lines, saved, replace, replaceSaved, clear });
  useEffect(() => {
    latestRef.current = { lines, saved, replace, replaceSaved, clear };
  });

  const send = useCallback(async (owner: string) => {
    const held = heldRef.current;
    if (!held) return;
    const { lines: mine, saved: kept } = latestRef.current;
    const text = JSON.stringify(mine);
    const added = kept.filter((slug) => !held.saved.includes(slug));
    const removed = held.saved.filter((slug) => !kept.includes(slug));
    try {
      if (text !== held.lines) await accountApi.saveCart(owner, mine);
      held.lines = text;
      if (added.length || removed.length) await accountApi.changeSaved(added, removed);
      held.saved = kept;
      if (latestRef.current.lines === mine && latestRef.current.saved === kept) writeSync({ userId: owner, isSent: true });
    } catch {
      // Still marked as not sent: the next change, or the next visit, sends it.
    }
  }, []);

  useEffect(() => {
    heldRef.current = null;
    const sync = readSync();
    if (!userId) {
      if (sync) {
        latestRef.current.clear();
        latestRef.current.replaceSaved([]);
        writeSync(null);
      }
      return;
    }
    let isGone = false;
    const load = async () => {
      const [stored, theirSaved] = await Promise.all([accountApi.getCart(), accountApi.getSaved()]);
      if (isGone) return;
      const now = latestRef.current;
      const theirs = toLines(stored);
      heldRef.current = { lines: JSON.stringify(theirs), saved: theirSaved };
      const isKnown = sync?.userId === userId;
      if (!isKnown) {
        now.replace(joinLines(now.lines, theirs));
        now.replaceSaved([...now.saved, ...theirSaved]);
      } else if (readSync()?.isSent) {
        now.replace(theirs);
        now.replaceSaved(theirSaved);
      } else {
        void send(userId);
      }
    };
    // Out of reach: this browser's own lists go on working, and the next visit tries again.
    load().catch(() => undefined);
    return () => {
      isGone = true;
    };
  }, [userId, send]);

  // Runs for each change, and once as the page opens, which is no change.
  const seenRef = useRef<{ userId: string | null; lines: unknown; saved: unknown } | null>(null);
  useEffect(() => {
    const seen = seenRef.current;
    seenRef.current = { userId, lines, saved };
    if (!userId || !seen || seen.userId !== userId || (seen.lines === lines && seen.saved === saved)) return;
    writeSync({ userId, isSent: false });
    const timer = setTimeout(() => void send(userId), WAIT);
    return () => clearTimeout(timer);
  }, [userId, lines, saved, send]);
}
