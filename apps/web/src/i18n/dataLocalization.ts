/**
 * dataLocalization (SRP: pure resolver mapping any OccupationRecord, SourceCitation,
 * UpstreamSourceMeta, or ChangelogEntry into the active Locale using the loaded LocaleDataPack).
 * Depends on: @nextwave/shared domain types.
 * Excludes: React state, network fetching, and UI JSX.
 */

import type {
  ChangelogEntry,
  DatasetSummary,
  Locale,
  LocaleDataPack,
  OccupationRecord,
  SourceCitation,
  UpstreamSourceMeta
} from '@nextwave/shared';

const REDUNDANT_CN_PREFIX = /^CN-2022\s+[\w-]+\s*·\s*/;

function formatTemplate(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}

export function getLocalizedTitle(
  occ: OccupationRecord,
  locale: Locale,
  pack: LocaleDataPack | null
): string {
  const fromPack = pack?.titles[occ.slug];
  if (fromPack) return fromPack;
  if (locale === 'zh-CN') return occ.titleZh;
  if (REDUNDANT_CN_PREFIX.test(occ.titleEn)) {
    return occ.titleEn.replace(REDUNDANT_CN_PREFIX, '');
  }
  return occ.titleEn;
}

export function getLocalizedSecondaryTitle(
  occ: OccupationRecord,
  locale: Locale,
  pack: LocaleDataPack | null
): string | null {
  const primary = getLocalizedTitle(occ, locale, pack);
  // Show the canonical source-region title as a subtle reference when it differs from the localized title
  const canonicalSource =
    occ.region === 'CN'
      ? occ.titleZh
      : occ.titleEn.replace(REDUNDANT_CN_PREFIX, '');
  if (!canonicalSource || canonicalSource === primary) {
    // If already matching canonical source, fall back to English or Chinese alternate if distinct
    const fallbackAlt =
      locale === 'en'
        ? occ.titleZh
        : occ.titleEn.replace(REDUNDANT_CN_PREFIX, '');
    if (!fallbackAlt || fallbackAlt === primary) return null;
    return fallbackAlt;
  }
  return canonicalSource;
}

export function getLocalizedSubCategory(
  occ: OccupationRecord,
  locale: Locale,
  pack: LocaleDataPack | null
): string {
  if (occ.region === 'GLOBAL') {
    const g = pack?.globalSubCategories[occ.slug];
    if (g) return g;
    return locale === 'zh-CN' ? occ.subCategoryZh : occ.subCategoryEn;
  }

  if (occ.region === 'US') {
    const u = pack?.usSubCategories[occ.subCategoryEn];
    if (u) return u;
    return locale === 'zh-CN' ? occ.subCategoryZh : occ.subCategoryEn;
  }

  // CN occupation: subCategoryZh is "middleName" or "middleName / minorName"
  if (locale === 'zh-CN') return occ.subCategoryZh;
  if (pack) {
    const parts = occ.subCategoryZh.split(' / ').map((p) => p.trim());
    const translated = parts.map((p) => pack.cnParts[p] || p);
    return translated.join(pack.templates.cnSubCategoryJoin || ' / ');
  }
  return occ.subCategoryEn;
}

export function getLocalizedSummary(
  occ: OccupationRecord,
  locale: Locale,
  pack: LocaleDataPack | null
): string | null {
  if (pack?.summariesBySlug[occ.slug]) {
    return pack.summariesBySlug[occ.slug]!;
  }

  if (occ.region === 'CN' && occ.summaryZh) {
    if (locale === 'zh-CN') return occ.summaryZh;
    if (pack) {
      const [headerPart, rubricPart] = occ.summaryZh.split('。');
      const [majorRaw, middleRaw] = (headerPart ?? '').split(' · ').map((s) => s.trim());
      const major = (majorRaw && pack.cnParts[majorRaw]) || majorRaw || '';
      const middle = (middleRaw && pack.cnParts[middleRaw]) || middleRaw || '';
      const rubric = rubricPart ? pack.cnRubrics[rubricPart.trim()] || rubricPart.trim() : '';
      if (rubric) {
        return formatTemplate(pack.templates.cnSummaryJoin, { major, middle, rubric });
      }
      return formatTemplate(pack.templates.cnSummaryNoRubric, { major, middle });
    }
  }

  if (locale === 'zh-CN') return occ.summaryZh || occ.summaryEn;
  return occ.summaryEn || occ.summaryZh;
}

export interface LocalizedCitationView {
  sourceName: string;
  metricName: string;
  rawScale: string;
  normalizationNote: string;
  excerpt: string | null;
}

