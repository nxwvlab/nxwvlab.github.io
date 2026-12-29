/**
 * useLocale (SRP: atomic locale persistence & on-demand LocaleDataPack loader ensuring zero
 * layout flash or partial translation state when switching between all 8 languages).
 * Depends on: @nextwave/shared Locale & LocaleDataPack types, i18n/messages.ts.
 * Excludes: UI rendering and URL query synchronization.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { isSupportedLocale, type Locale, type LocaleDataPack } from '@nextwave/shared';
import { MESSAGES } from '../i18n/messages.js';

const STORAGE_KEY = 'nw-locale';
const BASE_URL = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

const packCache = new Map<Locale, LocaleDataPack>();
const inflightRequests = new Map<Locale, Promise<LocaleDataPack | null>>();

function readInitialLocale(): Locale {
  if (typeof window === 'undefined') return 'en';
  try {
    const sp = new URLSearchParams(window.location.search);
    const fromUrl = sp.get('lang');
    if (isSupportedLocale(fromUrl)) return fromUrl;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isSupportedLocale(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

async function fetchLocalePack(locale: Locale): Promise<LocaleDataPack | null> {
  const cached = packCache.get(locale);
  if (cached) return cached;

  const existing = inflightRequests.get(locale);
  if (existing) return existing;

  const promise = fetch(`${BASE_URL}/data/i18n/${locale}.json`)
    .then(async (res) => {
      if (!res.ok) return null;
      const data = (await res.json()) as LocaleDataPack;
      packCache.set(locale, data);
      return data;
    })
    .catch(() => null)
    .finally(() => {
      inflightRequests.delete(locale);
    });

  inflightRequests.set(locale, promise);
  return promise;
}

export interface UseLocaleResult {
  locale: Locale;
  localePack: LocaleDataPack | null;
  pendingLocale: Locale | null;
  selectLocale: (next: Locale) => void;
}

export function useLocale(): UseLocaleResult {
  const [locale, setLocale] = useState<Locale>(readInitialLocale);
  const [localePack, setLocalePack] = useState<LocaleDataPack | null>(
    () => packCache.get(readInitialLocale()) ?? null
  );
  const [pendingLocale, setPendingLocale] = useState<Locale | null>(null);
  const requestSeqRef = useRef(0);

  // Sync <html lang> and document.title whenever committed locale changes
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = MESSAGES[locale].meta.pageTitle;
    try {
      window.localStorage.setItem(STORAGE_KEY, locale);
    } catch {
      // ignore storage errors
    }
  }, [locale]);

  // Ensure the initial locale's pack is loaded immediately on mount
  useEffect(() => {
    let active = true;
    const cached = packCache.get(locale);
    if (cached) {
      setLocalePack(cached);
      return;
    }
    fetchLocalePack(locale).then((pack) => {
      if (active && pack) {
        setLocalePack(pack);
      }
    });
    return () => {
      active = false;
    };
  }, [locale]);

  // Atomic locale switch: preload target pack first, then flip locale + pack together so
  // the page never flashes untranslated text, unmounts rows, or shifts layout.
  const selectLocale = useCallback(
    (next: Locale) => {
      if (next === locale) {
        setPendingLocale(null);
        return;
      }

      const cached = packCache.get(next);
      if (cached) {
        setPendingLocale(null);
        setLocalePack(cached);
        setLocale(next);
        return;
      }

      const seq = ++requestSeqRef.current;
      setPendingLocale(next);
      fetchLocalePack(next).then((pack) => {
        if (requestSeqRef.current !== seq) return;
        setPendingLocale(null);
        if (pack) {
          setLocalePack(pack);
        }
        setLocale(next);
      });
    },
    [locale]
  );

  return { locale, localePack, pendingLocale, selectLocale };
}
