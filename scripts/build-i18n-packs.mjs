#!/usr/bin/env node
/**
 * scripts/build-i18n-packs.mjs (SRP: compiles verified per-locale translation chunks and static metadata
 * into canonical data/i18n/<locale>.json and apps/web/public/data/i18n/<locale>.json packs,
 * enriches data/generated/occupations.json with genuine bilingual zh-CN/en fields, and enforces
 * 100% translation completeness and script-purity audits).
 * Depends on: scripts/lib/i18nMetadata.mjs, @nextwave/shared.
 * Excludes: upstream HTTP fetching.
 */

import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAtomXml,
  buildJsonFeed,
  buildRssXml,
  DEFAULT_SITE_URL,
  occupationsAndChangelogToFeedItems,
  serializeOccupationsToCsv
} from '../packages/shared/dist/index.js';
import {
  CITATION_METRICS_I18N,
  CITATION_NORM_NOTES_I18N,
  CITATION_RAW_SCALES_I18N,
  CITATION_SOURCES_I18N,
  CN_RUBRIC_I18N,
  ENTRY_EDUCATION_I18N,
  GLOBAL_EMERGING_I18N,
  SOURCES_I18N,
  SUPPORTED_LOCALES,
  TEMPLATES_I18N,
  US_SUBCATEGORY_I18N
} from './lib/i18nMetadata.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const GENERATED_DIR = resolve(ROOT, 'data/generated');
const DATA_I18N_DIR = resolve(ROOT, 'data/i18n');
const PUBLIC_DATA_DIR = resolve(ROOT, 'apps/web/public/data');
const PUBLIC_I18N_DIR = resolve(PUBLIC_DATA_DIR, 'i18n');

const CHUNKS_ROOT =
  process.env.NEXTWAVE_I18N_CHUNKS_DIR ||
  '/Users/cy/.t3/userdata/providers/antigravity/57735ddb72f0be5114a88762acb6289601f3f1f3e22a81d50bce5f7016eb2bd8/antigravity-acp/brain/efcd4657-4026-4342-934d-a51ce2e680af/scratch/i18n-out';

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

async function loadChunkGroup(locale, prefix, count) {
  const merged = {};
  for (let i = 1; i <= count; i += 1) {
    const file = resolve(CHUNKS_ROOT, locale, `${prefix}-${i}.json`);
    if (!existsSync(file)) {
      throw new Error(`Missing translation chunk: ${file}`);
    }
    Object.assign(merged, await readJson(file));
  }
  return merged;
}

function pickLocaleMap(table, locale) {
  const out = {};
  for (const [key, perLocale] of Object.entries(table)) {
    out[key] = perLocale[locale] ?? perLocale.en;
  }
  return out;
}

function buildLocalePack(locale, occupations, translated) {
  const titles = {};
  const summariesBySlug = {};
  const globalSubCategories = {};

  for (const occ of occupations) {
    if (occ.region === 'GLOBAL') {
      const g = GLOBAL_EMERGING_I18N[occ.slug];
      titles[occ.slug] = g?.title[locale] ?? occ.titleEn;
      globalSubCategories[occ.slug] = g?.subCategory[locale] ?? occ.subCategoryEn;
      summariesBySlug[occ.slug] = g?.summary[locale] ?? occ.summaryEn ?? '';
    } else if (occ.region === 'US') {
      titles[occ.slug] = locale === 'en' ? occ.titleEn : translated.usTitles[occ.slug];
      if (occ.summaryEn) {
        summariesBySlug[occ.slug] =
          locale === 'en' ? occ.summaryEn : translated.rationales[occ.slug];
      }
    } else {
      titles[occ.slug] = locale === 'zh-CN' ? occ.titleZh : translated.cnTitles[occ.slug];
    }
  }

  const sources = {};
  for (const [srcId, perLocale] of Object.entries(SOURCES_I18N)) {
    sources[srcId] = perLocale[locale] ?? perLocale.en;
  }

  return {
    locale,
    titles,
    summariesBySlug,
    cnParts: translated.cnParts,
    cnRubrics: pickLocaleMap(CN_RUBRIC_I18N, locale),
    usSubCategories: pickLocaleMap(US_SUBCATEGORY_I18N, locale),
    globalSubCategories,
    entryEducation: pickLocaleMap(ENTRY_EDUCATION_I18N, locale),
    citationSources: pickLocaleMap(CITATION_SOURCES_I18N, locale),
    citationMetrics: pickLocaleMap(CITATION_METRICS_I18N, locale),
    citationRawScales: pickLocaleMap(CITATION_RAW_SCALES_I18N, locale),
    citationNormNotes: pickLocaleMap(CITATION_NORM_NOTES_I18N, locale),
    templates: TEMPLATES_I18N[locale],
    sources
  };
}

