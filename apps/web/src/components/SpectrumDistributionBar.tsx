/**
 * SpectrumDistributionBar (SRP: distribution summary in plain words, proportional
 * tier bar with legend, ledger/matrix toggle, sort control, rail toggle).
 * Depends on: @nextwave/shared taxonomy, lucide-react, i18n/messages.ts.
 * Excludes: table row rendering and HTTP calls.
 */

import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import {
  EXPOSURE_TIERS,
  type DatasetSummary,
  type ExposureTierId,
  type Locale,
  type OccupationQueryParams
} from '@nextwave/shared';
import type { ExplorerDisplayMode } from '../hooks/useWorkbenchUrlState.js';
import type { UiMessages } from '../i18n/messages.js';

interface SpectrumDistributionBarProps {
  summary: DatasetSummary | null;
  totalMatched: number;
  activeTier: ExposureTierId | 'ALL' | undefined;
  onToggleTier: (tier: ExposureTierId | 'ALL') => void;
  displayMode: ExplorerDisplayMode;
  onChangeDisplayMode: (mode: ExplorerDisplayMode) => void;
  sortBy: OccupationQueryParams['sortBy'];
  onChangeSort: (sortBy: NonNullable<OccupationQueryParams['sortBy']>) => void;
  railCollapsed: boolean;
  onToggleRailCollapsed: () => void;
  locale: Locale;
  messages: UiMessages;
}

