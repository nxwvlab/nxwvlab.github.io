/**
 * OccupationLedgerTable (SRP: sortable, keyboard-accessible tabular ledger with active-column focus, consensus whiskers, and compare selection).
 * Depends on: @nextwave/shared taxonomy, TierBadge, lucide-react, i18n/messages.ts.
 * Excludes: network requests and URL persistence.
 */

import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Scale
} from 'lucide-react';
import {
  BARRIER_MAP,
  SECTOR_MAP,
  type Locale,
  type OccupationQueryParams,
  type OccupationRecord
} from '@nextwave/shared';
import type { UiMessages } from '../i18n/messages.js';
import { ConsensusWhisker, TierBadge } from './TierBadge.js';

interface OccupationLedgerTableProps {
  items: OccupationRecord[];
  loading: boolean;
  page: number;
  totalPages: number;
  sortBy: NonNullable<OccupationQueryParams['sortBy']>;
  selectedSlug: string | null;
  compareSlugs: string[];
  onSelectOccupation: (slug: string) => void;
  onToggleCompare: (occ: OccupationRecord) => void;
  onChangeSort: (sortBy: NonNullable<OccupationQueryParams['sortBy']>) => void;
  onChangePage: (page: number) => void;
  onResetFilters: () => void;
  onJumpSubmitForRole: (occ?: OccupationRecord) => void;
  locale: Locale;
  messages: UiMessages;
}

function formatWorkforce(occ: OccupationRecord, locale: Locale): { primary: string; sub: string | null } {
  if (occ.metrics.employmentCount !== null) {
    const val = occ.metrics.employmentCount;
    return {
      primary:
        locale === 'zh-CN' && val >= 10000
          ? `${(val / 10000).toFixed(1)}万`
          : val.toLocaleString(),
      sub: 'BLS 2024'
    };
  }
  if (occ.metrics.employmentGroupEstimate !== null) {
    const val = occ.metrics.employmentGroupEstimate;
    return {
      primary:
        locale === 'zh-CN'
          ? `~${(val / 10000).toFixed(1)}万`
          : `~${(val / 1_000_000).toFixed(2)}M`,
      sub: locale === 'zh-CN' ? '七普中类' : 'CN Group'
    };
  }
  return { primary: '—', sub: null };
}

