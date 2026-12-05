'use client';

import { useCallback, useEffect, useState } from 'react';
import { getInterests, getMyInterests, saveMyInterests } from '@/lib/api/core.api';
import type { Interest } from '@/lib/types';

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : 'Please try again.';

const sameIds = (a: string[], b: string[]) =>
  a.length === b.length && a.every((id) => b.includes(id));

/** The interest list and the user's selection, which is saved only when asked to and changed. */
export function useMyInterests() {
  const [interests, setInterests] = useState<Interest[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    // A late response from an abandoned load must not overwrite the user's selection
    let abandoned = false;
    setLoadError(null);
    Promise.all([getInterests(), getMyInterests()])
      .then(([all, mine]) => {
        if (abandoned) return;
        const ids = mine.map(({ id }) => id);
        setInterests(all);
        setSelected(ids);
        setSaved(ids);
      })
      .catch((error) => {
        if (!abandoned) setLoadError(messageOf(error));
      });
    return () => {
      abandoned = true;
    };
  }, [attempt]);

  const toggle = useCallback(
    (id: string) =>
      setSelected((ids) =>
        ids.includes(id) ? ids.filter((other) => other !== id) : [...ids, id]
      ),
    []
  );

  const retry = useCallback(() => setAttempt((count) => count + 1), []);

  /** Saves the selection if it changed. Nothing to save when the list never loaded. */
  const saveIfChanged = useCallback(async () => {
    if (!interests || sameIds(selected, saved)) return;
    await saveMyInterests(selected);
    setSaved(selected);
  }, [interests, selected, saved]);

  const selectedNames = (interests ?? [])
    .filter(({ id }) => selected.includes(id))
    .map(({ name }) => name);

  return { interests, selected, selectedNames, loadError, toggle, retry, saveIfChanged };
}