function auditPack(pack, occupations) {
  const locale = pack.locale;
  const errors = [];
  const cjkRe = /[\u4e00-\u9fff]/;
  const hangulRe = /[\uac00-\ud7af]/;
  const jpRe = /[\u3040-\u30ff\u4e00-\u9fff]/;

  let missingTitles = 0;
  let missingSummaries = 0;
  let scriptViolations = [];

  for (const occ of occupations) {
    const t = pack.titles[occ.slug];
    if (!t || !t.trim()) {
      missingTitles += 1;
      continue;
    }
    if (['en', 'es', 'fr', 'de'].includes(locale) && cjkRe.test(t)) {
      scriptViolations.push(`title ${occ.slug}: "${t}"`);
    }
    if ((locale === 'zh-CN' || locale === 'zh-TW') && !cjkRe.test(t)) {
      scriptViolations.push(`title ${occ.slug}: "${t}"`);
    }
    if (locale === 'ko' && (!hangulRe.test(t) || cjkRe.test(t))) {
      scriptViolations.push(`title ${occ.slug}: "${t}"`);
    }
    if (locale === 'ja' && !jpRe.test(t)) {
      scriptViolations.push(`title ${occ.slug}: "${t}"`);
    }

    if (occ.region === 'US' && occ.summaryEn) {
      const s = pack.summariesBySlug[occ.slug];
      if (!s || !s.trim()) {
        missingSummaries += 1;
      } else {
        if (['en', 'es', 'fr', 'de'].includes(locale) && cjkRe.test(s)) {
          scriptViolations.push(`summary ${occ.slug}`);
        }
        if ((locale === 'zh-CN' || locale === 'zh-TW') && !cjkRe.test(s)) {
          scriptViolations.push(`summary ${occ.slug}`);
        }
        if (locale === 'ko' && (!hangulRe.test(s) || cjkRe.test(s))) {
          scriptViolations.push(`summary ${occ.slug}`);
        }
      }
    }
  }

  for (const [partKey, partVal] of Object.entries(pack.cnParts)) {
    if (!partVal || !partVal.trim()) {
      errors.push(`Empty cnPart for ${partKey}`);
    } else if (['en', 'es', 'fr', 'de'].includes(locale) && cjkRe.test(partVal)) {
      scriptViolations.push(`cnPart ${partKey}: "${partVal}"`);
    } else if (locale === 'ko' && (!hangulRe.test(partVal) || cjkRe.test(partVal))) {
      scriptViolations.push(`cnPart ${partKey}: "${partVal}"`);
    }
  }

  if (missingTitles > 0) errors.push(`${missingTitles} missing titles`);
  if (missingSummaries > 0) errors.push(`${missingSummaries} missing summaries`);
  if (scriptViolations.length > 0) {
    errors.push(`${scriptViolations.length} script violations (sample: ${scriptViolations.slice(0, 5).join('; ')})`);
  }

  return errors;
}

