/**
 * formatOccupationTitle (SRP: clean display title helper removing redundant "CN-2022 <code> · "
 * prefixes when rendering untranslated Chinese occupation records in English mode, since the
 * region and standard code are already shown explicitly beside the title).
 * Depends on: @nextwave/shared types. Excludes: React or DOM logic.
 */

import type { Locale, OccupationRecord } from '@nextwave/shared';

const REDUNDANT_CN_PREFIX = /^CN-2022\s+[\w-]+\s*·\s*/;

export function getDisplayTitle(occ: OccupationRecord, locale: Locale): string {
  if (locale === 'zh-CN') return occ.titleZh;
  if (REDUNDANT_CN_PREFIX.test(occ.titleEn)) {
    return occ.titleEn.replace(REDUNDANT_CN_PREFIX, '');
  }
  return occ.titleEn;
}

export function getSecondaryTitle(occ: OccupationRecord, locale: Locale): string | null {
  const primary = getDisplayTitle(occ, locale);
  const alt = locale === 'zh-CN' ? occ.titleEn.replace(REDUNDANT_CN_PREFIX, '') : occ.titleZh;
  if (!alt || alt === primary) return null;
  return alt;
}
