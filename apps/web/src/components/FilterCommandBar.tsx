/**
 * FilterCommandBar (SRP: full-width modern horizontal filter bar with locked control widths
 * to prevent row-wrap reflow when switching among all 8 languages).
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
  BARRIER_TAGS,
  DEFAULT_API_URL,
  getBarrierLabel,
  getSectorCopy,
  getTierCopy,
  SECTORS,
  TIER_MAP,
  type BarrierTagId,
  type DatasetSummary,
  type Locale,
  type OccupationQueryParams,
  type RegionScope,
  type SectorId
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

  const regions: Array<{ id: RegionScope | 'ALL'; label: string; count?: number }> = [
    { id: 'ALL', label: messages.rail.allRegions, count: summary?.totalOccupations },
    { id: 'CN', label: messages.rail.regionShortCn, count: summary?.regionCounts.CN },
    { id: 'US', label: messages.rail.regionShortUs, count: summary?.regionCounts.US },
    { id: 'GLOBAL', label: messages.rail.regionShortGlobal, count: summary?.regionCounts.GLOBAL }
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
      label: `${messages.rail.chipSearch}: “${query.q.trim()}”`,
      clear: () => onPatchQuery({ q: '' })
    });
  }
  if (query.region && query.region !== 'ALL') {
    const regionMap: Record<RegionScope, string> = {
      CN: messages.rail.regionCn,
      US: messages.rail.regionUs,
      GLOBAL: messages.rail.regionGlobal
    };
    activeChips.push({
      id: 'region',
      label: `${messages.rail.chipScope}: ${regionMap[query.region]}`,
      clear: () => onPatchQuery({ region: 'ALL' })
    });
  }
  if (query.tier && query.tier !== 'ALL') {
    const t = TIER_MAP[query.tier];
    activeChips.push({
      id: 'tier',
      label: `${t.code} ${getTierCopy(query.tier, locale).label}`,
      clear: () => onPatchQuery({ tier: 'ALL' })
    });
  }
  if (query.sector && query.sector !== 'ALL') {
    const sec = SECTORS.find((s) => s.id === query.sector);
    activeChips.push({
      id: 'sector',
      label: `${sec?.code ?? ''} ${getSectorCopy(query.sector, locale).shortLabel}`,
      clear: () => onPatchQuery({ sector: 'ALL' })
    });
  }
  if (query.barrier && query.barrier !== 'ALL') {
    activeChips.push({
      id: 'barrier',
      label: getBarrierLabel(query.barrier, locale),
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
      {/* Main Horizontal Command Bar — locked select widths prevent single/multi-row flips on language change */}
      <div className="nw-card flex flex-wrap items-center justify-between gap-2 rounded-2xl p-2.5 sm:p-3">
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
                  className={`inline-flex items-center gap-1 whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                      : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span className="nw-tabular hidden text-[11px] text-[var(--nw-ink-subtle)] xl:inline">
                      {item.count.toLocaleString(locale)}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Sector selector (fixed desktop width) */}
          <select
            aria-label={messages.rail.sectorsHeading}
            value={query.sector ?? 'ALL'}
            onChange={(e) => onPatchQuery({ sector: e.target.value as SectorId | 'ALL' })}
            className="nw-select h-9 w-[176px] rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] pl-3 text-xs font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] focus:border-[var(--nw-accent)] focus:outline-none sm:w-[190px]"
          >
            <option value="ALL">{messages.rail.allSectors}</option>
            {SECTORS.map((sec) => {
              const count = summary?.sectorCounts[sec.id];
              return (
                <option key={sec.id} value={sec.id}>
                  {sec.code} {getSectorCopy(sec.id, locale).label}
                  {count !== undefined ? ` (${count})` : ''}
                </option>
              );
            })}
          </select>

          {/* Barrier selector (fixed desktop width) */}
          <select
            aria-label={messages.rail.barriersHeading}
            value={query.barrier ?? 'ALL'}
            onChange={(e) => onPatchQuery({ barrier: e.target.value as BarrierTagId | 'ALL' })}
            className="nw-select h-9 w-[144px] rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] pl-3 text-xs font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] focus:border-[var(--nw-accent)] focus:outline-none sm:w-[156px]"
          >
            <option value="ALL">{messages.rail.allBarriers}</option>
            {BARRIER_TAGS.map((tag) => (
              <option key={tag.id} value={tag.id}>
                {getBarrierLabel(tag.id, locale)}
              </option>
            ))}
          </select>

          {/* Provenance quick toggle pills */}
          <button
            type="button"
            onClick={() => onPatchQuery({ onlyMultiSource: !query.onlyMultiSource })}
            aria-pressed={Boolean(query.onlyMultiSource)}
            className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-medium transition-colors ${
              query.onlyMultiSource
                ? 'border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
                : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span>{messages.rail.onlyMultiSourceShort}</span>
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
            className={`inline-flex h-9 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 text-xs font-medium transition-colors ${
              query.onlyUnverified
                ? 'border-dashed border-[var(--nw-t0-border)] bg-[var(--nw-t0-bg)] text-[var(--nw-t0-ink)]'
                : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span>{messages.rail.onlyUnverifiedShort}</span>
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
              className="nw-select h-9 w-[176px] rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] pl-3 text-xs font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] focus:border-[var(--nw-accent)] focus:outline-none"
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
            aria-label={messages.rail.displayModeAria}
            className="inline-flex items-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeDisplayMode('ledger')}
              aria-pressed={displayMode === 'ledger'}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                displayMode === 'ledger'
                  ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                  : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
              }`}
            >
              <List className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
              <span>{messages.workbench.ledgerView}</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeDisplayMode('matrix')}
              aria-pressed={displayMode === 'matrix'}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-[10px] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                displayMode === 'matrix'
                  ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                  : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
              }`}
            >
              <Grid2x2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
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
              {totalMatched.toLocaleString(locale)}
            </strong>{' '}
            {messages.workbench.ofWord}{' '}
            {(summary?.totalOccupations ?? totalMatched).toLocaleString(locale)}{' '}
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
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 font-medium text-[var(--nw-ink-secondary)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            title={apiCopyUrl}
          >
            {copiedKey === 'api' ? (
              <Check className="h-3.5 w-3.5 text-[var(--nw-t2-ink)]" strokeWidth={2} />
            ) : (
              <Code2 className="h-3.5 w-3.5 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />
            )}
            <span>
              {copiedKey === 'api' ? messages.workbench.copied : messages.rail.copyApi}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleCopy('rss', rssUrl)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 font-medium text-[var(--nw-ink-secondary)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            title={rssUrl}
          >
            {copiedKey === 'rss' ? (
              <Check className="h-3.5 w-3.5 text-[var(--nw-t2-ink)]" strokeWidth={2} />
            ) : (
              <Rss className="h-3.5 w-3.5 text-[var(--nw-t4-ink)]" strokeWidth={1.75} />
            )}
            <span>{copiedKey === 'rss' ? messages.workbench.copied : 'RSS'}</span>
          </button>

          <button
            type="button"
            onClick={onJumpSubscribe}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 font-medium text-[var(--nw-accent)] transition-colors hover:border-[var(--nw-accent-border)] hover:bg-[var(--nw-accent-soft)]"
          >
            <BellRing className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{messages.workbench.subscribeSlice}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