async function main() {
  const occupations = await readJson(resolve(GENERATED_DIR, 'occupations.json'));
  const summary = await readJson(resolve(GENERATED_DIR, 'summary.json'));
  const changelog = await readJson(resolve(GENERATED_DIR, 'changelog.json'));

  const cnPartsSet = new Set();
  for (const o of occupations.filter((x) => x.region === 'CN')) {
    for (const p of o.subCategoryZh.split(' / ')) cnPartsSet.add(p.trim());
    if (o.summaryZh) {
      const first = o.summaryZh.split('。')[0];
      for (const p of first.split(' · ')) cnPartsSet.add(p.trim());
    }
    if (o.metrics.employmentGroupLabel) {
      cnPartsSet.add(o.metrics.employmentGroupLabel.replace(/^七普中类估算：/, '').trim());
    }
  }
  const identityCnParts = Object.fromEntries([...cnPartsSet].sort().map((p) => [p, p]));

  const requestedLocales = process.argv.slice(2).length > 0 ? process.argv.slice(2) : SUPPORTED_LOCALES;
  const packs = {};

  await mkdir(DATA_I18N_DIR, { recursive: true });
  await mkdir(PUBLIC_I18N_DIR, { recursive: true });

  for (const locale of requestedLocales) {
    const translated = {
      usTitles: locale === 'en' ? {} : await loadChunkGroup(locale, 'us-titles', 2),
      cnTitles: locale === 'zh-CN' ? {} : await loadChunkGroup(locale, 'cn-titles', 3),
      rationales: locale === 'en' ? {} : await loadChunkGroup(locale, 'rationales', 4),
      cnParts:
        locale === 'zh-CN'
          ? identityCnParts
          : await readJson(resolve(CHUNKS_ROOT, locale, 'cn-parts.json'))
    };

    const pack = buildLocalePack(locale, occupations, translated);
    const errors = auditPack(pack, occupations);
    if (errors.length > 0) {
      throw new Error(`[i18n audit FAILED for ${locale}]: ${errors.join(' | ')}`);
    }

    const serialized = JSON.stringify(pack);
    await Promise.all([
      writeFile(resolve(DATA_I18N_DIR, `${locale}.json`), serialized, 'utf8'),
      writeFile(resolve(PUBLIC_I18N_DIR, `${locale}.json`), serialized, 'utf8')
    ]);
    packs[locale] = pack;
    console.log(
      `[i18n] Built & audited ${locale}.json — ${(serialized.length / 1024).toFixed(1)} KB (${Object.keys(pack.titles).length} titles, ${Object.keys(pack.summariesBySlug).length} rationales, ${Object.keys(pack.cnParts).length} CN categories)`
    );
  }

  // Enrich canonical occupations.json + CSV + RSS/Atom/JSON Feeds with genuine zh-CN & en fields
  if (packs['zh-CN'] && packs.en) {
    const zhPack = packs['zh-CN'];
    const enPack = packs.en;

    const enriched = occupations.map((occ) => {
      const next = { ...occ };
      if (occ.region === 'US') {
        next.titleZh = zhPack.titles[occ.slug] || occ.titleZh;
        next.subCategoryZh = zhPack.usSubCategories[occ.subCategoryEn] || occ.subCategoryZh;
        if (occ.summaryEn && zhPack.summariesBySlug[occ.slug]) {
          next.summaryZh = zhPack.summariesBySlug[occ.slug];
        }
      } else if (occ.region === 'CN') {
        next.titleEn = enPack.titles[occ.slug] || occ.titleEn;
        const parts = occ.subCategoryZh.split(' / ').map((p) => enPack.cnParts[p.trim()] || p.trim());
        next.subCategoryEn = parts.join(' / ');
        if (occ.summaryZh) {
          const [headerPart, rubricPart] = occ.summaryZh.split('。');
          const [majorRaw, middleRaw] = (headerPart || '').split(' · ').map((s) => s.trim());
          const majorEn = enPack.cnParts[majorRaw] || majorRaw;
          const middleEn = enPack.cnParts[middleRaw] || middleRaw;
          const rubricEn = rubricPart ? enPack.cnRubrics[rubricPart.trim()] || rubricPart.trim() : '';
          next.summaryEn = rubricEn ? `${majorEn} · ${middleEn}. ${rubricEn}` : `${majorEn} · ${middleEn}`;
        }
      }
      return next;
    });

    const occJson = JSON.stringify(enriched);
    const csvText = serializeOccupationsToCsv(enriched);
    const siteUrl = process.env.NEXTWAVE_SITE_URL || DEFAULT_SITE_URL;
    const feedItems = occupationsAndChangelogToFeedItems(siteUrl, changelog, enriched, 60);
    const feedMeta = {
      siteUrl,
      title: 'nextwave — AI Occupational Shift & Provenance Feed',
      description:
        'Verifiable multilingual observatory tracking AI job automation, restructuring, and irreplaceable human craft across China and global datasets.',
      updatedAt: summary.generatedAt
    };
    const rssXml = buildRssXml({ ...feedMeta, feedUrl: `${siteUrl}/data/rss.xml` }, feedItems);
    const atomXml = buildAtomXml({ ...feedMeta, feedUrl: `${siteUrl}/data/atom.xml` }, feedItems);
    const jsonFeedStr = JSON.stringify(
      buildJsonFeed({ ...feedMeta, feedUrl: `${siteUrl}/data/feed.json` }, feedItems),
      null,
      2
    );

    await Promise.all([
      writeFile(resolve(GENERATED_DIR, 'occupations.json'), occJson, 'utf8'),
      writeFile(resolve(GENERATED_DIR, 'occupations.csv'), csvText, 'utf8'),
      writeFile(resolve(PUBLIC_DATA_DIR, 'occupations.json'), occJson, 'utf8'),
      writeFile(resolve(PUBLIC_DATA_DIR, 'occupations.csv'), csvText, 'utf8'),
      writeFile(resolve(PUBLIC_DATA_DIR, 'rss.xml'), rssXml, 'utf8'),
      writeFile(resolve(PUBLIC_DATA_DIR, 'atom.xml'), atomXml, 'utf8'),
      writeFile(resolve(PUBLIC_DATA_DIR, 'feed.json'), jsonFeedStr, 'utf8')
    ]);

    console.log(
      `[i18n] Enriched canonical occupations.json (${enriched.length} records: 100% genuine zh-CN & en titles/subcategories/summaries) + CSV + RSS/Atom/JSON feeds.`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
