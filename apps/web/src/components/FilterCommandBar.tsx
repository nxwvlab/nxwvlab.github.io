/**
 * FilterCommandBar (SRP: full-width modern horizontal filter bar replacing the legacy sidebar —
 * region segmented tabs, sector & barrier selectors, provenance quick pills, view switcher,
 * sort selector, active filter chips, and URL-synced API/RSS/Webhook quick actions).
 * Depends on: @nextwave/shared, api/client.ts, lucide-react, i18n/messages.ts.
 * Excludes: table rendering and network execution.
 */

import { useState } from 'react';
import {
  BellRing,
  Check,
  Code2,
  Grid2x2,
  List,
  RotateCcw,
  Rss,
  ShieldCheck,
  Sparkles,
  X
} from 'lucide-react';
import {
  BARRIER_MAP,
  BARRIER_TAGS,
  DEFAULT_API_URL,
  SECTOR_MAP,
  SECTORS,
  TIER_MAP,
  type DatasetSummary,
  type Locale,
  type OccupationQueryParams,
  type RegionScope,
  type SectorId,
  type BarrierTagId
} from '@nextwave/shared';
import { buildQueryString, type ApiRuntimeMode } from '../api/client.js';
import { useNextwaveClient } from '../api/ClientContext.js';
import type { ExplorerDisplayMode } from '../hooks/useWorkbenchUrlState.js';
import type { UiMessages } from '../i18n/messages.js';

interface FilterCommandBarProps {
  query: OccupationQueryParams;
  summary: DatasetSummary | null;
  totalMatched: number;
  displayMode: ExplorerDisplayMode;
  runtimeMode: ApiRuntimeMode;
  onPatchQuery: (patch: Partial<OccupationQueryParams>) => void;
  onReset: () => void;
  onChangeDisplayMode: (mode: ExplorerDisplayMode) => void;
  onJumpSubscribe: () => void;
  locale: Locale;
  messages: UiMessages;
}

