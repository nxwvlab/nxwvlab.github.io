/**
 * OccupationLedgerTable (SRP: full-width accessible sortable ledger table with fixed column widths
 * so switching between all 8 languages never shifts column layout, numbered pagination,
 * aria-sort semantics, localized workforce formatting, and mobile stacked cards).
 * Depends on: @nextwave/shared taxonomy, i18n/dataLocalization.ts, TierBadge, lucide-react, i18n/messages.ts.
 * Excludes: network requests and URL persistence.
 */

import { useMemo } from 'react';
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  Scale
} from 'lucide-react';
import {
  getBarrierLabel,
  SECTOR_MAP,
  type Locale,
  type LocaleDataPack,
  type OccupationQueryParams,
  type OccupationRecord
} from '@nextwave/shared';
import {
  formatTemplateString,
  getLocalizedSecondaryTitle,
  getLocalizedSubCategory,
  getLocalizedTitle
} from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';
import { ConsensusWhisker, TierBadge } from './TierBadge.js';

interface OccupationLedgerTableProps {
  items: OccupationRecord[];
  loading: boolean;
  page: number;
  totalPages: number;
  totalMatched: number;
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
  localePack: LocaleDataPack | null;
  messages: UiMessages;
}

function formatWorkforce(
  occ: OccupationRecord,
  locale: Locale,
  messages: UiMessages
): { primary: string; sub: string | null } {
  const isCjkTenThousand = locale === 'zh-CN' || locale === 'zh-TW' || locale === 'ja' || locale === 'ko';
  const unitTenThousand =
    locale === 'zh-CN' ? '万' : locale === 'zh-TW' ? '萬' : locale === 'ja' ? '万' : '만';

  if (occ.metrics.employmentCount !== null) {
    const val = occ.metrics.employmentCount;
    return {
      primary:
        isCjkTenThousand && val >= 10000
          ? `${(val / 10000).toFixed(1)}${unitTenThousand}`
          : val.toLocaleString(locale),
      sub: messages.workbench.workforceBls
    };
  }
  if (occ.metrics.employmentGroupEstimate !== null) {
    const val = occ.metrics.employmentGroupEstimate;
    return {
      primary: isCjkTenThousand
        ? `~${(val / 10000).toFixed(1)}${unitTenThousand}`
        : `~${(val / 1_000_000).toFixed(2)}M`,
      sub: messages.workbench.workforceCnGroup
    };
  }
  return { primary: '—', sub: null };
}

function getPageWindow(current: number, total: number): Array<number | 'ellipsis'> {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }
  const pages: Array<number | 'ellipsis'> = [1];
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  if (start > 2) pages.push('ellipsis');
  for (let p = start; p <= end; p += 1) pages.push(p);
  if (end < total - 1) pages.push('ellipsis');
  pages.push(total);
  return pages;
}

