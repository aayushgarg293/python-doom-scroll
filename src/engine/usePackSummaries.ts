import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { parseRounds, roundsKey } from './mock';
import { emptyProgress, parseProgress } from './progress';
import { summarize, type PackSummary } from './summary';
import type { Pack } from './types';
import { storageKey } from './useProgress';

/** Every pack's progress, read fresh from the phone each time the picker opens. */
export function usePackSummaries(packs: Pack[]): Record<string, PackSummary> {
  const [summaries, setSummaries] = useState<Record<string, PackSummary>>(() =>
    Object.fromEntries(packs.map((p) => [p.manifest.id, summarize(p, emptyProgress())])),
  );
  useEffect(() => {
    let cancelled = false;
    AsyncStorage.multiGet(packs.flatMap((p) => [storageKey(p.manifest.id), roundsKey(p.manifest.id)]))
      .then((pairs) => {
        if (cancelled) return;
        const stored = new Map(pairs);
        setSummaries(
          Object.fromEntries(
            packs.map((p) => [
              p.manifest.id,
              summarize(p, parseProgress(stored.get(storageKey(p.manifest.id)) ?? null), parseRounds(stored.get(roundsKey(p.manifest.id)) ?? null)),
            ]),
          ),
        );
      })
      .catch((e) => console.warn('Could not read progress', e));
    return () => {
      cancelled = true;
    };
  }, [packs]);
  return summaries;
}
