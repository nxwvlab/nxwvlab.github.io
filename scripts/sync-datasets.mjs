#!/usr/bin/env node
/**
 * sync-datasets.mjs (SRP: thin orchestrator executing registered UPSTREAM_INGESTORS and writing verified snapshots & feeds).
 * Depends on: @nextwave/shared, scripts/lib/ingestors.mjs.
 * Excludes: per-source parsing logic, Cloudflare mutations, and UI rendering.
 */

import { copyFile, mkdir, readdir, writeFile } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAtomXml,
  buildJsonFeed,
  buildLlmsTxt,
  buildOpenApiSpec,
  buildRssXml,
  DEFAULT_API_URL,
  DEFAULT_SITE_URL,
  EXPOSURE_TIERS,
  filterAllOccupations,
  occupationsAndChangelogToFeedItems,
  SECTORS,
  serializeOccupationsToCsv
} from '../packages/shared/dist/index.js';
import { UPSTREAM_INGESTORS } from './lib/ingestors.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const GENERATED_DIR = resolve(ROOT, 'data/generated');
const DATA_I18N_DIR = resolve(ROOT, 'data/i18n');
const PUBLIC_DATA_DIR = resolve(ROOT, 'apps/web/public/data');
const PUBLIC_I18N_DIR = resolve(PUBLIC_DATA_DIR, 'i18n');

const SITE_URL = process.env.NEXTWAVE_SITE_URL || DEFAULT_SITE_URL;
const API_URL = process.env.NEXTWAVE_API_URL || DEFAULT_API_URL;
const NOW = new Date();
const NOW_ISO = NOW.toISOString();
const DATASET_VERSION = `${NOW.getUTCFullYear()}.${String(NOW.getUTCMonth() + 1).padStart(2, '0')}.${String(NOW.getUTCDate()).padStart(2, '0')}`;

