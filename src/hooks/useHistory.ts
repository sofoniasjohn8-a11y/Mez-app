import { useState, useCallback, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Mezmur } from '../data/types';

const STORAGE_KEY = '@mezmur_history';
const MAX_HISTORY = 50;

export function useHistory() {
  const [history, setHistory] = useState<Mezmur[]>([]);
  const [loaded, setLoaded] = useState(false);

  // Load from storage on mount
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) {
          const parsed = JSON.parse(raw) as Mezmur[];
          setHistory(parsed);
        }
      })
      .catch(() => {/* ignore read errors */})
      .finally(() => setLoaded(true));
  }, []);

  // Persist whenever history changes (skip initial empty load)
  useEffect(() => {
    if (!loaded) return;
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(history)).catch(() => {});
  }, [history, loaded]);

  const add = useCallback((mezmur: Mezmur) => {
    setHistory((prev) => {
      // Move to front if already exists, otherwise prepend
      const filtered = prev.filter((m) => m.id !== mezmur.id);
      return [mezmur, ...filtered].slice(0, MAX_HISTORY);
    });
  }, []);

  const clear = useCallback(() => {
    setHistory([]);
  }, []);

  return { history, add, clear };
}