export function OccupationLedgerTable({
  items,
  loading,
  page,
  totalPages,
  sortBy,
  selectedSlug,
  compareSlugs,
  onSelectOccupation,
  onToggleCompare,
  onChangeSort,
  onChangePage,
  onResetFilters,
  onJumpSubmitForRole,
  locale,
  messages
}: OccupationLedgerTableProps) {
  const scoreColActive = sortBy === 'score_desc' || sortBy === 'score_asc';
  const titleColActive = sortBy === 'title_asc';
  const citeColActive = sortBy === 'citations_desc';
  const empColActive = sortBy === 'employment_desc';

  if (loading) {
    return (
      <div className="divide-y divide-[#e8e0cd]">
        {Array.from({ length: 12 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-4 py-3 animate-pulse">
            <div className="h-4 w-16 rounded bg-[#ece3cf]" />
            <div className="h-4 flex-1 rounded bg-[#f3eee1]" />
            <div className="h-5 w-28 rounded bg-[#ece3cf]" />
            <div className="hidden h-4 w-28 rounded bg-[#f3eee1] md:block" />
            <div className="hidden h-4 w-16 rounded bg-[#ece3cf] sm:block" />
          </div>
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
        <p className="nw-serif text-xl text-[#26211a]">{messages.workbench.emptyTitle}</p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[#655c4e]">{messages.workbench.emptyBody}</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-full bg-[#26211a] px-5 py-2 text-sm font-medium text-[#faf7f0] hover:bg-[#3b352b]"
          >
            {messages.workbench.emptyReset}
          </button>
          <button
            type="button"
            onClick={() => onJumpSubmitForRole()}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#bfb193] px-5 py-2 text-sm font-medium text-[#26211a] hover:border-[#26211a]"
          >
            <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{messages.nav.submit}</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* Mobile ergonomic stacked ledger strips (< 640px) — zero horizontal overflow */}
      <div className="divide-y divide-[#eae2d0] sm:hidden">
        {items.map((occ) => {
          const isSelected = selectedSlug === occ.slug;
          const isCompared = compareSlugs.includes(occ.slug);
          const sector = SECTOR_MAP[occ.sectorId];
          const isUnverified = occ.verificationStatus === 'unverified';

          return (
            <div
              key={occ.slug}
              onClick={() => onSelectOccupation(occ.slug)}
              className={`cursor-pointer px-4 py-4 transition-colors ${
                isSelected ? 'bg-[#e6efe7]' : 'active:bg-[#f6f1e6]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5 min-w-0">
                  <input
                    type="checkbox"
                    checked={isCompared}
                    disabled={!isCompared && compareSlugs.length >= 4}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => onToggleCompare(occ)}
                    aria-label={`Compare ${occ.titleZh}`}
                    className="h-4 w-4 accent-[#1c5c40]"
                  />
                  <span className="nw-mono text-[12px] font-semibold text-[#655c4e]">
                    {occ.region}
                  </span>
                  <span className="nw-mono truncate text-[13px] text-[#655c4e]">{occ.code}</span>
                </div>
                <TierBadge
                  tierId={occ.tier}
                  score={occ.metrics.consensusScore}
                  locale={locale}
                />
              </div>

              <div className="mt-2 text-base font-semibold text-[#26211a]">
                {locale === 'zh-CN' ? occ.titleZh : occ.titleEn}
              </div>

              <div className="mt-1 flex items-center justify-between gap-2 text-[13px] text-[#756a59]">
                <span className="truncate">
                  <span className="nw-mono font-medium text-[#655c4e]">{sector.code}</span>{' '}
                  {locale === 'zh-CN' ? occ.subCategoryZh : occ.subCategoryEn}
                </span>
                <div className="flex shrink-0 items-center gap-2">
                  <span className="nw-mono text-[#4d463b]">
                    {occ.citations.length} {messages.workbench.colSources}
                  </span>
                  {isUnverified && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onJumpSubmitForRole(occ);
                      }}
                      className="text-[13px] font-semibold text-[#1c5c40] underline-offset-4"
                    >
                      {messages.workbench.submitGapCta}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop & tablet dense tabular ledger (>= 640px) */}
      <div className="hidden overflow-x-auto sm:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-[#26211a] text-[13px] font-semibold text-[#655c4e]">
              <th className="w-10 px-2.5 py-3.5 text-center" title={messages.workbench.compareLimitHint}>
                <Scale className="mx-auto h-3.5 w-3.5 text-[#655c4e]" strokeWidth={1.75} />
              </th>
              <th className="w-[104px] px-2.5 py-3.5 whitespace-nowrap">{messages.workbench.colCode}</th>
              <th
                className={`min-w-[168px] px-2.5 py-3.5 ${titleColActive ? 'bg-[#f5eedd] text-[#26211a] shadow-[inset_0_2px_0_0_#1c5c40]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onChangeSort('title_asc')}
                  className="inline-flex items-center gap-1 hover:text-[#26211a]"
                >
                  <span>{messages.workbench.colOccupation}</span>
                  {titleColActive && <ArrowUp className="h-3 w-3" strokeWidth={2} />}
                </button>
              </th>
              <th
                className={`w-[168px] px-2.5 py-3.5 whitespace-nowrap ${scoreColActive ? 'bg-[#f5eedd] text-[#26211a] shadow-[inset_0_2px_0_0_#1c5c40]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onChangeSort(sortBy === 'score_desc' ? 'score_asc' : 'score_desc')}
                  className="inline-flex items-center gap-1 hover:text-[#26211a]"
                >
                  <span>{messages.workbench.colTierScore}</span>
                  {sortBy === 'score_desc' && <ArrowDown className="h-3 w-3" strokeWidth={2} />}
                  {sortBy === 'score_asc' && <ArrowUp className="h-3 w-3" strokeWidth={2} />}
                </button>
              </th>
              <th className="hidden w-[148px] px-2.5 py-3.5 whitespace-nowrap md:table-cell">
                {messages.workbench.colConsensus}
              </th>
              <th className="hidden min-w-[104px] px-2.5 py-3.5 whitespace-nowrap xl:table-cell">{messages.workbench.colBarriers}</th>
              <th
                className={`hidden w-16 px-2.5 py-3.5 text-right whitespace-nowrap sm:table-cell ${citeColActive ? 'bg-[#f5eedd] text-[#26211a] shadow-[inset_0_2px_0_0_#1c5c40]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onChangeSort('citations_desc')}
                  className="inline-flex items-center gap-1 hover:text-[#26211a]"
                >
                  <span>{messages.workbench.colSources}</span>
                  {citeColActive && <ArrowDown className="h-3 w-3" strokeWidth={2} />}
                </button>
              </th>
              <th
                className={`hidden w-24 px-2.5 py-3.5 text-right whitespace-nowrap lg:table-cell ${empColActive ? 'bg-[#f5eedd] text-[#26211a] shadow-[inset_0_2px_0_0_#1c5c40]' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => onChangeSort('employment_desc')}
                  className="inline-flex items-center gap-1 hover:text-[#26211a]"
                >
                  <span>{messages.workbench.colEmployment}</span>
                  {empColActive && <ArrowDown className="h-3 w-3" strokeWidth={2} />}
                </button>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[#eae2d0]">
            {items.map((occ) => {
              const isSelected = selectedSlug === occ.slug;
              const isCompared = compareSlugs.includes(occ.slug);
              const sector = SECTOR_MAP[occ.sectorId];
              const wf = formatWorkforce(occ, locale);
              const isUnverified = occ.verificationStatus === 'unverified';

              return (
                <tr
                  key={occ.slug}
                  onClick={() => onSelectOccupation(occ.slug)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectOccupation(occ.slug);
                    }
                  }}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#e6efe7]'
                      : 'hover:bg-[#f6f1e6]'
                  }`}
                >
                  {/* Compare checkbox */}
                  <td
                    className="px-2.5 py-3.5 text-center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={isCompared}
                      disabled={!isCompared && compareSlugs.length >= 4}
                      onChange={() => onToggleCompare(occ)}
                      aria-label={`Compare ${occ.titleZh}`}
                      className="h-4 w-4 cursor-pointer accent-[#1c5c40] disabled:cursor-not-allowed disabled:opacity-40"
                    />
                  </td>

                  {/* Region + Standard Code */}
                  <td className="px-2.5 py-3.5 align-middle whitespace-nowrap">
                    <div className="flex items-center gap-1.5">
                      <span className="nw-mono text-[12px] font-semibold text-[#655c4e]">
                        {occ.region}
                      </span>
                      <span className="nw-mono text-[13px] text-[#655c4e]">{occ.code}</span>
                    </div>
                  </td>

                  {/* Occupation Title & Fine Subcategory */}
                  <td
                    className={`px-2.5 py-3.5 align-middle ${titleColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[15px] font-semibold text-[#26211a]">
                        {locale === 'zh-CN' ? occ.titleZh : occ.titleEn}
                      </span>
                      <div className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#655c4e]">
                        <span className="nw-mono text-[12px] font-medium text-[#4d463b]">
                          {sector.code}
                        </span>
                        <span className="truncate max-w-[185px]">
                          {locale === 'zh-CN' ? occ.subCategoryZh : occ.subCategoryEn}
                        </span>
                        {locale === 'zh-CN' && occ.titleEn !== occ.titleZh && occ.region !== 'CN' && (
                          <span className="hidden truncate max-w-[140px] text-[#756a59] sm:inline">
                            · {occ.titleEn}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Tier + Score */}
                  <td
                    className={`px-2.5 py-3.5 align-middle whitespace-nowrap ${scoreColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <div className="flex items-center gap-1.5">
                      <TierBadge
                        tierId={occ.tier}
                        score={occ.metrics.consensusScore}
                        locale={locale}
                      />
                      {isUnverified && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onJumpSubmitForRole(occ);
                          }}
                          className="text-[13px] font-semibold text-[#1c5c40] underline-offset-4 hover:underline"
                        >
                          {messages.workbench.submitGapCta}
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Multi-source Consensus Whisker */}
                  <td className="hidden px-2.5 py-3.5 align-middle md:table-cell">
                    <ConsensusWhisker
                      consensusScore={occ.metrics.consensusScore}
                      scoreMin={occ.metrics.scoreMin}
                      scoreMax={occ.metrics.scoreMax}
                      tierId={occ.tier}
                      citationCount={occ.citations.length}
                    />
                  </td>

                  {/* Task Barrier Tags */}
                  <td className="hidden px-2.5 py-3.5 align-middle xl:table-cell">
                    <span className="text-[13px] text-[#655c4e]">
                      {occ.barrierTags
                        .slice(0, 2)
                        .map((tagId) =>
                          locale === 'zh-CN' ? BARRIER_MAP[tagId].label.zh : BARRIER_MAP[tagId].label.en
                        )
                        .join(' · ')}
                    </span>
                  </td>

                  {/* Source Count */}
                  <td
                    className={`hidden px-2.5 py-3.5 text-right align-middle whitespace-nowrap sm:table-cell ${citeColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <span
                      className={`nw-tabular text-sm font-semibold ${
                        occ.citations.length >= 2
                          ? 'text-[#1c5c40]'
                          : occ.citations.length === 1
                            ? 'text-[#4d463b]'
                            : 'text-[#9a8d74]'
                      }`}
                    >
                      {occ.citations.length}
                    </span>
                  </td>

                  {/* Workforce */}
                  <td
                    className={`hidden px-2.5 py-3.5 text-right align-middle whitespace-nowrap lg:table-cell ${empColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <div className="nw-mono text-[13px] font-medium text-[#26211a]">{wf.primary}</div>
                    {wf.sub && <div className="text-[12px] text-[#756a59]">{wf.sub}</div>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex items-center justify-between border-t border-[#e2dac7] px-4 py-4 text-sm sm:px-6">
        <span className="nw-tabular text-[#655c4e]">
          Page <strong className="text-[#26211a]">{page}</strong> / {totalPages}
        </span>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChangePage(page - 1)}
            className="inline-flex items-center gap-1 rounded-full border border-[#bfb193] px-4 py-1.5 font-medium text-[#26211a] hover:border-[#26211a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span>{messages.workbench.prevPage}</span>
          </button>
          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChangePage(page + 1)}
            className="inline-flex items-center gap-1 rounded-full border border-[#bfb193] px-4 py-1.5 font-medium text-[#26211a] hover:border-[#26211a] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{messages.workbench.nextPage}</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.75} />
          </button>
        </div>
      </div>
    </div>
  );
}
