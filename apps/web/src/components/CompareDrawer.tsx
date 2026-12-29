/**
 * CompareDrawer (SRP: native <dialog> side-by-side comparison matrix for up to 4 selected occupations).
 * Depends on: hooks/useTopLayerDialog.ts, @nextwave/shared, TierBadge, lucide-react.
 * Excludes: table query management.
 */

import { X } from 'lucide-react';
import {
  BARRIER_MAP,
  SECTOR_MAP,
  type Locale,
  type OccupationRecord
} from '@nextwave/shared';
import { useTopLayerDialog } from '../hooks/useTopLayerDialog.js';
import { getDisplayTitle, getSecondaryTitle } from '../lib/formatOccupationTitle.js';
import { ConsensusWhisker, TierBadge } from './TierBadge.js';

interface CompareDrawerProps {
  occupations: OccupationRecord[];
  open: boolean;
  onClose: () => void;
  onRemove: (slug: string) => void;
  locale: Locale;
}

export function CompareDrawer({
  occupations,
  open,
  onClose,
  onRemove,
  locale
}: CompareDrawerProps) {
  const isOpen = open && occupations.length > 0;
  const { dialogRef, requestAnimatedClose } = useTopLayerDialog(isOpen, onClose);
  const zh = locale === 'zh-CN';

  const rows: Array<{ label: string; render: (o: OccupationRecord) => React.ReactNode }> = [
    {
      label: zh ? '编码 / 区域' : 'Code / Region',
      render: (o) => (
        <span className="nw-mono text-xs text-[var(--nw-ink-secondary)]">
          {o.region} · {o.code}
        </span>
      )
    },
    {
      label: zh ? '行业归类' : 'Unified Sector',
      render: (o) => (zh ? SECTOR_MAP[o.sectorId].label.zh : SECTOR_MAP[o.sectorId].label.en)
    },
    {
      label: zh ? '分级与共识分' : 'Tier & Score',
      render: (o) => (
        <TierBadge tierId={o.tier} score={o.metrics.consensusScore} locale={locale} />
      )
    },
    {
      label: zh ? '跨源分歧区间' : 'Source Spread',
      render: (o) => (
        <ConsensusWhisker
          consensusScore={o.metrics.consensusScore}
          scoreMin={o.metrics.scoreMin}
          scoreMax={o.metrics.scoreMax}
          tierId={o.tier}
          citationCount={o.citations.length}
        />
      )
    },
    {
      label: zh ? '真实 AI 适用度 (MS)' : 'Empirical Usage (MS)',
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.empiricalApplicability !== null
            ? `${(o.metrics.empiricalApplicability * 100).toFixed(1)}%`
            : '—'}
        </span>
      )
    },
    {
      label: zh ? '专家暴露度 (OpenAI)' : 'Expert Exposure (OpenAI)',
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.humanExpertExposure !== null
            ? `${(o.metrics.humanExpertExposure * 100).toFixed(0)}%`
            : '—'}
        </span>
      )
    },
    {
      label: zh ? '就业规模' : 'Employment',
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.employmentCount !== null
            ? o.metrics.employmentCount.toLocaleString()
            : o.metrics.employmentGroupEstimate !== null
              ? `~${o.metrics.employmentGroupEstimate.toLocaleString()} (group)`
              : '—'}
        </span>
      )
    },
    {
      label: zh ? '年薪中位数 (USD)' : 'Median Pay (USD)',
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.medianPayUsd !== null ? `$${o.metrics.medianPayUsd.toLocaleString()}` : '—'}
        </span>
      )
    },
    {
      label: zh ? '壁垒标签' : 'Barriers',
      render: (o) => (
        <div className="flex flex-wrap gap-1">
          {o.barrierTags.map((b) => (
            <span
              key={b}
              className="rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2 py-0.5 text-xs text-[var(--nw-ink-secondary)]"
            >
              {zh ? BARRIER_MAP[b].label.zh : BARRIER_MAP[b].label.en}
            </span>
          ))}
        </div>
      )
    },
    {
      label: zh ? '可验证出处数' : 'Verified Citations',
      render: (o) => <span className="nw-mono text-xs font-semibold">{o.citations.length}</span>
    }
  ];

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="nw-compare-title"
      className="nw-dialog-modal"
    >
      {occupations.length > 0 && (
        <>
          <div className="flex items-center justify-between border-b border-[var(--nw-border)] px-6 py-4">
            <h1 id="nw-compare-title" className="nw-display text-lg text-[var(--nw-ink)] sm:text-xl">
              {zh
                ? `并排对比（${occupations.length} 个职业）`
                : `Side-by-Side Comparison (${occupations.length} roles)`}
            </h1>
            <button
              type="button"
              onClick={() => void requestAnimatedClose()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-muted)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
              aria-label="Close comparison"
            >
              <X className="h-4 w-4" strokeWidth={1.8} />
            </button>
          </div>

          <div className="flex-1 overflow-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/60">
                  <th
                    scope="col"
                    className="w-44 px-5 py-3.5 text-xs font-semibold text-[var(--nw-ink-muted)]"
                  >
                    {zh ? '可验证维度' : 'Dimension'}
                  </th>
                  {occupations.map((occ) => (
                    <th
                      scope="col"
                      key={occ.slug}
                      className="min-w-[210px] border-l border-[var(--nw-divider)] px-4 py-3.5 align-top"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-bold text-[var(--nw-ink)]">
                            {getDisplayTitle(occ, locale)}
                          </div>
                          {getSecondaryTitle(occ, locale) && (
                            <div className="mt-0.5 text-xs font-normal text-[var(--nw-ink-muted)]">
                              {getSecondaryTitle(occ, locale)}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemove(occ.slug)}
                          className="rounded-lg p-1 text-[var(--nw-ink-subtle)] hover:bg-[var(--nw-surface-hover)] hover:text-[var(--nw-ink)]"
                          aria-label={`Remove ${zh ? occ.titleZh : occ.titleEn}`}
                        >
                          <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--nw-divider)]">
                {rows.map((row) => (
                  <tr key={row.label}>
                    <th
                      scope="row"
                      className="bg-[var(--nw-surface-muted)]/35 px-5 py-3 text-xs font-semibold text-[var(--nw-ink-muted)]"
                    >
                      {row.label}
                    </th>
                    {occupations.map((occ) => (
                      <td
                        key={occ.slug}
                        className="border-l border-[var(--nw-divider)] px-4 py-3 text-[var(--nw-ink)]"
                      >
                        {row.render(occ)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </dialog>
  );
}