async function main() {
  console.log(`[nextwave] Running ${UPSTREAM_INGESTORS.length} registered upstream ingestors...`);
  const results = await Promise.all(UPSTREAM_INGESTORS.map((ingestor) => ingestor.ingest(NOW_ISO)));

  const rawOccupations = results.flatMap((r) => r.occupations);
  const sources = results.flatMap((r) => r.sources);
  const occupations = filterAllOccupations(rawOccupations, { sortBy: 'score_desc' });

  const tierCounts = Object.fromEntries(EXPOSURE_TIERS.map((t) => [t.id, 0]));
  const sectorCounts = Object.fromEntries(SECTORS.map((s) => [s.id, 0]));
  const regionCounts = { CN: 0, US: 0, GLOBAL: 0 };
  let verifiedCount = 0;
  let unverifiedCount = 0;
  let multiSourceCount = 0;

  for (const occ of occupations) {
    tierCounts[occ.tier] = (tierCounts[occ.tier] || 0) + 1;
    sectorCounts[occ.sectorId] = (sectorCounts[occ.sectorId] || 0) + 1;
    regionCounts[occ.region] = (regionCounts[occ.region] || 0) + 1;
    if (occ.verificationStatus === 'verified') verifiedCount += 1;
    else unverifiedCount += 1;
    if (occ.citations.length >= 2) multiSourceCount += 1;
  }

  const summary = {
    version: DATASET_VERSION,
    generatedAt: NOW_ISO,
    totalOccupations: occupations.length,
    verifiedCount,
    unverifiedCount,
    multiSourceCount,
    tierCounts,
    regionCounts,
    sectorCounts,
    sources
  };

  const changelog = [
    {
      id: `sync-${DATASET_VERSION}`,
      version: DATASET_VERSION,
      publishedAt: NOW_ISO,
      kind: 'dataset_sync',
      titleZh: `全量上游开源数据集同步与多源交叉核验（${occupations.length} 个职业）`,
      titleEn: `Upstream open-dataset sync & cross-source reconciliation (${occupations.length} occupations)`,
      summaryZh: `已从 ${sources.map((s) => s.name).join('、')} 拉取并校验 SHA-256 指纹：收录 ${verifiedCount} 个有出处职业（其中 ${multiSourceCount} 个具备多数据源交叉区间），并显式保留 ${unverifiedCount} 个新兴待核验岗位供社区提交证据。`,
      summaryEn: `Fetched and SHA-256 verified ${sources.map((s) => s.name).join(', ')}: ${verifiedCount} cited occupations (${multiSourceCount} multi-source reconciled) plus ${unverifiedCount} explicitly unscored emerging roles open for community submissions.`,
      affectedSlugs: occupations.slice(0, 8).map((o) => o.slug),
      sourceUrl: 'https://github.com/nxwvlab/nextwave'
    }
  ];

  const csvText = serializeOccupationsToCsv(occupations);
  const feedItems = occupationsAndChangelogToFeedItems(SITE_URL, changelog, occupations, 60);
  const feedMeta = {
    siteUrl: SITE_URL,
    title: 'nextwave — AI Occupational Shift & Provenance Feed',
    description:
      'Verifiable bilingual observatory tracking AI job automation, restructuring, and irreplaceable human craft across China and global datasets.',
    updatedAt: NOW_ISO
  };

  const rssXml = buildRssXml({ ...feedMeta, feedUrl: `${SITE_URL}/data/rss.xml` }, feedItems);
  const atomXml = buildAtomXml({ ...feedMeta, feedUrl: `${SITE_URL}/data/atom.xml` }, feedItems);
  const jsonFeedStr = JSON.stringify(
    buildJsonFeed({ ...feedMeta, feedUrl: `${SITE_URL}/data/feed.json` }, feedItems),
    null,
    2
  );
  const openApiJson = JSON.stringify(buildOpenApiSpec(API_URL, DATASET_VERSION), null, 2);
  const llmsTxt = `${buildLlmsTxt({ siteUrl: SITE_URL, apiUrl: API_URL, summary })}\n`;

  await mkdir(GENERATED_DIR, { recursive: true });
  await mkdir(PUBLIC_DATA_DIR, { recursive: true });
  await mkdir(PUBLIC_I18N_DIR, { recursive: true });

  // Mirror checked-in per-locale translation packs into apps/web/public/data/i18n/
  try {
    const i18nFiles = (await readdir(DATA_I18N_DIR)).filter((f) => f.endsWith('.json'));
    await Promise.all(
      i18nFiles.map((f) => copyFile(resolve(DATA_I18N_DIR, f), resolve(PUBLIC_I18N_DIR, f)))
    );
  } catch {
    // ignore if data/i18n has not been generated yet
  }

  const occJson = JSON.stringify(occupations);
  const summaryJson = JSON.stringify(summary, null, 2);
  const changelogJson = JSON.stringify(changelog, null, 2);

  await Promise.all([
    writeFile(resolve(GENERATED_DIR, 'occupations.json'), occJson, 'utf8'),
    writeFile(resolve(GENERATED_DIR, 'summary.json'), summaryJson, 'utf8'),
    writeFile(resolve(GENERATED_DIR, 'changelog.json'), changelogJson, 'utf8'),
    writeFile(resolve(GENERATED_DIR, 'occupations.csv'), csvText, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'occupations.json'), occJson, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'summary.json'), summaryJson, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'changelog.json'), changelogJson, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'occupations.csv'), csvText, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'rss.xml'), rssXml, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'atom.xml'), atomXml, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'feed.json'), jsonFeedStr, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'openapi.json'), openApiJson, 'utf8'),
    writeFile(resolve(PUBLIC_DATA_DIR, 'llms.txt'), llmsTxt, 'utf8')
  ]);

  console.log(
    `[nextwave] Sync complete (${DATASET_VERSION}): ${occupations.length} occupations (${verifiedCount} verified, ${multiSourceCount} multi-source, ${unverifiedCount} unverified).`
  );
}

main().catch((err) => {
  console.error('[nextwave] Dataset sync failed:', err);
  process.exit(1);
});
