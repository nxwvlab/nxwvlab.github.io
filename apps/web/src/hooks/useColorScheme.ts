/**
 * useColorScheme (SRP: two-state color scheme override synchronized with <meta name="color-scheme"> and localStorage).
 * Follows modern-web-guidance dark-mode-toggle: defaults to system preference ("light dark"),
 * toggles to the opposite of the currently rendered scheme, removes stored override when returning to system,
 * never retroactively deletes stored preference on OS change, and syncs across tabs via storage event.
 */

import { useCallback, useEffect, useState } from 'react';

type ExplicitScheme = 'light' | 'dark';
type StoredScheme = ExplicitScheme | null;

const STORAGE_KEY = 'color-scheme';

function readStoredScheme(): StoredScheme {
  try {
    const val = localStorage.getItem(STORAGE_KEY);
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function getSystemScheme(): ExplicitScheme {
  if (typeof window === 'undefined' || !window.matchMedia) return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function applyMetaColorScheme(stored: StoredScheme) {
  if (typeof document === 'undefined') return;
  const meta = document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
  if (meta) {
    meta.content = stored ?? 'light dark';
  }
}

export function useColorScheme() {
  const [stored, setStored] = useState<StoredScheme>(() => readStoredScheme());
  const [system, setSystem] = useState<ExplicitScheme>(() => getSystemScheme());

  const rendered: ExplicitScheme = stored ?? system;

  useEffect(() => {
    applyMetaColorScheme(stored);
  }, [stored]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => {
      // Never delete stored preference here; only track system state for rendering & toggle reversal.
      setSystem(e.matches ? 'dark' : 'light');
    };
    mq.addEventListener('change', onChange);

    const onStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY) {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setStored(next);
        applyMetaColorScheme(next);
      }
    };
    window.addEventListener('storage', onStorage);

    return () => {
      mq.removeEventListener('change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  const toggle = useCallback(() => {
    const currentSystem = getSystemScheme();
    const currentRendered: ExplicitScheme = stored ?? currentSystem;
    const target: ExplicitScheme = currentRendered === 'dark' ? 'light' : 'dark';

    const nextStored: StoredScheme = target === currentSystem ? null : target;
    try {
      if (nextStored === null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, nextStored);
      }
    } catch {
      // Still apply in-memory even if storage is blocked
    }
    setStored(nextStored);
    applyMetaColorScheme(nextStored);
  }, [stored]);

  return { rendered, isOverride: stored !== null, toggle };
}