export function getLocalizedCitation(
  cite: SourceCitation,
  occ: OccupationRecord,
  locale: Locale,
  pack: LocaleDataPack | null
): LocalizedCitationView {
  if (!pack) {
    return {
      sourceName: cite.sourceName,
      metricName: cite.metricName,
      rawScale: cite.rawScale,
      normalizationNote: cite.normalizationNote,
      excerpt: cite.excerpt
    };
  }

  const sourceName = pack.citationSources[cite.sourceId] || cite.sourceName;
  const metricName = pack.citationMetrics[cite.metricName] || cite.metricName;
  const rawScale = pack.citationRawScales[cite.rawScale] || cite.rawScale;
  const normalizationNote = pack.citationNormNotes[cite.normalizationNote] || cite.normalizationNote;

  let excerpt = cite.excerpt;
  if (cite.excerpt) {
    if (cite.sourceId === 'karpathy-jobs') {
      excerpt = pack.summariesBySlug[occ.slug] || cite.excerpt;
    } else if (cite.sourceId === 'optima-china-jobs') {
      if (pack.cnRubrics[cite.excerpt]) {
        excerpt = pack.cnRubrics[cite.excerpt]!;
      } else if (cite.excerpt.includes(' · ')) {
        const [majorRaw, middleRaw] = cite.excerpt.split(' · ').map((s) => s.trim());
        const major = (majorRaw && pack.cnParts[majorRaw]) || majorRaw || '';
        const middle = (middleRaw && pack.cnParts[middleRaw]) || middleRaw || '';
        excerpt = formatTemplate(pack.templates.cnSummaryNoRubric, { major, middle });
      }
    } else if (cite.sourceId === 'microsoft-working-with-ai') {
      const m = cite.excerpt.match(/(\d+(?:\.\d+)?)%/);
      if (m) {
        excerpt = formatTemplate(pack.templates.msExcerpt, { pct: m[1]! });
      }
    } else if (cite.sourceId === 'openai-gpts-are-gpts') {
      const m = cite.excerpt.match(/Human β=([^,]+),\s*GPT-4 β=([^\s]+)/);
      if (m) {
        excerpt = formatTemplate(pack.templates.oaExcerpt, { human: m[1]!, gpt: m[2]! });
      }
    }
  }

  return {
    sourceName,
    metricName,
    rawScale,
    normalizationNote,
    excerpt
  };
}

export function getLocalizedEducation(
  rawEducation: string | null,
  pack: LocaleDataPack | null
): string | null {
  if (!rawEducation) return null;
  return pack?.entryEducation[rawEducation] || rawEducation;
}

export function getLocalizedGroupLabel(
  rawLabel: string | null,
  locale: Locale,
  pack: LocaleDataPack | null
): string | undefined {
  if (!rawLabel) return undefined;
  if (locale === 'zh-CN') return rawLabel;
  if (!pack) return rawLabel;
  const groupZh = rawLabel.replace(/^七普中类估算：/, '').trim();
  const groupLocalized = pack.cnParts[groupZh] || groupZh;
  return formatTemplate(pack.templates.cnGroupEstimate, { group: groupLocalized });
}

export interface LocalizedSourceView {
  organization: string;
  methodology: string;
  scaleDescription: string;
  license: string;
}

export function getLocalizedSourceMeta(
  src: UpstreamSourceMeta,
  locale: Locale,
  pack: LocaleDataPack | null
): LocalizedSourceView {
  const fromPack = pack?.sources[src.id];
  if (fromPack) return fromPack;
  return {
    organization: src.organization,
    methodology: locale === 'zh-CN' ? src.methodology.zh : src.methodology.en,
    scaleDescription: locale === 'zh-CN' ? src.scaleDescription.zh : src.scaleDescription.en,
    license: src.license
  };
}

export function getLocalizedChangelog(
  entry: ChangelogEntry,
  summary: DatasetSummary | null,
  locale: Locale,
  pack: LocaleDataPack | null
): { title: string; summary: string } {
  if (entry.kind === 'dataset_sync' && pack && summary) {
    const sourceNames = summary.sources.map((s) => s.name).join(', ');
    return {
      title: formatTemplate(pack.templates.changelogSyncTitle, {
        total: summary.totalOccupations.toLocaleString(locale)
      }),
      summary: formatTemplate(pack.templates.changelogSyncSummary, {
        sources: sourceNames,
        verified: summary.verifiedCount.toLocaleString(locale),
        multiSource: summary.multiSourceCount.toLocaleString(locale),
        unverified: summary.unverifiedCount.toLocaleString(locale)
      })
    };
  }
  return {
    title: locale === 'zh-CN' ? entry.titleZh : entry.titleEn,
    summary: locale === 'zh-CN' ? entry.summaryZh : entry.summaryEn
  };
}

export function getLocalizedSearchText(
  occ: OccupationRecord,
  locale: Locale,
  pack: LocaleDataPack | null
): string {
  if (!pack) return '';
  const parts: string[] = [];
  const title = pack.titles[occ.slug];
  if (title) parts.push(title);
  const sub = getLocalizedSubCategory(occ, locale, pack);
  if (sub) parts.push(sub);
  const sum = pack.summariesBySlug[occ.slug];
  if (sum) parts.push(sum);
  return parts.join(' ');
}

export function formatLocaleNumber(value: number, locale: Locale): string {
  return value.toLocaleString(locale);
}

export function formatTemplateString(
  template: string,
  vars: Record<string, string | number>
): string {
  return formatTemplate(template, vars);
}
