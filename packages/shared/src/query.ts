/**
 * Shared occupation query parsing, serialization, filtering, and sorting engine (SRP + DRY).
 * Single authoritative implementation reused across Cloudflare Worker, React URL hook, and static client.
 * Depends on: types.ts, taxonomy.ts.
 * Excludes: SQL execution and HTTP transport.
 */

import { BARRIER_TAGS, EXPOSURE_TIERS, SECTORS } from './taxonomy.js';
import type {
  BarrierTagId,
  ExposureTierId,
  OccupationQueryParams,
  OccupationRecord,
  RegionScope,
  SectorId
} from './types.js';

const VALID_REGIONS = new Set<string>(['ALL', 'CN', 'US', 'GLOBAL']);
const VALID_SECTORS = new Set<string>(['ALL', ...SECTORS.map((s) => s.id)]);
const VALID_TIERS = new Set<string>(['ALL', ...EXPOSURE_TIERS.map((t) => t.id)]);
const VALID_BARRIERS = new Set<string>(['ALL', ...BARRIER_TAGS.map((b) => b.id)]);
const VALID_SORTS = new Set<string>([
  'score_desc',
  'score_asc',
  'citations_desc',
  'employment_desc',
  'title_asc'
]);

export function parsePositiveInt(raw: unknown, fallback: number, min: number, max: number): number {
  if (raw === null || raw === undefined || raw === '') return fallback;
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, Math.floor(num)));
}

/**
 * Parses URLSearchParams or plain string record into validated, NaN-proof OccupationQueryParams.
 */
export function parseOccupationQueryParams(
  input: URLSearchParams | Record<string, string | undefined>,
  defaultLimit = 50
): OccupationQueryParams {
  const get = (key: string): string | undefined =>
    input instanceof URLSearchParams ? (input.get(key) ?? undefined) : input[key];

  const regionRaw = get('region') ?? 'ALL';
  const sectorRaw = get('sector') ?? 'ALL';
  const tierRaw = get('tier') ?? 'ALL';
  const barrierRaw = get('barrier') ?? 'ALL';
  const sortRaw = get('sortBy') ?? 'score_desc';

  return {
    q: get('q') ?? '',
    region: (VALID_REGIONS.has(regionRaw) ? regionRaw : 'ALL') as RegionScope | 'ALL',
    sector: (VALID_SECTORS.has(sectorRaw) ? sectorRaw : 'ALL') as SectorId | 'ALL',
    tier: (VALID_TIERS.has(tierRaw) ? tierRaw : 'ALL') as ExposureTierId | 'ALL',
    barrier: (VALID_BARRIERS.has(barrierRaw) ? barrierRaw : 'ALL') as BarrierTagId | 'ALL',
    sourceId: get('sourceId')?.trim() || undefined,
    onlyMultiSource: get('onlyMultiSource') === 'true' || get('onlyMultiSource') === '1',
    onlyUnverified: get('onlyUnverified') === 'true' || get('onlyUnverified') === '1',
    sortBy: (VALID_SORTS.has(sortRaw) ? sortRaw : 'score_desc') as NonNullable<
      OccupationQueryParams['sortBy']
    >,
    page: parsePositiveInt(get('page'), 1, 1, 10000),
    limit: parsePositiveInt(get('limit'), defaultLimit, 1, 200)
  };
}

/**
 * Serializes OccupationQueryParams into canonical URLSearchParams (omitting defaults).
 */
export function serializeOccupationQueryParams(
  params: OccupationQueryParams,
  opts: { includePagination?: boolean } = {}
): URLSearchParams {
  const sp = new URLSearchParams();
  if (params.q && params.q.trim()) sp.set('q', params.q.trim());
  if (params.region && params.region !== 'ALL') sp.set('region', params.region);
  if (params.sector && params.sector !== 'ALL') sp.set('sector', params.sector);
  if (params.tier && params.tier !== 'ALL') sp.set('tier', params.tier);
  if (params.barrier && params.barrier !== 'ALL') sp.set('barrier', params.barrier);
  if (params.sourceId) sp.set('sourceId', params.sourceId);
  if (params.onlyMultiSource) sp.set('onlyMultiSource', 'true');
  if (params.onlyUnverified) sp.set('onlyUnverified', 'true');
  if (params.sortBy && params.sortBy !== 'score_desc') sp.set('sortBy', params.sortBy);
  if (opts.includePagination !== false) {
    if (params.page && params.page > 1) sp.set('page', String(params.page));
    if (params.limit && params.limit !== 50) sp.set('limit', String(params.limit));
  }
  return sp;
}

