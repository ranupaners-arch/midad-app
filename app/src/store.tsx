import { TOUR_IDS } from './domain/tours';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import type { Profile } from './domain/types';
import { createProfile, parseProfile, STORAGE_KEY } from './domain/progress';
import { demoMode, demoProfileKey } from './domain/demo';
import { replaySplash } from './ui/splash';

type Store = { profile: Profile; update: (fn: (p: Profile) => Profile) => void; storageError: boolean; reset: () => void; restore: (profile: Profile) => void };
const Context = createContext<Store | null>(null);
/** Bahasa terjemahan awal dari bahasa browser: Indonesia bila browser berbahasa Indonesia lebih dulu daripada Inggris, selain itu Inggris. */
function browserLanguage(): Profile['language'] {
  const list = typeof navigator === 'undefined' ? [] : navigator.languages?.length ? navigator.languages : [navigator.language ?? ''];
  for (const tag of list) { const code = tag.toLowerCase().split('-')[0]; if (code === 'id' || code === 'en') return code; }
  return 'en';
}
const newProfile = (): Profile => ({ ...createProfile(), language: browserLanguage(), curriculum: 'shaharil', onboarded: demoMode() === 'explore', toursSeen: demoMode() === 'explore' ? [...TOUR_IDS] : [] });

function load(storage: () => Storage, key: string) {
  try { const raw = storage().getItem(key); return { profile: raw ? parseProfile(JSON.parse(raw)) : newProfile(), storageError: false }; }
  catch { return { profile: newProfile(), storageError: true }; }
}

export function ProfileProvider({ children }: { children: ReactNode }) {
  const [mode] = useState(() => demoMode());
  const key = mode ? demoProfileKey(mode) : STORAGE_KEY;
  const storage = useCallback(() => mode ? sessionStorage : localStorage, [mode]);
  const [initial] = useState(() => load(storage, key));
  const [profile, setProfile] = useState(initial.profile);
  const [storageError, setStorageError] = useState(initial.storageError);
  const update = useCallback((fn: (p: Profile) => Profile) => setProfile(fn), []);
  useEffect(() => {
    if (storageError) return;
    try { storage().setItem(key, JSON.stringify(profile)); } catch { setStorageError(true); }
  }, [profile, storageError, storage, key]);
  useEffect(() => {
    const sync = (event: StorageEvent) => {
      if (mode || event.key !== key || event.storageArea !== localStorage) return;
      try { setProfile(event.newValue ? parseProfile(JSON.parse(event.newValue)) : newProfile()); } catch { setStorageError(true); }
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [mode, key]);
  useEffect(() => {
    if (profile.theme === 'system') document.documentElement.removeAttribute('data-theme');
    else document.documentElement.setAttribute('data-theme', profile.theme);
  }, [profile.theme]);
  const reset = () => {
    try { storage().removeItem(key); setStorageError(false); } catch { setStorageError(true); }
    setProfile(newProfile());
    replaySplash();   // hanya saat pengembangan: alur pembuka bisa dicoba lagi
  };
  const restore = (next: Profile) => {
    try { storage().setItem(key, JSON.stringify(next)); setStorageError(false); } catch { setStorageError(true); }
    setProfile(next);
  };
  return <Context.Provider value={{ profile, update, storageError, reset, restore }}>{children}</Context.Provider>;
}
export function useProfile() { const context = useContext(Context); if (!context) throw new Error('Missing ProfileProvider'); return context; }
