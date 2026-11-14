import { useCallback, useEffect, useState } from "react";

/** localStorage-backed state, read after hydration to avoid SSR mismatches. */
export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const sync = (event: Event) => {
      if (event instanceof CustomEvent && event.detail !== key) return;
      try { const raw = localStorage.getItem(key); if(raw !== null) setValue(JSON.parse(raw)); } catch { /* keep existing state */ }
    };
    window.addEventListener('fc-storage', sync);
    try {
      const raw = localStorage.getItem(key);
      if (raw != null) setValue(JSON.parse(raw));
    } catch { /* ignore corrupt values */ }
    setLoaded(true);
    return () => window.removeEventListener('fc-storage', sync);
  }, [key]);
  const set = useCallback((v: T | ((p: T) => T)) => {
    setValue((prev) => {
      const next = typeof v === "function" ? (v as (p: T) => T)(prev) : v;
      localStorage.setItem(key, JSON.stringify(next));
      queueMicrotask(() => window.dispatchEvent(new CustomEvent('fc-storage', {detail:key})));
      return next;
    });
  }, [key]);
  return [value, set, loaded] as const;
}

export type SavedFarm = { id: string; name: string; district: string; enterprise: string; size: number; startMonth: number; createdAt: number };
export type SavedAssessment = { id: string; createdAt: number; input: import("./recommend").Assessment; top: string[] };
