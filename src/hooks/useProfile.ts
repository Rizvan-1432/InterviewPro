import { useCallback, useEffect, useState } from 'react';

const KEY = 'it-interview.profile';
export const DEFAULT_NAME = 'Ученик';

type Profile = { name: string };

function load(): Profile {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { name: DEFAULT_NAME };
    const data = JSON.parse(raw) as Profile;
    return { name: data.name?.trim() || DEFAULT_NAME };
  } catch {
    return { name: DEFAULT_NAME };
  }
}

function normalizeName(name: string): string {
  const trimmed = name.trim();
  return trimmed || DEFAULT_NAME;
}

export function useProfile() {
  const [profile, setProfile] = useState<Profile>(() => load());

  useEffect(() => {
    localStorage.setItem(
      KEY,
      JSON.stringify({ name: normalizeName(profile.name) }),
    );
  }, [profile]);

  const setName = useCallback((name: string) => {
    setProfile({ name });
  }, []);

  /** Подтвердить имя после редактирования (blur / Enter). */
  const commitName = useCallback(() => {
    setProfile((prev) => ({ name: normalizeName(prev.name) }));
  }, []);

  const displayName = normalizeName(profile.name);

  return { name: profile.name, displayName, setName, commitName };
}