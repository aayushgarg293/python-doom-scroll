import AsyncStorage from '@react-native-async-storage/async-storage';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { dayKey, emptyProgress, markSeen, parseProgress, recordAnswer, recordRoundAnswer, touchStreak, type PackProgress } from './progress';
import type { Card } from './types';

const SAVE_DELAY_MS = 400;
/** Where a pack's progress lives on the phone: each pack keeps its own answers and resume point. */
export const storageKey = (packId: string) => `progress/v1/${packId}`;

/** Loads a pack's progress from the phone and saves changes shortly after they happen. */
export function useProgress(packId: string) {
  const [progress, setProgress] = useState<PackProgress>(emptyProgress);
  const [loaded, setLoaded] = useState(false);
  // The card on screen when the app was last closed, fixed at load time.
  const [resumeCardId, setResumeCardId] = useState<string | undefined>(undefined);
  const latest = useRef(progress);
  const dirty = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flush = useCallback(() => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    if (!dirty.current) return;
    dirty.current = false;
    AsyncStorage.setItem(storageKey(packId), JSON.stringify(latest.current)).catch((e) =>
      console.warn('Could not save progress', e),
    );
  }, [packId]);

  useEffect(() => {
    let cancelled = false;
    AsyncStorage.getItem(storageKey(packId))
      .then((raw) => {
        if (cancelled) return;
        const parsed = parseProgress(raw);
        latest.current = parsed;
        setProgress(parsed);
        setResumeCardId(parsed.currentCardId);
      })
      .catch((e) => console.warn('Could not load progress', e))
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [packId]);

  // Save right away when the app goes to the background.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') flush();
    });
    return () => {
      sub.remove();
      flush();
    };
  }, [flush]);

  const update = useCallback(
    (change: (p: PackProgress) => PackProgress) => {
      const next = change(latest.current);
      if (next === latest.current) return;
      latest.current = next;
      dirty.current = true;
      setProgress(next);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, SAVE_DELAY_MS);
    },
    [flush],
  );

  const seen = useCallback(
    (cardId: string) => update((p) => touchStreak(markSeen(p, cardId), dayKey(new Date()))),
    [update],
  );
  const answer = useCallback((card: Card, chosen: string) => update((p) => recordAnswer(p, card, chosen)), [update]);
  // In a round: a right answer to a card once answered wrong marks it as fixed.
  const roundAnswer = useCallback((card: Card, chosen: string) => update((p) => recordRoundAnswer(p, card, chosen)), [update]);
  // A reset wipes answers but keeps the streak: it counts days of use, not scores.
  const reset = useCallback(() => update((p) => ({ ...emptyProgress(), streak: p.streak })), [update]);

  return { progress, loaded, resumeCardId, seen, answer, roundAnswer, reset };
}
