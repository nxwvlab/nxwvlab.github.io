/**
 * Multilingual UI dictionary registry for nextwave across all 8 supported locales (SRP + OCP).
 * Depends on: @nextwave/shared Locale type, per-locale message modules.
 * Excludes: React components, API logic, and occupation dataset packs.
 */

import type { Locale } from '@nextwave/shared';
import { MESSAGES_DE } from './messages-de.js';
import { MESSAGES_EN } from './messages-en.js';
import { MESSAGES_ES } from './messages-es.js';
import { MESSAGES_FR } from './messages-fr.js';
import { MESSAGES_JA } from './messages-ja.js';
import { MESSAGES_KO } from './messages-ko.js';
import { MESSAGES_ZH_CN } from './messages-zh-CN.js';
import { MESSAGES_ZH_TW } from './messages-zh-TW.js';
import type { UiMessages } from './types.js';

export type { QuickChipMessage, UiMessages } from './types.js';

export const MESSAGES: Record<Locale, UiMessages> = {
  en: MESSAGES_EN,
  'zh-CN': MESSAGES_ZH_CN,
  'zh-TW': MESSAGES_ZH_TW,
  ja: MESSAGES_JA,
  ko: MESSAGES_KO,
  es: MESSAGES_ES,
  fr: MESSAGES_FR,
  de: MESSAGES_DE
};