export function SpectrumDistributionBar({
  summary,
  totalMatched,
  activeTier,
  onToggleTier,
  displayMode,
  onChangeDisplayMode,
  sortBy,
  onChangeSort,
  railCollapsed,
  onToggleRailCollapsed,
  locale,
  messages
}: SpectrumDistributionBarProps) {
  const totalAll = summary?.totalOccupations ?? 1;
  const zh = locale === 'zh-CN';

  return (
    <section aria-label={messages.rail.tiersHeading} className="px-4 pt-8 pb-6 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onToggleRailCollapsed}
            title={
              railCollapsed
                ? zh
                  ? '展开左侧筛选栏'
                  : 'Show filters'
                : zh
                  ? '收起左侧筛选栏'
                  : 'Hide filters'
            }
            aria-label={railCollapsed ? 'Show filters' : 'Hide filters'}
            className="mt-1 hidden h-8 w-8 items-center justify-center rounded-full border border-[#d0c3a6] text-[#4d463b] transition-colors hover:border-[#26211a] hover:text-[#26211a] lg:inline-flex"
          >
            {railCollapsed ? (
              <PanelLeftOpen className="h-4 w-4" strokeWidth={1.75} />
            ) : (
              <PanelLeftClose className="h-4 w-4" strokeWidth={1.75} />
            )}
          </button>
          <div>
            <h2 className="nw-serif text-xl text-[#26211a]">
              {zh ? '全部职业的替代程度分布' : 'How exposure is spread across all occupations'}
            </h2>
            <p className="mt-1 text-sm text-[#655c4e]">
              {messages.workbench.showingPrefix}{' '}
              <strong className="nw-tabular font-semibold text-[#26211a]">
                {totalMatched.toLocaleString()}
              </strong>{' '}
              {messages.workbench.ofWord}{' '}
              <span className="nw-tabular">{totalAll.toLocaleString()}</span>{' '}
              {messages.workbench.occupationsUnit}
              {zh ? '。点任意一段颜色，只看这一档。' : '. Click a segment to see only that tier.'}
            </p>
          </div>
        </div>

        {/* View switch + sort, quiet text controls */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
          <div role="group" aria-label="View mode" className="inline-flex items-center gap-4 text-sm">
            {(
              [
                { id: 'ledger', label: messages.workbench.ledgerView },
                { id: 'matrix', label: messages.workbench.matrixView }
              ] as const
            ).map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => onChangeDisplayMode(v.id)}
                aria-pressed={displayMode === v.id}
                className={
                  displayMode === v.id
                    ? 'font-semibold text-[#26211a] underline decoration-[#1c5c40] decoration-2 underline-offset-4'
                    : 'text-[#655c4e] hover:text-[#26211a] hover:underline hover:underline-offset-4'
                }
              >
                {v.label}
              </button>
            ))}
          </div>

          {displayMode === 'ledger' && (
            <label className="inline-flex items-center gap-2 text-sm text-[#655c4e]">
              <span className="hidden sm:inline">{messages.workbench.sortLabel}</span>
              <select
                value={sortBy ?? 'score_desc'}
                onChange={(e) =>
                  onChangeSort(e.target.value as NonNullable<OccupationQueryParams['sortBy']>)
                }
                className="h-9 rounded-md border border-[#d0c3a6] bg-[#fffdf7] px-2 text-sm text-[#26211a] focus:border-[#1c5c40] focus:outline-none"
              >
                <option value="score_desc">{messages.workbench.sortScoreDesc}</option>
                <option value="score_asc">{messages.workbench.sortScoreAsc}</option>
                <option value="citations_desc">{messages.workbench.sortCitationsDesc}</option>
                <option value="employment_desc">{messages.workbench.sortEmploymentDesc}</option>
                <option value="title_asc">{messages.workbench.sortTitleAsc}</option>
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Proportional tier bar — pattern + code + label, never color alone */}
      {summary && (
        <div className="mt-5">
          <div
            className="flex h-6 w-full overflow-hidden rounded-sm"
            role="group"
            aria-label={messages.rail.tiersHeading}
          >
            {EXPOSURE_TIERS.map((tier) => {
              const count = summary.tierCounts[tier.id] ?? 0;
              const pct = Math.max(count > 0 ? 1.4 : 0, (count / totalAll) * 100);
              const isSelected = activeTier === tier.id;
              const isDimmed = activeTier && activeTier !== 'ALL' && !isSelected;
              return (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() => onToggleTier(isSelected ? 'ALL' : tier.id)}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: tier.inkHex,
                    opacity: isDimmed ? 0.25 : 1
                  }}
                  className={`h-full border-r-2 border-[#faf7f0] transition-opacity last:border-r-0 hover:opacity-100 nw-pattern-${tier.pattern}`}
                  title={`${tier.code} ${zh ? tier.label.zh : tier.label.en}: ${count} (${((count / totalAll) * 100).toFixed(1)}%)`}
                  aria-label={`${tier.code} ${zh ? tier.label.zh : tier.label.en}: ${count}`}
                  aria-pressed={isSelected}
                />
              );
            })}
          </div>

          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-[13px] text-[#4d463b]">
            {EXPOSURE_TIERS.map((tier) => {
              const count = summary.tierCounts[tier.id] ?? 0;
              const isSelected = activeTier === tier.id;
              return (
                <li key={tier.id}>
                  <button
                    type="button"
                    onClick={() => onToggleTier(isSelected ? 'ALL' : tier.id)}
                    aria-pressed={isSelected}
                    className={`inline-flex items-baseline gap-1.5 rounded px-1 py-0.5 hover:underline hover:underline-offset-4 ${
                      isSelected ? 'font-semibold text-[#26211a] underline decoration-2 underline-offset-4' : ''
                    }`}
                    style={isSelected ? { textDecorationColor: tier.inkHex } : undefined}
                  >
                    <span
                      aria-hidden="true"
                      className={`relative top-[1px] inline-block h-2.5 w-2.5 rounded-[2px] nw-pattern-${tier.pattern}`}
                      style={{ backgroundColor: tier.inkHex }}
                    />
                    <span className="nw-mono font-semibold" style={{ color: tier.inkHex }}>
                      {tier.code}
                    </span>
                    <span>{zh ? tier.label.zh : tier.label.en}</span>
                    <span className="nw-tabular text-[#655c4e]">
                      {count.toLocaleString()} · {((count / totalAll) * 100).toFixed(1)}%
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
