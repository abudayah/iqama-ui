import { useEffect, useState } from 'react';

export type AdminColorMode = 'light' | 'dark' | 'system';

const STORAGE_KEY = 'iqama-admin-color-mode';

function readStoredMode(): AdminColorMode {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'light' || raw === 'dark' || raw === 'system') return raw;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function useAdminColorMode() {
  const [mode, setModeState] = useState<AdminColorMode>(readStoredMode);
  const [systemDark, setSystemDark] = useState<boolean>(getSystemPrefersDark);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const setMode = (next: AdminColorMode) => {
    setModeState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // ignore storage errors
    }
  };

  const resolvedDark = mode === 'dark' || (mode === 'system' && systemDark);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('dark', resolvedDark);
    document.documentElement.style.backgroundColor = resolvedDark ? '#101828' : '';
    document.documentElement.style.colorScheme = resolvedDark ? 'dark' : '';
    return () => {
      document.documentElement.classList.remove('dark');
      document.documentElement.style.backgroundColor = '';
      document.documentElement.style.colorScheme = '';
    };
  }, [resolvedDark]);

  return { mode, resolvedDark, setMode };
}
