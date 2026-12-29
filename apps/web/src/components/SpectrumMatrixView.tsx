/**
 * SpectrumMatrixView (SRP: modern 2-column Bento grid across all 12 unified sectors showing
 * mean exposure, interactive 6-tier stacked distribution bars, and clickable localized highest-vs-protected roles).
 * Depends on: @nextwave/shared taxonomy & types, i18n/dataLocalization.ts, TierBadge, lucide-react.
 * Excludes: network fetching and drawer state.
 */

import { ArrowUpRight } from 'lucide-react';
import {
  EXPOSURE_TIERS,
  getSectorCopy,
  getTierCopy,
  SECTORS,
  type ExposureTierId,
  type Locale,
  type LocaleDataPack,
  type OccupationRecord,
  type SectorId
} from '@nextwave/shared';
import { getLocalizedTitle } from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';
import { getTierCssVars } from './TierBadge.js';

interface SpectrumMatrixViewProps {
  records: OccupationRecord[];
  loading: boolean;
  locale: Locale;
  localePack: LocaleDataPack | null;
  messages: UiMessages;
  onDrillDown: (sectorId: SectorId, tier?: ExposureTierId) => void;
  onSelectOccupation: (slug: string) => void;
}

export function SpectrumMatrixView({
  records,
  loading,
  locale,
  localePack,
  messages,
  onDrillDown,
  onSelectOccupation
}: SpectrumMatrixViewProps) {
  if (loading && records.length === 0) {
    return (
      <div className="grid gap-4 lg:grid-cols-2">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="nw-card h-44 rounded-2xl p-5 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const grouped = SECTORS.map((sec) => {
    const inSector = records.filter((r) => r.sectorId === sec.id);
    const scored = inSector.filter((r) => r.metrics.consensusScore !== null);
    const avg =
      scored.length > 0
        ? scored.reduce((acc, r) => acc + (r.metrics.consensusScore ?? 0), 0) / scored.length
        : null;

    const counts: Record<ExposureTierId, number> = {
      'core-displaced': 0,
      'high-restructure': 0,
      'hybrid-augmented': 0,
      'low-exposure': 0,
      irreplaceable: 0,
      unverified: 0
    };
    for (const r of inSector) {
      counts[r.tier] += 1;
    }

    const sortedDesc = [...scored].sort(
      (a, b) => (b.metrics.consensusScore ?? 0) - (a.metrics.consensusScore ?? 0)
    );
    const topExposed = sortedDesc[0] ?? null;
    const mostProtected = sortedDesc.length > 1 ? sortedDesc[sortedDesc.length - 1] ?? null : null;

    return { sector: sec, total: inSector.length, avg, counts, topExposed, mostProtected };
  }).filter((g) => g.total > 0);

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      {grouped.map(({ sector, total, avg, counts, topExposed, mostProtected }) => {
        const secCopy = getSectorCopy(sector.id, locale);
        return (
          <article
            key={sector.id}
            className="nw-card flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-[var(--nw-border-strong)]"
          >
            <div>
              {/* Card header */}
              <div className="flex items-start justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onDrillDown(sector.id)}
                  className="group min-w-0 text-left"
                >
                  <div className="flex items-center gap-2">
                    <span className="nw-mono rounded-md bg-[var(--nw-surface-muted)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--nw-ink-muted)]">
                      {sector.code}
                    </span>
                    <h2 className="truncate text-[16px] font-bold text-[var(--nw-ink)] transition-colors group-hover:text-[var(--nw-accent)]">
                      {secCopy.label}
                    </h2>
                    <ArrowUpRight
                      className="h-4 w-4 shrink-0 text-[var(--nw-ink-subtle)] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[var(--nw-accent)]"
                      strokeWidth={1.8}
                    />
                  </div>
                  <p className="nw-tabular mt-1 text-xs text-[var(--nw-ink-muted)]">
                    {total.toLocaleString(locale)} {messages.matrix.occupationsSuffix} ·{' '}
                    <span className="text-[var(--nw-t5-ink)]">
                      T5+T4: {counts['core-displaced'] + counts['high-restructure']}
                    </span>{' '}
                    ·{' '}
                    <span className="text-[var(--nw-t1-ink)]">
                      T1+T2: {counts.irreplaceable + counts['low-exposure']}
                    </span>
                  </p>
                </button>

                <div className="shrink-0 text-right">
                  <div className="nw-mono text-xl font-bold leading-none text-[var(--nw-ink)]">
                    {avg !== null ? avg.toFixed(1) : messages.workbench.notAvailable}
                    <span className="text-xs font-medium text-[var(--nw-ink-subtle)]">/10</span>
                  </div>
                  <div className="mt-1 text-[11px] text-[var(--nw-ink-subtle)]">
                    {messages.matrix.meanScore}
                  </div>
                </div>
              </div>

              {/* Interactive 6-tier stacked breakdown bar */}
              <div className="mt-4 flex h-3 w-full overflow-hidden rounded-full bg-[var(--nw-surface-muted)]">
                {EXPOSURE_TIERS.map((tier) => {
                  const c = counts[tier.id];
                  if (c === 0) return null;
                  const pct = (c / total) * 100;
                  const tokens = getTierCssVars(tier.id);
                  const tierCopy = getTierCopy(tier.id, locale);
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      onClick={() => onDrillDown(sector.id, tier.id)}
                      style={{ width: `${pct}%`, backgroundColor: tokens.bar }}
                      className={`h-full border-r border-[var(--nw-surface)] transition-opacity last:border-r-0 hover:opacity-85 nw-pattern-${tier.pattern}`}
                      title={`${sector.code} · ${tier.code} (${tierCopy.label}): ${c}`}
                      aria-label={`${sector.code} ${tier.code}: ${c}`}
                    />
                  );
                })}
              </div>
            </div>

            {/* Clickable highest-exposed vs most-protected role pair */}
            <div className="mt-4 grid gap-2 border-t border-[var(--nw-divider)] pt-3.5 sm:grid-cols-2">
              {topExposed && (
                <button
                  type="button"
                  onClick={() => onSelectOccupation(topExposed.slug)}
                  className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/55 px-3 py-2 text-left text-xs transition-colors hover:border-[var(--nw-t5-border)] hover:bg-[var(--nw-t5-bg)]"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[var(--nw-t5-ink)]">
                      {messages.matrix.highest}
                    </div>
                    <div className="mt-0.5 truncate font-medium text-[var(--nw-ink)]">
                      {getLocalizedTitle(topExposed, locale, localePack)}
                    </div>
                  </div>
                  <span className="nw-mono shrink-0 font-bold text-[var(--nw-t5-ink)]">
                    {topExposed.metrics.consensusScore?.toFixed(1)}
                  </span>
                </button>
              )}

              {mostProtected && (
                <button
                  type="button"
                  onClick={() => onSelectOccupation(mostProtected.slug)}
                  className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/55 px-3 py-2 text-left text-xs transition-colors hover:border-[var(--nw-t1-border)] hover:bg-[var(--nw-t1-bg)]"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-semibold text-[var(--nw-t1-ink)]">
                      {messages.matrix.protected}
                    </div>
                    <div className="mt-0.5 truncate font-medium text-[var(--nw-ink)]">
                      {getLocalizedTitle(mostProtected, locale, localePack)}
                    </div>
                  </div>
                  <span className="nw-mono shrink-0 font-bold text-[var(--nw-t1-ink)]">
                    {mostProtected.metrics.consensusScore?.toFixed(1)}
                  </span>
                </button>
              )}
            </div>
          </article>
        );
      })}
    </div>
  );
}