export interface OccupationQueryExecutionOptions {
  /** Optional locale code for title collation (defaults to zh-Hans-CN for legacy callers). */
  locale?: string;
  /** Optional custom search text extractor (e.g. including active locale translations). */
  getSearchText?: (rec: OccupationRecord) => string;
  /** Optional custom display title extractor for title_asc sorting. */
  getSortTitle?: (rec: OccupationRecord) => string;
}

export function filterAllOccupations(
  records: readonly OccupationRecord[],
  params: OccupationQueryParams,
  options?: OccupationQueryExecutionOptions
): OccupationRecord[] {
  const q = (params.q ?? '').trim().toLowerCase();
  const region = params.region && params.region !== 'ALL' ? params.region : null;
  const sector = params.sector && params.sector !== 'ALL' ? params.sector : null;
  const tier = params.tier && params.tier !== 'ALL' ? params.tier : null;
  const barrier = params.barrier && params.barrier !== 'ALL' ? params.barrier : null;
  const sourceId = params.sourceId?.trim() || null;

  const filtered = records.filter((rec) => {
    if (region && rec.region !== region) return false;
    if (sector && rec.sectorId !== sector) return false;
    if (tier && rec.tier !== tier) return false;
    if (barrier && !rec.barrierTags.includes(barrier)) return false;
    if (sourceId && !rec.citations.some((c) => c.sourceId === sourceId)) return false;
    if (params.onlyMultiSource && rec.citations.length < 2) return false;
    if (params.onlyUnverified && rec.verificationStatus !== 'unverified') return false;
    if (q) {
      const extra = options?.getSearchText ? options.getSearchText(rec) : '';
      const hay = [
        rec.titleZh,
        rec.titleEn,
        rec.code,
        rec.slug,
        rec.subCategoryZh,
        rec.subCategoryEn,
        rec.summaryZh ?? '',
        rec.summaryEn ?? '',
        extra
      ]
        .join(' ')
        .toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sortBy = params.sortBy ?? 'score_desc';
  return [...filtered].sort((a, b) => compareOccupations(a, b, sortBy, options));
}

export function filterAndSortOccupations(
  records: readonly OccupationRecord[],
  params: OccupationQueryParams,
  options?: OccupationQueryExecutionOptions
): { items: OccupationRecord[]; total: number; page: number; limit: number; totalPages: number } {
  const sorted = filterAllOccupations(records, params, options);

  const limit = parsePositiveInt(params.limit, 50, 1, 200);
  const total = sorted.length;
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const page = Math.min(totalPages, parsePositiveInt(params.page, 1, 1, 10000));
  const start = (page - 1) * limit;

  return {
    items: sorted.slice(start, start + limit),
    total,
    page,
    limit,
    totalPages
  };
}

function compareOccupations(
  a: OccupationRecord,
  b: OccupationRecord,
  sortBy: NonNullable<OccupationQueryParams['sortBy']>,
  options?: OccupationQueryExecutionOptions
): number {
  const scoreA = a.metrics.consensusScore;
  const scoreB = b.metrics.consensusScore;

  switch (sortBy) {
    case 'score_desc': {
      if (scoreA === null && scoreB === null) return a.code.localeCompare(b.code);
      if (scoreA === null) return 1;
      if (scoreB === null) return -1;
      if (scoreB !== scoreA) return scoreB - scoreA;
      if (b.citations.length !== a.citations.length) return b.citations.length - a.citations.length;
      return a.code.localeCompare(b.code);
    }
    case 'score_asc': {
      if (scoreA === null && scoreB === null) return a.code.localeCompare(b.code);
      if (scoreA === null) return 1;
      if (scoreB === null) return -1;
      if (scoreA !== scoreB) return scoreA - scoreB;
      return b.citations.length - a.citations.length;
    }
    case 'citations_desc': {
      if (b.citations.length !== a.citations.length) return b.citations.length - a.citations.length;
      return (scoreB ?? -1) - (scoreA ?? -1);
    }
    case 'employment_desc': {
      const empA = a.metrics.employmentCount ?? a.metrics.employmentGroupEstimate ?? -1;
      const empB = b.metrics.employmentCount ?? b.metrics.employmentGroupEstimate ?? -1;
      if (empB !== empA) return empB - empA;
      return (scoreB ?? -1) - (scoreA ?? -1);
    }
    case 'title_asc': {
      const titleA = options?.getSortTitle ? options.getSortTitle(a) : a.titleZh;
      const titleB = options?.getSortTitle ? options.getSortTitle(b) : b.titleZh;
      return titleA.localeCompare(titleB, options?.locale ?? 'zh-Hans-CN');
    }
  }
}