export function FilterCommandBar({
  query,
  summary,
  totalMatched,
  displayMode,
  runtimeMode,
  onPatchQuery,
  onReset,
  onChangeDisplayMode,
  onJumpSubscribe,
  locale,
  messages
}: FilterCommandBarProps) {
  const client = useNextwaveClient();
  const [copiedKey, setCopiedKey] = useState<'api' | 'rss' | null>(null);
  const zh = locale === 'zh-CN';

  const regions: Array<{ id: RegionScope | 'ALL'; label: string; count?: number }> = [
    { id: 'ALL', label: messages.rail.allRegions, count: summary?.totalOccupations },
    { id: 'CN', label: zh ? '中国' : 'CN', count: summary?.regionCounts.CN },
    { id: 'US', label: zh ? '美国' : 'US', count: summary?.regionCounts.US },
    { id: 'GLOBAL', label: zh ? '2026 新兴' : '2026', count: summary?.regionCounts.GLOBAL }
  ];

  const qs = buildQueryString({ ...query, page: 1, limit: 50 });
  const isLive = runtimeMode === 'worker_d1';
  const apiOrigin = isLive ? client.getApiOrigin() : DEFAULT_API_URL;
  const staticBase = client.getStaticDataBase();
  const apiCopyUrl = isLive
    ? `${apiOrigin}/api/v1/occupations${qs ? `?${qs}` : ''}`
    : `${staticBase}/occupations.json`;
  const rssUrl = isLive
    ? `${apiOrigin}/api/v1/feeds/rss.xml${qs ? `?${qs}` : ''}`
    : `${staticBase}/rss.xml`;

  const handleCopy = async (kind: 'api' | 'rss', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const activeChips: Array<{ id: string; label: string; clear: () => void }> = [];
  if (query.q?.trim()) {
    activeChips.push({
      id: 'q',
      label: `${zh ? '搜索' : 'Search'}: “${query.q.trim()}”`,
      clear: () => onPatchQuery({ q: '' })
    });
  }
  if (query.region && query.region !== 'ALL') {
    activeChips.push({
      id: 'region',
      label: `${zh ? '范围' : 'Scope'}: ${query.region}`,
      clear: () => onPatchQuery({ region: 'ALL' })
    });
  }
  if (query.tier && query.tier !== 'ALL') {
    const t = TIER_MAP[query.tier];
    activeChips.push({
      id: 'tier',
      label: `${t.code} ${zh ? t.label.zh : t.label.en}`,
      clear: () => onPatchQuery({ tier: 'ALL' })
    });
  }
  if (query.sector && query.sector !== 'ALL') {
    const s = SECTOR_MAP[query.sector];
    activeChips.push({
      id: 'sector',
      label: `${s.code} ${zh ? s.shortLabel.zh : s.shortLabel.en}`,
      clear: () => onPatchQuery({ sector: 'ALL' })
    });
  }
  if (query.barrier && query.barrier !== 'ALL') {
    const b = BARRIER_MAP[query.barrier];
    activeChips.push({
      id: 'barrier',
      label: zh ? b.label.zh : b.label.en,
      clear: () => onPatchQuery({ barrier: 'ALL' })
    });
  }
  if (query.onlyMultiSource) {
    activeChips.push({
      id: 'multi',
      label: messages.rail.onlyMultiSource,
      clear: () => onPatchQuery({ onlyMultiSource: false })
    });
  }
  if (query.onlyUnverified) {
    activeChips.push({
      id: 'unverified',
      label: messages.rail.onlyUnverified,
      clear: () => onPatchQuery({ onlyUnverified: false })
    });
  }

  return (
    <div className="space-y-3">
      {/* Main Horizontal Command Bar */}
      <div className="nw-card flex flex-wrap items-center justify-between gap-2.5 rounded-2xl p-2.5 sm:p-3">
        {/* Left filter controls */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Region segmented control */}
          <div
            role="group"
            aria-label={messages.rail.regionLabel}
            className="inline-flex items-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] p-0.5"
          >
            {regions.map((item) => {
              const active = (query.region ?? 'ALL') === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onPatchQuery({ region: item.id })}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-1 rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-all ${
                    active
                      ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                      : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="nw-tabular hidden text-[11px] text-[var(--nw-ink-subtle)] sm:inline">
                      {item.count.toLocaleString()}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sector selector */}
          <select
            aria-label={messages.rail.sectorsHeading}
            value={query.sector ?? 'ALL'}
            onChange={(e) => onPatchQuery({ sector: e.target.value as SectorId | 'ALL' })}
            className="nw-select h-9 max-w-[230px] rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] pl-3 text-xs font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] focus:border-[var(--nw-accent)] focus:outline-none"
          >
            <option value="ALL">{messages.rail.allSectors}</option>
            {SECTORS.map((sec) => {
              const count = summary?.sectorCounts[sec.id];
              return (
                <option key={sec.id} value={sec.id}>
                  {sec.code} {zh ? sec.label.zh : sec.label.en}
                  {count !== undefined ? ` (${count})` : ''}
                </option>
              );
            })}
          </select>

          {/* Barrier selector */}
          <select
            aria-label={messages.rail.barriersHeading}
            value={query.barrier ?? 'ALL'}
            onChange={(e) => onPatchQuery({ barrier: e.target.value as BarrierTagId | 'ALL' })}
            className="nw-select h-9 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] pl-3 text-xs font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] focus:border-[var(--nw-accent)] focus:outline-none"
          >
            <option value="ALL">{zh ? '全部壁垒特征' : 'All barriers'}</option>
            {BARRIER_TAGS.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {zh ? tag.label.zh : tag.label.en}
              </option>
            ))}
          </select>

          {/* Provenance quick toggle pills */}
          <button
            type="button"
            onClick={() => onPatchQuery({ onlyMultiSource: !query.onlyMultiSource })}
            aria-pressed={Boolean(query.onlyMultiSource)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
              query.onlyMultiSource
                ? 'border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
                : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{zh ? '多源核验' : 'Cross-checked'}</span>
            {summary && (
              <span className="nw-tabular text-[11px] opacity-75">
                {summary.multiSourceCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => onPatchQuery({ onlyUnverified: !query.onlyUnverified })}
            aria-pressed={Boolean(query.onlyUnverified)}
            className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-medium transition-colors ${
              query.onlyUnverified
                ? 'border-dashed border-[var(--nw-t0-border)] bg-[var(--nw-t0-bg)] text-[var(--nw-t0-ink)]'
                : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span>{zh ? '待提交空白' : 'Unverified'}</span>
            {summary && (
              <span className="nw-tabular text-[11px] opacity-75">
                {summary.unverifiedCount}
              </span>
            )}
          </button>
        </div>

        {/* Right display + sort controls */}
        <div className="flex flex-wrap items-center gap-2">
          {displayMode === 'ledger' && (
            <select
              aria-label={messages.workbench.sortLabel}
              value={query.sortBy ?? 'score_desc'}
              onChange={(e) =>
                onPatchQuery({
                  sortBy: e.target.value as NonNullable<OccupationQueryParams['sortBy']>
                })
              }
              className="nw-select h-9 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] pl-3 text-xs font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] focus:border-[var(--nw-accent)] focus:outline-none"
            >
              <option value="score_desc">{messages.workbench.sortScoreDesc}</option>
              <option value="score_asc">{messages.workbench.sortScoreAsc}</option>
              <option value="citations_desc">{messages.workbench.sortCitationsDesc}</option>
              <option value="employment_desc">{messages.workbench.sortEmploymentDesc}</option>
              <option value="title_asc">{messages.workbench.sortTitleAsc}</option>
            </select>
          )}

          {/* Ledger vs Sector Bento view switcher */}
          <div
            role="group"
            aria-label={zh ? '视图模式' : 'Display mode'}
            className="inline-flex items-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeDisplayMode('ledger')}
              aria-pressed={displayMode === 'ledger'}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-all ${
                displayMode === 'ledger'
                  ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                  : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
              }`}
            >
              <List className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{messages.workbench.ledgerView}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayMode('matrix')}
              aria-pressed={displayMode === 'matrix'}
              className={`inline-flex items-center gap-1.5 rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-all ${
                displayMode === 'matrix'
                  ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                  : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{messages.workbench.matrixView}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status + Active Filter Chips + Synced API/RSS Quick Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="nw-tabular text-[var(--nw-ink-muted)]">
            {messages.workbench.showingPrefix}{' '}
            <strong className="font-semibold text-[var(--nw-ink)]">
              {totalMatched.toLocaleString()}
            </strong>{' '}
            {messages.workbench.ofWord}{' '}
            {(summary?.totalOccupations ?? totalMatched).toLocaleString()}{' '}
            {messages.workbench.occupationsUnit}
          </span>

          {activeChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              onClick={chip.clear}
              className="inline-flex items-center gap-1 rounded-full border border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] px-2.5 py-0.5 font-medium text-[var(--nw-accent)] transition-opacity hover:opacity-85"
            >
              <span>{chip.label}</span>
              <X className="h-3 w-3" strokeWidth={2} />
            </button>
          ))}

          {activeChips.length > 0 && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-medium text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]"
            >
              <RotateCcw className="h-3 w-3" strokeWidth={1.8} />
              <span>{messages.rail.resetAll}</span>
            </button>
          )}
        </div>

        {/* URL-synchronized developer & reverse-subscription quick buttons */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleCopy('api', apiCopyUrl)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 font-medium text-[var(--nw-ink-secondary)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            title={apiCopyUrl}
          >
            {copiedKey === 'api' ? (
              <Check className="h-3.5 w-3.5 text-[var(--nw-t2-ink)]" strokeWidth={2} />
            ) : (
              <Code2 className="h-3.5 w-3.5 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />
            )}
            <span>
              {copiedKey === 'api'
                ? messages.workbench.copied
                : zh
                  ? '复制 API'
                  : 'Copy API'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy('rss', rssUrl)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 font-medium text-[var(--nw-ink-secondary)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            title={rssUrl}
          >
            {copiedKey === 'rss' ? (
              <Check className="h-3.5 w-3.5 text-[var(--nw-t2-ink)]" strokeWidth={2} />
            ) : (
              <Rss className="h-3.5 w-3.5 text-[var(--nw-t4-ink)]" strokeWidth={1.75} />
            )}
            <span>
              {copiedKey === 'rss'
                ? messages.workbench.copied
                : 'RSS'}
            </span>
          </button>

          <button
            type="button"
            onClick={onJumpSubscribe}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 font-medium text-[var(--nw-accent)] transition-colors hover:border-[var(--nw-accent-border)] hover:bg-[var(--nw-accent-soft)]"
          >
            <BellRing className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{messages.workbench.subscribeSlice}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
