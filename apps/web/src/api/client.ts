/**
 * Dual-mode data client for nextwave web workbench (SRP: abstracts live Cloudflare Worker API vs static GitHub Pages snapshot).
 * Depends on: @nextwave/shared (query parser/serializer, filter engine, default constants).
 * Excludes: React state and DOM manipulation.
 */

import {
  DEFAULT_API_URL,
  filterAllOccupations,
  filterAndSortOccupations,
  parseOccupationQueryParams,
  serializeOccupationQueryParams,
  type ChangelogEntry,
  type CommunitySubmissionInput,
  type CommunitySubmissionRecord,
  type DatasetSummary,
  type OccupationQueryExecutionOptions,
  type OccupationQueryParams,
  type OccupationRecord,
  type PaginatedResponse,
  type WebhookSubscriptionInput
} from '@nextwave/shared';

export type ApiRuntimeMode = 'worker_d1' | 'static_snapshot';

export interface LiveWebhookRegistrationResult {
  id: string;
  channel: string;
  endpointUrl: string;
  signingSecret: string;
  unsubscribeToken: string;
  unsubscribeUrl: string;
}

export interface INextwaveClient {
  getApiOrigin(): string;
  getStaticDataBase(): string;
  detectMode(): Promise<ApiRuntimeMode>;
  getSummary(): Promise<{ summary: DatasetSummary; mode: ApiRuntimeMode }>;
  queryOccupations(
    params: OccupationQueryParams,
    options?: OccupationQueryExecutionOptions
  ): Promise<PaginatedResponse<OccupationRecord>>;
  getAllForMatrix(
    params: OccupationQueryParams,
    options?: OccupationQueryExecutionOptions
  ): Promise<OccupationRecord[]>;
  getOccupationDetail(
    slug: string
  ): Promise<{ occupation: OccupationRecord; communitySubmissions: CommunitySubmissionRecord[] } | null>;
  getChangelog(): Promise<ChangelogEntry[]>;
  listSubmissions(): Promise<CommunitySubmissionRecord[]>;
  createSubmission(
    input: CommunitySubmissionInput
  ): Promise<{ ok: true; data: CommunitySubmissionRecord } | { ok: false; errors: string[] }>;
  registerWebhook(
    input: WebhookSubscriptionInput
  ): Promise<{ ok: true; data: LiveWebhookRegistrationResult } | { ok: false; errors: string[] }>;
  runRawApiRequest(pathWithQuery: string): Promise<{ status: number; durationMs: number; body: string }>;
}

const CONFIGURED_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') || '';
const BASE_URL = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');

class NextwaveClient implements INextwaveClient {
  private mode: ApiRuntimeMode | null = null;
  private modePromise: Promise<ApiRuntimeMode> | null = null;
  private cachedAllOccupations: OccupationRecord[] | null = null;
  private cachedLiveSnapshot: OccupationRecord[] | null = null;
  private cachedSummary: DatasetSummary | null = null;
  private cachedChangelog: ChangelogEntry[] | null = null;

  getApiOrigin(): string {
    if (CONFIGURED_API_BASE) return CONFIGURED_API_BASE;
    if (typeof window !== 'undefined') return window.location.origin;
    return DEFAULT_API_URL;
  }

  getStaticDataBase(): string {
    if (typeof window !== 'undefined') {
      return `${window.location.origin}${BASE_URL}/data`;
    }
    return `${BASE_URL}/data`;
  }

  async detectMode(): Promise<ApiRuntimeMode> {
    if (this.mode) return this.mode;
    if (!this.modePromise) {
      this.modePromise = this.probeMode().then((resolved) => {
        this.mode = resolved;
        return resolved;
      });
    }
    return this.modePromise;
  }

  private async probeMode(): Promise<ApiRuntimeMode> {
    const probeUrl = `${CONFIGURED_API_BASE}/api/v1/health`;
    try {
      const res = await fetch(probeUrl, { signal: AbortSignal.timeout(2500) });
      if (res.ok) {
        const json = (await res.json()) as { service?: string; totalOccupations?: number };
        if (json.service === 'nextwave' && (json.totalOccupations ?? 0) > 0) {
          return 'worker_d1';
        }
      }
    } catch {
      // Static verified snapshot fallback (GitHub Pages / local preview without D1)
    }
    return 'static_snapshot';
  }

