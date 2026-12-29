/**
 * CompareDrawer (SRP: native <dialog> side-by-side comparison matrix for up to 4 selected occupations,
 * fully localized across all 8 languages).
 * Depends on: hooks/useTopLayerDialog.ts, @nextwave/shared, i18n/dataLocalization.ts, TierBadge, lucide-react.
 * Excludes: table query management.
 */

import { X } from 'lucide-react';
import {
  getBarrierLabel,
  getSectorCopy,
  type Locale,
  type LocaleDataPack,
  type OccupationRecord
} from '@nextwave/shared';
import { useTopLayerDialog } from '../hooks/useTopLayerDialog.js';
import {
  formatTemplateString,
  getLocalizedSecondaryTitle,
  getLocalizedTitle
} from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';
import { ConsensusWhisker, TierBadge } from './TierBadge.js';

interface CompareDrawerProps {
  occupations: OccupationRecord[];
  open: boolean;
  onClose: () => void;
  onRemove: (slug: string) => void;
  locale: Locale;
  localePack: LocaleDataPack | null;
  messages: UiMessages;
}

export function CompareDrawer({
  occupations,
  open,
  onClose,
  onRemove,
  locale,
  localePack,
  messages
}: CompareDrawerProps) {
  const isOpen = open && occupations.length > 0;
  const { dialogRef, requestAnimatedClose } = useTopLayerDialog(isOpen, onClose);

  const rows: Array<{ label: string; render: (o: OccupationRecord) => React.ReactNode }> = [
    {
      label: messages.compare.rowCodeRegion,
      render: (o) => (
        <span className="nw-mono text-xs text-[var(--nw-ink-secondary)]">
          {o.region} · {o.code}
        </span>
      )
    },
    {
      label: messages.compare.rowSector,
      render: (o) => getSectorCopy(o.sectorId, locale).label
    },
    {
      label: messages.compare.rowTierScore,
      render: (o) => (
        <TierBadge tierId={o.tier} score={o.metrics.consensusScore} locale={locale} />
      )
    },
    {
      label: messages.compare.rowSpread,
      render: (o) => (
        <ConsensusWhisker
          consensusScore={o.metrics.consensusScore}
          scoreMin={o.metrics.scoreMin}
          scoreMax={o.metrics.scoreMax}
          tierId={o.tier}
          citationCount={o.citations.length}
          messages={messages}
        />
      )
    },
    {
      label: messages.compare.rowEmpirical,
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.empiricalApplicability !== null
            ? `${(o.metrics.empiricalApplicability * 100).toFixed(1)}%`
            : '—'}
        </span>
      )
    },
    {
      label: messages.compare.rowExpert,
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.humanExpertExposure !== null
            ? `${(o.metrics.humanExpertExposure * 100).toFixed(0)}%`
            : '—'}
        </span>
      )
    },
    {
      label: messages.compare.rowEmployment,
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.employmentCount !== null
            ? o.metrics.employmentCount.toLocaleString(locale)
            : o.metrics.employmentGroupEstimate !== null
              ? `~${o.metrics.employmentGroupEstimate.toLocaleString(locale)} ${messages.compare.groupSuffix}`
              : '—'}
        </span>
      )
    },
    {
      label: messages.compare.rowMedianPay,
      render: (o) => (
        <span className="nw-mono text-xs">
          {o.metrics.medianPayUsd !== null
            ? `$${o.metrics.medianPayUsd.toLocaleString(locale)}`
            : '—'}
        </span>
      )
    },
    {
      label: messages.compare.rowBarriers,
      render: (o) => (
        <div className="flex flex-wrap gap-1">
          {o.barrierTags.map((b) => (
            <span
              key={b}
              className="rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2 py-0.5 text-xs text-[var(--nw-ink-secondary)]"
            >
              {getBarrierLabel(b, locale)}
            </span>
          ))}
        </div>
      )
    },
    {
      label: messages.compare.rowCitations,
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
              {formatTemplateString(messages.compare.titleTemplate, { count: occupations.length })}
            </h1>
            <button
              type="button"
              onClick={() => void requestAnimatedClose()}
              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-muted)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
              aria-label={messages.compare.closeAria}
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
                    {messages.compare.dimensionHeader}
                  </th>
                  {occupations.map((occ) => {
                    const displayTitle = getLocalizedTitle(occ, locale, localePack);
                    const secondaryTitle = getLocalizedSecondaryTitle(occ, locale, localePack);
                    return (
                      <th
                        scope="col"
                        key={occ.slug}
                        className="min-w-[210px] border-l border-[var(--nw-divider)] px-4 py-3.5 align-top"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="font-bold text-[var(--nw-ink)]">{displayTitle}</div>
                            {secondaryTitle && (
                              <div className="mt-0.5 text-xs font-normal text-[var(--nw-ink-muted)]">
                                {secondaryTitle}
                              </div>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemove(occ.slug)}
                            className="rounded-lg p-1 text-[var(--nw-ink-subtle)] hover:bg-[var(--nw-surface-hover)] hover:text-[var(--nw-ink)]"
                            aria-label={formatTemplateString(messages.compare.removeAria, {
                              title: displayTitle
                            })}
                          >
                            <X className="h-3.5 w-3.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      </th>
                    );
                  })}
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