export function OccupationLedgerTable({
  items,
  loading,
  page,
  totalPages,
  totalMatched,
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
  localePack,
  messages
}: OccupationLedgerTableProps) {
  const scoreColActive = sortBy === 'score_desc' || sortBy === 'score_asc';
  const titleColActive = sortBy === 'title_asc';
  const citeColActive = sortBy === 'citations_desc';
  const empColActive = sortBy === 'employment_desc';

  const sortStatusAnnouncement = useMemo(() => {
    const map: Record<NonNullable<OccupationQueryParams['sortBy']>, string> = {
      score_desc: messages.workbench.sortStatusScoreDesc,
      score_asc: messages.workbench.sortStatusScoreAsc,
      citations_desc: messages.workbench.sortStatusCitationsDesc,
      employment_desc: messages.workbench.sortStatusEmploymentDesc,
      title_asc: messages.workbench.sortStatusTitleAsc
    };
    return `${map[sortBy]}, ${totalMatched.toLocaleString(locale)} ${messages.workbench.occupationsUnit}`;
  }, [sortBy, totalMatched, locale, messages.workbench]);

  const pageNumbers = useMemo(() => getPageWindow(page, totalPages), [page, totalPages]);

  if (loading && items.length === 0) {
    return (
      <div className="nw-card divide-y divide-[var(--nw-divider)] overflow-hidden rounded-2xl">
        {Array.from({ length: 10 }).map((_, i) => (
          <div key={i} className="flex items-center gap-4 px-5 py-4 animate-pulse">
            <div className="h-4 w-4 rounded bg-[var(--nw-surface-muted)]" />
            <div className="h-4 w-16 rounded bg-[var(--nw-surface-muted)]" />
            <div className="h-4 flex-1 rounded bg-[var(--nw-surface-muted)]" />
            <div className="h-6 w-28 rounded-full bg-[var(--nw-surface-muted)]" />
            <div className="hidden h-4 w-28 rounded bg-[var(--nw-surface-muted)] md:block" />
            <div className="hidden h-4 w-16 rounded bg-[var(--nw-surface-muted)] sm:block" />
          </div>
        ))}
      </div>
    );
  }

  if (!loading && items.length === 0) {
    return (
      <div className="nw-card flex flex-col items-center justify-center rounded-2xl px-6 py-20 text-center">
        <p className="nw-display text-xl text-[var(--nw-ink)]">{messages.workbench.emptyTitle}</p>
        <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--nw-ink-muted)]">
          {messages.workbench.emptyBody}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={onResetFilters}
            className="rounded-xl bg-[var(--nw-accent-solid)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--nw-accent-solid-hover)]"
          >
            {messages.workbench.emptyReset}
          </button>
          <button
            type="button"
            onClick={() => onJumpSubmitForRole()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] px-4 py-2 text-sm font-semibold text-[var(--nw-ink)] transition-colors hover:bg-[var(--nw-surface-hover)]"
          >
            <PlusCircle className="h-4 w-4" strokeWidth={1.75} />
            <span>{messages.nav.submit}</span>
          </button>
        </div>
      </div>
    );
  }

  const pageSize = 50;
  const rangeStart = (page - 1) * pageSize + 1;
  const rangeEnd = Math.min(totalMatched, page * pageSize);

  return (
    <div className="nw-card overflow-hidden rounded-2xl">
      {/* Visually hidden status announcement for sort changes */}
      <div role="status" className="nw-sr-status">
        {sortStatusAnnouncement}
      </div>

      {/* Mobile stacked interactive cards (< 640px) — zero horizontal overflow */}
      <div className="divide-y divide-[var(--nw-divider)] sm:hidden">
        {items.map((occ) => {
          const isSelected = selectedSlug === occ.slug;
          const isCompared = compareSlugs.includes(occ.slug);
          const sector = SECTOR_MAP[occ.sectorId];
          const isUnverified = occ.verificationStatus === 'unverified';
          const displayTitle = getLocalizedTitle(occ, locale, localePack);
          const subCat = getLocalizedSubCategory(occ, locale, localePack);

          return (
            <div
              key={occ.slug}
              onClick={() => onSelectOccupation(occ.slug)}
              className={`cursor-pointer px-4 py-4 transition-colors ${
                isSelected ? 'bg-[var(--nw-row-selected)]' : 'active:bg-[var(--nw-surface-hover)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isCompared}
                    disabled={!isCompared && compareSlugs.length >= 4}
                    onClick={(e) => e.stopPropagation()}
                    onChange={() => onToggleCompare(occ)}
                    aria-label={formatTemplateString(messages.workbench.compareRoleAria, {
                      title: displayTitle
                    })}
                    className="h-4 w-4 rounded accent-[var(--nw-accent-solid)]"
                  />
                  <span className="nw-mono rounded bg-[var(--nw-surface-muted)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--nw-ink-muted)]">
                    {occ.region}
                  </span>
                  <span className="nw-mono truncate text-xs text-[var(--nw-ink-muted)]">{occ.code}</span>
                </div>
                <TierBadge
                  tierId={occ.tier}
                  score={occ.metrics.consensusScore}
                  locale={locale}
                />
              </div>

              <div className="mt-2.5 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-[15px] font-semibold leading-snug text-[var(--nw-ink)]">
                    {displayTitle}
                  </div>
                  <div className="mt-1 truncate text-xs text-[var(--nw-ink-muted)]">
                    <span className="nw-mono font-medium">{sector.code}</span> {subCat}
                  </div>
                </div>
                <ChevronRight
                  className="mt-1 h-4 w-4 shrink-0 text-[var(--nw-ink-subtle)]"
                  strokeWidth={1.75}
                />
              </div>

              <div className="mt-2.5 flex items-center justify-between gap-2 text-xs">
                <ConsensusWhisker
                  consensusScore={occ.metrics.consensusScore}
                  scoreMin={occ.metrics.scoreMin}
                  scoreMax={occ.metrics.scoreMax}
                  tierId={occ.tier}
                  citationCount={occ.citations.length}
                  messages={messages}
                />
                <div className="flex shrink-0 items-center gap-2">
                  <span
                    className={`nw-mono rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      occ.citations.length >= 2
                        ? 'bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
                        : 'bg-[var(--nw-surface-muted)] text-[var(--nw-ink-muted)]'
                    }`}
                  >
                    {occ.citations.length} {messages.workbench.colSources}
                  </span>
                  {isUnverified && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onJumpSubmitForRole(occ);
                      }}
                      className="font-semibold text-[var(--nw-accent)] hover:underline"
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

      {/* Desktop & tablet semantic sortable data table (>= 640px) — table-fixed guarantees zero column shift across locales */}
      <div
        role="region"
        aria-labelledby="nextwave-ledger-caption"
        tabIndex={0}
        className="hidden overflow-x-auto sm:block"
      >
        <table className="w-full min-w-[720px] table-fixed border-collapse text-left text-sm">
          <caption id="nextwave-ledger-caption" className="sr-only">
            {messages.workbench.tableCaption}
          </caption>
          <thead>
            <tr className="border-b border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/70 text-xs font-semibold text-[var(--nw-ink-muted)]">
              <th
                scope="col"
                className="w-11 px-3 py-3 text-center"
                title={messages.workbench.compareLimitHint}
              >
                <Scale className="mx-auto h-3.5 w-3.5 text-[var(--nw-ink-subtle)]" strokeWidth={1.8} />
                <span className="sr-only">{messages.workbench.colCompare}</span>
              </th>

              <th
                scope="col"
                aria-sort={titleColActive ? 'ascending' : undefined}
                className={`p-0 ${titleColActive ? 'bg-[var(--nw-col-focus)] text-[var(--nw-ink)]' : ''}`}
              >
                <button
                  type="button"
                  aria-description={messages.workbench.sortableAria}
                  onClick={() => onChangeSort('title_asc')}
                  className="flex min-h-10 w-full items-center gap-1.5 px-3 py-3 text-left transition-colors hover:text-[var(--nw-ink)]"
                >
                  <span className="truncate">{messages.workbench.colOccupation}</span>
                  <ArrowDown
                    aria-hidden="true"
                    className="nw-sort-icon h-3.5 w-3.5 shrink-0 transition-transform"
                    strokeWidth={2}
                  />
                </button>
              </th>

              <th
                scope="col"
                aria-sort={
                  sortBy === 'score_desc'
                    ? 'descending'
                    : sortBy === 'score_asc'
                      ? 'ascending'
                      : undefined
                }
                className={`w-[216px] p-0 whitespace-nowrap ${scoreColActive ? 'bg-[var(--nw-col-focus)] text-[var(--nw-ink)]' : ''}`}
              >
                <button
                  type="button"
                  aria-description={messages.workbench.sortableAria}
                  onClick={() => onChangeSort(sortBy === 'score_desc' ? 'score_asc' : 'score_desc')}
                  className="flex min-h-10 w-full items-center gap-1.5 px-3 py-3 text-left transition-colors hover:text-[var(--nw-ink)]"
                >
                  <span className="truncate">{messages.workbench.colTierScore}</span>
                  <ArrowDown
                    aria-hidden="true"
                    className="nw-sort-icon h-3.5 w-3.5 shrink-0 transition-transform"
                    strokeWidth={2}
                  />
                </button>
              </th>

              <th scope="col" className="hidden w-[166px] px-3 py-3 whitespace-nowrap md:table-cell">
                <span className="block truncate">{messages.workbench.colConsensus}</span>
              </th>

              <th scope="col" className="hidden w-[176px] px-3 py-3 whitespace-nowrap xl:table-cell">
                <span className="block truncate">{messages.workbench.colBarriers}</span>
              </th>

              <th
                scope="col"
                aria-sort={citeColActive ? 'descending' : undefined}
                className={`w-[92px] p-0 text-right whitespace-nowrap ${citeColActive ? 'bg-[var(--nw-col-focus)] text-[var(--nw-ink)]' : ''}`}
              >
                <button
                  type="button"
                  aria-description={messages.workbench.sortableAria}
                  onClick={() => onChangeSort('citations_desc')}
                  className="flex min-h-10 w-full items-center justify-end gap-1 px-3 py-3 text-right transition-colors hover:text-[var(--nw-ink)]"
                >
                  <span className="truncate">{messages.workbench.colSources}</span>
                  <ArrowDown
                    aria-hidden="true"
                    className="nw-sort-icon h-3.5 w-3.5 shrink-0 transition-transform"
                    strokeWidth={2}
                  />
                </button>
              </th>

              <th
                scope="col"
                aria-sort={empColActive ? 'descending' : undefined}
                className={`hidden w-[116px] p-0 text-right whitespace-nowrap lg:table-cell ${empColActive ? 'bg-[var(--nw-col-focus)] text-[var(--nw-ink)]' : ''}`}
              >
                <button
                  type="button"
                  aria-description={messages.workbench.sortableAria}
                  onClick={() => onChangeSort('employment_desc')}
                  className="flex min-h-10 w-full items-center justify-end gap-1 px-3 py-3 text-right transition-colors hover:text-[var(--nw-ink)]"
                >
                  <span className="truncate">{messages.workbench.colEmployment}</span>
                  <ArrowDown
                    aria-hidden="true"
                    className="nw-sort-icon h-3.5 w-3.5 shrink-0 transition-transform"
                    strokeWidth={2}
                  />
                </button>
              </th>

              <th scope="col" className="w-9 px-2 py-3">
                <span className="sr-only">{messages.workbench.inspectSr}</span>
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--nw-divider)]">
            {items.map((occ) => {
              const isSelected = selectedSlug === occ.slug;
              const isCompared = compareSlugs.includes(occ.slug);
              const sector = SECTOR_MAP[occ.sectorId];
              const wf = formatWorkforce(occ, locale, messages);
              const isUnverified = occ.verificationStatus === 'unverified';
              const displayTitle = getLocalizedTitle(occ, locale, localePack);
              const secondaryTitle = getLocalizedSecondaryTitle(occ, locale, localePack);
              const subCat = getLocalizedSubCategory(occ, locale, localePack);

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
                  className={`group cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[var(--nw-row-selected)]'
                      : 'hover:bg-[var(--nw-surface-hover)]'
                  }`}
                >
                  {/* Compare checkbox */}
                  <td
                    className="px-3 py-3.5 text-center align-middle"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <input
                      type="checkbox"
                      checked={isCompared}
                      disabled={!isCompared && compareSlugs.length >= 4}
                      onChange={() => onToggleCompare(occ)}
                      aria-label={formatTemplateString(messages.workbench.compareRoleAria, {
                        title: displayTitle
                      })}
                      className="h-4 w-4 cursor-pointer rounded accent-[var(--nw-accent-solid)] disabled:cursor-not-allowed disabled:opacity-35"
                    />
                  </td>

                  {/* Occupation Title + Region/Code/Sector Metadata — single-line ellipsis keeps row height stable */}
                  <td
                    className={`px-3 py-3.5 align-middle ${titleColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <div className="flex min-w-0 flex-col gap-1">
                      <div className="flex min-w-0 items-baseline gap-2">
                        <span
                          title={displayTitle}
                          className="truncate text-[14.5px] font-semibold text-[var(--nw-ink)] transition-colors group-hover:text-[var(--nw-accent)]"
                        >
                          {displayTitle}
                        </span>
                        {secondaryTitle && (
                          <span
                            title={secondaryTitle}
                            className="hidden max-w-[180px] shrink-0 truncate text-xs text-[var(--nw-ink-subtle)] 2xl:inline"
                          >
                            {secondaryTitle}
                          </span>
                        )}
                      </div>
                      <div className="flex min-w-0 items-center gap-1.5 text-xs text-[var(--nw-ink-muted)]">
                        <span className="nw-mono shrink-0 rounded bg-[var(--nw-surface-muted)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--nw-ink-secondary)]">
                          {occ.region}
                        </span>
                        <span className="nw-mono shrink-0 text-[11.5px] text-[var(--nw-ink-subtle)]">
                          {occ.code}
                        </span>
                        <span aria-hidden="true" className="shrink-0 text-[var(--nw-border-strong)]">·</span>
                        <span className="truncate" title={`${sector.code} ${subCat}`}>
                          <span className="nw-mono text-[11px]">{sector.code}</span> {subCat}
                        </span>
                      </div>
                    </div>
                  </td>

                  {/* Tier + Score */}
                  <td
                    className={`px-3 py-3.5 align-middle whitespace-nowrap ${scoreColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <div className="flex items-center gap-2">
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
                          className="text-xs font-semibold text-[var(--nw-accent)] hover:underline"
                        >
                          {messages.workbench.submitGapCta}
                        </button>
                      )}
                    </div>
                  </td>

                  {/* Multi-source Consensus Whisker */}
                  <td className="hidden px-3 py-3.5 align-middle md:table-cell">
                    <ConsensusWhisker
                      consensusScore={occ.metrics.consensusScore}
                      scoreMin={occ.metrics.scoreMin}
                      scoreMax={occ.metrics.scoreMax}
                      tierId={occ.tier}
                      citationCount={occ.citations.length}
                      messages={messages}
                    />
                  </td>

                  {/* Task Barrier Pills */}
                  <td className="hidden px-3 py-3.5 align-middle xl:table-cell">
                    <div className="flex flex-nowrap gap-1 overflow-hidden">
                      {occ.barrierTags.slice(0, 1).map((tagId) => (
                        <span
                          key={tagId}
                          title={occ.barrierTags.map((b) => getBarrierLabel(b, locale)).join(' · ')}
                          className="truncate rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2 py-0.5 text-[11.5px] text-[var(--nw-ink-secondary)]"
                        >
                          {getBarrierLabel(tagId, locale)}
                        </span>
                      ))}
                      {occ.barrierTags.length > 1 && (
                        <span
                          title={occ.barrierTags.map((b) => getBarrierLabel(b, locale)).join(' · ')}
                          className="nw-mono shrink-0 rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-1.5 py-0.5 text-[11px] text-[var(--nw-ink-subtle)]"
                        >
                          +{occ.barrierTags.length - 1}
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Source Count */}
                  <td
                    className={`px-3 py-3.5 text-right align-middle whitespace-nowrap ${citeColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <span
                      className={`nw-mono inline-flex min-w-[28px] justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        occ.citations.length >= 2
                          ? 'bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
                          : occ.citations.length === 1
                            ? 'bg-[var(--nw-surface-muted)] text-[var(--nw-ink-secondary)]'
                            : 'text-[var(--nw-ink-subtle)]'
                      }`}
                    >
                      {occ.citations.length}
                    </span>
                  </td>

                  {/* Workforce */}
                  <td
                    className={`hidden px-3 py-3.5 text-right align-middle whitespace-nowrap lg:table-cell ${empColActive && !isSelected ? 'bg-[var(--nw-col-focus)]' : ''}`}
                  >
                    <div className="nw-mono text-[13px] font-medium text-[var(--nw-ink)]">{wf.primary}</div>
                    {wf.sub && (
                      <div className="truncate text-[11px] text-[var(--nw-ink-subtle)]">{wf.sub}</div>
                    )}
                  </td>

                  {/* Inspect affordance chevron */}
                  <td className="px-2 py-3.5 text-right align-middle">
                    <ChevronRight
                      aria-hidden="true"
                      className="h-4 w-4 text-[var(--nw-ink-subtle)] transition-transform duration-150 group-hover:translate-x-0.5 group-hover:text-[var(--nw-ink)]"
                      strokeWidth={1.75}
                    />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Smart Numbered Pagination Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/40 px-4 py-3 text-xs sm:px-5">
        <span className="nw-tabular text-[var(--nw-ink-muted)]">
          {formatTemplateString(messages.workbench.showingRange, {
            start: rangeStart.toLocaleString(locale),
            end: rangeEnd.toLocaleString(locale),
            total: totalMatched.toLocaleString(locale)
          })}
        </span>

        <div className="flex items-center gap-1">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => onChangePage(page - 1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] hover:bg-[var(--nw-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-3.5 w-3.5" strokeWidth={1.8} />
            <span className="hidden sm:inline">{messages.workbench.prevPage}</span>
          </button>

          <div className="hidden items-center gap-1 sm:flex">
            {pageNumbers.map((entry, idx) =>
              entry === 'ellipsis' ? (
                <span key={`e-${idx}`} className="px-1.5 text-[var(--nw-ink-subtle)]">
                  …
                </span>
              ) : (
                <button
                  key={entry}
                  type="button"
                  onClick={() => onChangePage(entry)}
                  aria-current={entry === page ? 'page' : undefined}
                  className={`nw-mono h-8 min-w-[32px] rounded-lg px-2 font-semibold transition-colors ${
                    entry === page
                      ? 'bg-[var(--nw-accent-solid)] text-white'
                      : 'text-[var(--nw-ink-secondary)] hover:bg-[var(--nw-surface-muted)] hover:text-[var(--nw-ink)]'
                  }`}
                >
                  {entry}
                </button>
              )
            )}
          </div>

          <span className="nw-mono px-2 font-medium text-[var(--nw-ink-muted)] sm:hidden">
            {page} / {totalPages}
          </span>

          <button
            type="button"
            disabled={page >= totalPages}
            onClick={() => onChangePage(page + 1)}
            className="inline-flex h-8 items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 font-medium text-[var(--nw-ink)] transition-colors hover:border-[var(--nw-border-strong)] hover:bg-[var(--nw-surface-hover)] disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span className="hidden sm:inline">{messages.workbench.nextPage}</span>
            <ChevronRight className="h-3.5 w-3.5" strokeWidth={1.8} />
          </button>
        </div>
      </div>
    </div>
  );
}