  private async loadStaticDataset(): Promise<OccupationRecord[]> {
    if (this.cachedAllOccupations) return this.cachedAllOccupations;
    const res = await fetch(`${BASE_URL}/data/occupations.json`);
    if (!res.ok) throw new Error(`Failed to load static snapshot (${res.status})`);
    this.cachedAllOccupations = (await res.json()) as OccupationRecord[];
    return this.cachedAllOccupations;
  }

  private async loadLiveSnapshot(): Promise<OccupationRecord[]> {
    if (this.cachedLiveSnapshot) return this.cachedLiveSnapshot;
    const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/snapshots/latest?format=json`);
    if (res.ok) {
      this.cachedLiveSnapshot = (await res.json()) as OccupationRecord[];
      return this.cachedLiveSnapshot;
    }
    return this.loadStaticDataset();
  }

  async getSummary(): Promise<{ summary: DatasetSummary; mode: ApiRuntimeMode }> {
    const mode = await this.detectMode();
    if (this.cachedSummary) return { summary: this.cachedSummary, mode };
    if (mode === 'worker_d1') {
      const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/stats`);
      if (res.ok) {
        this.cachedSummary = (await res.json()) as DatasetSummary;
        return { summary: this.cachedSummary, mode };
      }
    }
    const res = await fetch(`${BASE_URL}/data/summary.json`);
    if (!res.ok) throw new Error(`Failed to load summary (${res.status})`);
    this.cachedSummary = (await res.json()) as DatasetSummary;
    return { summary: this.cachedSummary, mode };
  }

  async queryOccupations(
    params: OccupationQueryParams,
    options?: OccupationQueryExecutionOptions
  ): Promise<PaginatedResponse<OccupationRecord>> {
    const mode = await this.detectMode();
    if (mode === 'worker_d1' && !options?.getSearchText) {
      const qs = buildQueryString(params);
      const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/occupations${qs ? `?${qs}` : ''}`);
      if (res.ok) {
        return (await res.json()) as PaginatedResponse<OccupationRecord>;
      }
    }
    const [all, { summary }] = await Promise.all([
      mode === 'worker_d1' ? this.loadLiveSnapshot() : this.loadStaticDataset(),
      this.getSummary()
    ]);
    const filtered = filterAndSortOccupations(all, params, options);
    return {
      data: filtered.items,
      meta: {
        total: filtered.total,
        page: filtered.page,
        limit: filtered.limit,
        totalPages: filtered.totalPages,
        datasetVersion: summary.version,
        apiMode: mode
      }
    };
  }

  async getAllForMatrix(
    params: OccupationQueryParams,
    options?: OccupationQueryExecutionOptions
  ): Promise<OccupationRecord[]> {
    const mode = await this.detectMode();
    const all = mode === 'worker_d1' ? await this.loadLiveSnapshot() : await this.loadStaticDataset();
    return filterAllOccupations(all, params, options);
  }

  async getOccupationDetail(
    slug: string
  ): Promise<{ occupation: OccupationRecord; communitySubmissions: CommunitySubmissionRecord[] } | null> {
    const mode = await this.detectMode();
    if (mode === 'worker_d1') {
      const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/occupations/${encodeURIComponent(slug)}`);
      if (res.ok) {
        return (await res.json()) as {
          occupation: OccupationRecord;
          communitySubmissions: CommunitySubmissionRecord[];
        };
      }
    }
    const all = await this.loadStaticDataset();
    const found = all.find((o) => o.slug === slug);
    return found ? { occupation: found, communitySubmissions: [] } : null;
  }

  async getChangelog(): Promise<ChangelogEntry[]> {
    if (this.cachedChangelog) return this.cachedChangelog;
    const mode = await this.detectMode();
    if (mode === 'worker_d1') {
      const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/changelog`);
      if (res.ok) {
        const json = (await res.json()) as { data: ChangelogEntry[] };
        this.cachedChangelog = json.data;
        return this.cachedChangelog;
      }
    }
    const res = await fetch(`${BASE_URL}/data/changelog.json`);
    if (!res.ok) return [];
    this.cachedChangelog = (await res.json()) as ChangelogEntry[];
    return this.cachedChangelog;
  }

  async listSubmissions(): Promise<CommunitySubmissionRecord[]> {
    const mode = await this.detectMode();
    if (mode !== 'worker_d1') return [];
    const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/submissions?limit=25`);
    if (!res.ok) return [];
    const json = (await res.json()) as { data: CommunitySubmissionRecord[] };
    return json.data;
  }

  async createSubmission(
    input: CommunitySubmissionInput
  ): Promise<{ ok: true; data: CommunitySubmissionRecord } | { ok: false; errors: string[] }> {
    const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/submissions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    const json = (await res.json().catch(() => ({}))) as {
      data?: CommunitySubmissionRecord;
      errors?: string[];
    };
    if (!res.ok || !json.data) {
      return { ok: false, errors: json.errors ?? [`Request failed (HTTP ${res.status})`] };
    }
    return { ok: true, data: json.data };
  }

  async registerWebhook(
    input: WebhookSubscriptionInput
  ): Promise<{ ok: true; data: LiveWebhookRegistrationResult } | { ok: false; errors: string[] }> {
    const res = await fetch(`${CONFIGURED_API_BASE}/api/v1/subscriptions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(input)
    });
    const json = (await res.json().catch(() => ({}))) as {
      data?: LiveWebhookRegistrationResult;
      errors?: string[];
    };
    if (!res.ok || !json.data) {
      return { ok: false, errors: json.errors ?? [`Request failed (HTTP ${res.status})`] };
    }
    return { ok: true, data: json.data };
  }

  async runRawApiRequest(pathWithQuery: string): Promise<{ status: number; durationMs: number; body: string }> {
    const mode = await this.detectMode();
    const t0 = performance.now();
    if (mode === 'worker_d1') {
      const res = await fetch(`${CONFIGURED_API_BASE}${pathWithQuery}`);
      const body = await res.text();
      return { status: res.status, durationMs: Math.round(performance.now() - t0), body };
    }
    const url = new URL(pathWithQuery, 'https://local.nextwave');
    if (url.pathname === '/api/v1/stats') {
      const { summary } = await this.getSummary();
      return { status: 200, durationMs: Math.round(performance.now() - t0), body: JSON.stringify(summary, null, 2) };
    }
    if (url.pathname === '/api/v1/sources') {
      const { summary } = await this.getSummary();
      return {
        status: 200,
        durationMs: Math.round(performance.now() - t0),
        body: JSON.stringify({ version: summary.version, sources: summary.sources }, null, 2)
      };
    }
    if (url.pathname === '/api/v1/changelog') {
      const data = await this.getChangelog();
      return { status: 200, durationMs: Math.round(performance.now() - t0), body: JSON.stringify({ data }, null, 2) };
    }
    if (url.pathname === '/api/v1/openapi.json') {
      const res = await fetch(`${BASE_URL}/data/openapi.json`);
      return { status: res.status, durationMs: Math.round(performance.now() - t0), body: await res.text() };
    }
    const parsedParams = parseOccupationQueryParams(url.searchParams, 5);
    const result = await this.queryOccupations(parsedParams);
    return { status: 200, durationMs: Math.round(performance.now() - t0), body: JSON.stringify(result, null, 2) };
  }
}

export function buildQueryString(params: OccupationQueryParams): string {
  return serializeOccupationQueryParams(params).toString();
}

export function buildGithubIssueSubmissionUrl(input: Partial<CommunitySubmissionInput>): string {
  const title = `[evidence] ${input.proposedTitleZh || input.proposedTitleEn || 'Occupation submission'}`;
  const body = [
    '### nextwave Verifiable Evidence Proposal',
    `- **Type**: ${input.submissionType ?? 'evidence_update'}`,
    `- **Target Slug**: ${input.occupationSlug ?? '(new occupation)'}`,
    `- **Chinese Title**: ${input.proposedTitleZh ?? ''}`,
    `- **English Title**: ${input.proposedTitleEn ?? ''}`,
    `- **Region**: ${input.region ?? 'GLOBAL'}`,
    `- **Sector**: ${input.sectorId ?? 'software-data-ai'}`,
    `- **Proposed Score (0-10)**: ${input.proposedScore ?? 'N/A (non-numeric evidence)'}`,
    `- **Evidence Kind**: ${input.evidenceKind ?? 'academic_paper'}`,
    `- **Source Title**: ${input.sourceTitle ?? ''}`,
    `- **Source URL**: ${input.sourceUrl ?? ''}`,
    '',
    '### Verifiable Rationale & Excerpt',
    input.rationale ?? ''
  ].join('\n');

  const sp = new URLSearchParams({
    title,
    labels: 'evidence-submission',
    body
  });
  return `https://github.com/nxwvlab/nextwave/issues/new?${sp.toString()}`;
}

export const defaultNextwaveClient: INextwaveClient = new NextwaveClient();
