import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'it-interview.known';

function loadKnown(): Set<string> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const list = JSON.parse(raw) as string[];
    return new Set(list);
  } catch {
    return new Set();
  }
}

function saveKnown(set: Set<string>) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}

export function useKnown() {
  const [known, setKnown] = useState<Set<string>>(() => loadKnown());

  useEffect(() => {
    saveKnown(known);
  }, [known]);

  const toggle = useCallback((id: string) => {
    setKnown((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  const clear = useCallback(() => setKnown(new Set()), []);

  return { known, toggle, clear };
}