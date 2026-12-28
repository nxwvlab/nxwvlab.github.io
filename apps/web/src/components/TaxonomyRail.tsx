/**
 * TaxonomyRail (SRP: filter column — region, exposure tiers, provenance,
 * sectors, task barriers). Quiet list styling: rules and whitespace,
 * active item marked with an ink bar, not filled boxes.
 * Depends on: @nextwave/shared taxonomy, lucide-react, i18n/messages.ts.
 * Excludes: network requests and table sorting.
 */

import { RotateCcw, X } from 'lucide-react';
import {
  BARRIER_TAGS,
  EXPOSURE_TIERS,
  SECTORS,
  type DatasetSummary,
  type Locale,
  type OccupationQueryParams,
  type RegionScope
} from '@nextwave/shared';
import type { UiMessages } from '../i18n/messages.js';

interface TaxonomyRailProps {
  query: OccupationQueryParams;
  summary: DatasetSummary | null;
  onPatchQuery: (patch: Partial<OccupationQueryParams>) => void;
  onReset: () => void;
  locale: Locale;
  messages: UiMessages;
  desktopCollapsed: boolean;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function TaxonomyRail({
  query,
  summary,
  onPatchQuery,
  onReset,
  locale,
  messages,
  desktopCollapsed,
  mobileOpen,
  onCloseMobile
}: TaxonomyRailProps) {
  const zh = locale === 'zh-CN';
  const hasFilters = Boolean(
    query.q ||
      (query.region && query.region !== 'ALL') ||
      (query.sector && query.sector !== 'ALL') ||
      (query.tier && query.tier !== 'ALL') ||
      (query.barrier && query.barrier !== 'ALL') ||
      query.onlyMultiSource ||
      query.onlyUnverified
  );

  const regions: Array<{ id: RegionScope | 'ALL'; label: string; count?: number }> = [
    { id: 'ALL', label: messages.rail.allRegions, count: summary?.totalOccupations },
    { id: 'CN', label: messages.rail.regionCn, count: summary?.regionCounts.CN },
    { id: 'US', label: messages.rail.regionUs, count: summary?.regionCounts.US },
    { id: 'GLOBAL', label: messages.rail.regionGlobal, count: summary?.regionCounts.GLOBAL }
  ];

  const heading = 'text-sm font-semibold text-[#26211a]';
  const clearLink = 'text-[13px] text-[#1c5c40] hover:underline hover:underline-offset-4';
  const rowBase =
    'flex w-full items-baseline justify-between gap-2 border-l-2 py-1.5 pr-1 pl-3 text-left text-sm transition-colors';
  const rowActive = 'border-[#1c5c40] font-semibold text-[#26211a]';
  const rowIdle = 'border-transparent text-[#4d463b] hover:border-[#d0c3a6] hover:text-[#26211a]';
  const countCls = 'nw-tabular shrink-0 text-[13px] text-[#756a59]';

  const railContent = (
    <div className="flex h-full flex-col gap-7 overflow-y-auto px-5 py-6">
      <p className="text-sm leading-relaxed text-[#655c4e]">
        {zh
          ? '按范围、替代程度和行业缩小台账；所有筛选都会同步到网址，方便分享。'
          : 'Narrow the ledger by scope, exposure, and sector. Filters sync to the URL, so a view can be shared.'}
      </p>

      {/* Region */}
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className={heading}>{messages.rail.regionLabel}</h2>
          {hasFilters && (
            <button type="button" onClick={onReset} className={`inline-flex items-center gap-1 ${clearLink}`}>
              <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} />
              {messages.rail.resetAll}
            </button>
          )}
        </div>
        <div>
          {regions.map((item) => {
            const active = (query.region ?? 'ALL') === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPatchQuery({ region: item.id })}
                aria-pressed={active}
                className={`${rowBase} ${active ? rowActive : rowIdle}`}
              >
                <span className="truncate">{item.label}</span>
                {item.count !== undefined && (
                  <span className={countCls}>{item.count.toLocaleString()}</span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Exposure tiers */}
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className={heading}>{messages.rail.tiersHeading}</h2>
          {query.tier && query.tier !== 'ALL' && (
            <button type="button" onClick={() => onPatchQuery({ tier: 'ALL' })} className={clearLink}>
              {messages.rail.allTiers}
            </button>
          )}
        </div>
        <div>
          {EXPOSURE_TIERS.map((tier) => {
            const active = query.tier === tier.id;
            const count = summary?.tierCounts[tier.id] ?? 0;
            return (
              <button
                key={tier.id}
                type="button"
                onClick={() => onPatchQuery({ tier: active ? 'ALL' : tier.id })}
                aria-pressed={active}
                className={`${rowBase} ${active ? rowActive : rowIdle}`}
                style={active ? { borderLeftColor: tier.inkHex } : undefined}
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span
                    aria-hidden="true"
                    className={`relative top-[1px] h-3 w-3 shrink-0 self-center rounded-[2px] nw-pattern-${tier.pattern}`}
                    style={{ backgroundColor: tier.inkHex }}
                  />
                  <span className="nw-mono text-[13px] font-semibold" style={{ color: tier.inkHex }}>
                    {tier.code}
                  </span>
                  <span className="truncate">{zh ? tier.label.zh : tier.label.en}</span>
                </span>
                <span className={countCls}>{count.toLocaleString()}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Provenance */}
      <section className="border-y border-[#e2dac7] py-4">
        <h2 className={`${heading} mb-2`}>{messages.rail.provenanceHeading}</h2>
        <label className="flex cursor-pointer items-baseline justify-between gap-2 py-1.5 text-sm text-[#4d463b]">
          <span className="flex items-baseline gap-2.5">
            <input
              type="checkbox"
              checked={Boolean(query.onlyMultiSource)}
              onChange={(e) => onPatchQuery({ onlyMultiSource: e.target.checked })}
              className="relative top-[2px] h-4 w-4 shrink-0 accent-[#1c5c40]"
            />
            <span>{messages.rail.onlyMultiSource}</span>
          </span>
          <span className={countCls}>{(summary?.multiSourceCount ?? 0).toLocaleString()}</span>
        </label>
        <label className="flex cursor-pointer items-baseline justify-between gap-2 py-1.5 text-sm text-[#4d463b]">
          <span className="flex items-baseline gap-2.5">
            <input
              type="checkbox"
              checked={Boolean(query.onlyUnverified)}
              onChange={(e) => onPatchQuery({ onlyUnverified: e.target.checked })}
              className="relative top-[2px] h-4 w-4 shrink-0 accent-[#1c5c40]"
            />
            <span>{messages.rail.onlyUnverified}</span>
          </span>
          <span className={countCls}>{(summary?.unverifiedCount ?? 0).toLocaleString()}</span>
        </label>
      </section>

      {/* Sectors */}
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className={heading}>{messages.rail.sectorsHeading}</h2>
          {query.sector && query.sector !== 'ALL' && (
            <button type="button" onClick={() => onPatchQuery({ sector: 'ALL' })} className={clearLink}>
              {messages.rail.allSectors}
            </button>
          )}
        </div>
        <div>
          {SECTORS.map((sec) => {
            const active = query.sector === sec.id;
            const count = summary?.sectorCounts[sec.id] ?? 0;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onPatchQuery({ sector: active ? 'ALL' : sec.id })}
                aria-pressed={active}
                className={`${rowBase} ${active ? rowActive : rowIdle}`}
              >
                <span className="flex min-w-0 items-baseline gap-2">
                  <span className="nw-mono text-[12px] text-[#756a59]">{sec.code}</span>
                  <span className="truncate">{zh ? sec.label.zh : sec.label.en}</span>
                </span>
                <span className={countCls}>{count.toLocaleString()}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Barriers — plain toggle words, not chips */}
      <section>
        <h2 className={`${heading} mb-2`}>{messages.rail.barriersHeading}</h2>
        <p className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
          {BARRIER_TAGS.map((tag) => {
            const active = query.barrier === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                onClick={() => onPatchQuery({ barrier: active ? 'ALL' : tag.id })}
                aria-pressed={active}
                className={
                  active
                    ? 'font-semibold text-[#26211a] underline decoration-[#1c5c40] decoration-2 underline-offset-4'
                    : 'text-[#4d463b] hover:text-[#26211a] hover:underline hover:underline-offset-4'
                }
              >
                {zh ? tag.label.zh : tag.label.en}
              </button>
            );
          })}
        </p>
      </section>
    </div>
  );

  return (
    <>
      {!desktopCollapsed && (
        <aside
          aria-label={zh ? '筛选' : 'Filters'}
          className="hidden w-[280px] shrink-0 border-r border-[#e2dac7] lg:block"
        >
          <div className="sticky top-[76px] max-h-[calc(100vh-76px)] overflow-y-auto">{railContent}</div>
        </aside>
      )}

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 bg-[#26211a]/40" onClick={onCloseMobile} />
          <div className="nw-drawer-panel relative z-10 flex w-[320px] max-w-[88vw] flex-col bg-[#faf7f0] shadow-xl">
            <div className="flex items-center justify-between border-b border-[#e2dac7] px-5 py-3.5">
              <span className="nw-serif text-lg">{messages.nav.filtersToggle}</span>
              <button
                type="button"
                onClick={onCloseMobile}
                className="rounded-full p-1.5 text-[#4d463b] hover:bg-[#f3eee1] hover:text-[#26211a]"
                aria-label="Close filters"
              >
                <X className="h-5 w-5" strokeWidth={1.75} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{railContent}</div>
          </div>
        </div>
      )}
    </>
  );
}
