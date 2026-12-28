/**
 * SpectrumMatrixView (SRP: 12-sector × 6-tier structural breakdown matrix with representative displaced vs irreplaceable roles).
 * Depends on: @nextwave/shared taxonomy & types, TierBadge.
 * Excludes: network fetching and drawer state.
 */

import { ArrowRight } from 'lucide-react';
import {
  EXPOSURE_TIERS,
  SECTORS,
  type ExposureTierId,
  type Locale,
  type OccupationRecord,
  type SectorId
} from '@nextwave/shared';

interface SpectrumMatrixViewProps {
  records: OccupationRecord[];
  loading: boolean;
  locale: Locale;
  onDrillDown: (sectorId: SectorId, tier?: ExposureTierId) => void;
  onSelectOccupation: (slug: string) => void;
}

export function SpectrumMatrixView({
  records,
  loading,
  locale,
  onDrillDown,
  onSelectOccupation
}: SpectrumMatrixViewProps) {
  if (loading) {
    return (
      <div className="grid gap-3 px-4 py-6 sm:px-6 md:grid-cols-2">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div key={idx} className="h-36 rounded border border-[#e2dac7] bg-[#fffdf7] p-4 animate-pulse" />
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
    <div className="px-4 pb-10 sm:px-6">
      <div className="divide-y divide-[#e2dac7]">
        {grouped.map(({ sector, total, avg, counts, topExposed, mostProtected }) => (
          <div key={sector.id} className="py-6 transition-colors">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onDrillDown(sector.id)}
                className="group inline-flex items-center gap-2 text-left"
              >
                <span className="nw-mono text-[13px] font-semibold text-[#756a59]">
                  {sector.code}
                </span>
                <span className="nw-serif text-lg text-[#26211a] group-hover:text-[#1c5c40]">
                  {locale === 'zh-CN' ? sector.label.zh : sector.label.en}
                </span>
                <span className="nw-tabular text-[13px] text-[#756a59]">({total})</span>
                <ArrowRight
                  className="h-3.5 w-3.5 text-[#9a8d74] transition-transform group-hover:translate-x-0.5 group-hover:text-[#1c5c40]"
                  strokeWidth={1.75}
                />
              </button>

              <div className="flex items-center gap-3 text-sm">
                <span className="text-[#655c4e]">
                  {locale === 'zh-CN' ? '均分' : 'Mean'}{' '}
                  <strong className="nw-mono text-[#26211a]">
                    {avg !== null ? `${avg.toFixed(1)}/10` : 'N/A'}
                  </strong>
                </span>
                <span className="nw-mono text-[13px] text-[#b92b27]">
                  T5+T4: {counts['core-displaced'] + counts['high-restructure']}
                </span>
                <span className="nw-mono text-[13px] text-[#164661]">
                  T1+T2: {counts.irreplaceable + counts['low-exposure']}
                </span>
              </div>
            </div>

            {/* Proportional 6-tier breakdown bar */}
            <div className="mt-2.5 flex h-3 w-full overflow-hidden rounded-[2px] border border-[#e2dac7] bg-[#f3eee1]">
              {EXPOSURE_TIERS.map((tier) => {
                const c = counts[tier.id];
                if (c === 0) return null;
                const pct = (c / total) * 100;
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onDrillDown(sector.id, tier.id)}
                    style={{ width: `${pct}%`, backgroundColor: tier.inkHex }}
                    className={`h-full border-r border-white/60 last:border-r-0 hover:opacity-85 nw-pattern-${tier.pattern}`}
                    title={`${sector.code} · ${tier.code} (${locale === 'zh-CN' ? tier.label.zh : tier.label.en}): ${c}`}
                  />
                );
              })}
            </div>

            {/* Representative highest-exposed vs most-irreplaceable roles in this sector */}
            <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#655c4e]">
              {topExposed && (
                <button
                  type="button"
                  onClick={() => onSelectOccupation(topExposed.slug)}
                  className="inline-flex items-center gap-1.5 hover:text-[#b92b27] hover:underline"
                >
                  <span className="font-semibold text-[#b92b27]">
                    {locale === 'zh-CN' ? '最高暴露：' : 'Highest:'}
                  </span>
                  <span className="nw-mono rounded bg-[#f3eee1] px-1 py-0.5 text-[12px] font-medium text-[#4d463b]">
                    {topExposed.region}
                  </span>
                  <span className="truncate max-w-[260px]">
                    {locale === 'zh-CN' ? topExposed.titleZh : topExposed.titleEn}
                  </span>
                  <span className="nw-mono font-semibold text-[#b92b27]">
                    {topExposed.metrics.consensusScore?.toFixed(1)}
                  </span>
                </button>
              )}

              {mostProtected && (
                <button
                  type="button"
                  onClick={() => onSelectOccupation(mostProtected.slug)}
                  className="inline-flex items-center gap-1.5 hover:text-[#164661] hover:underline"
                >
                  <span className="font-semibold text-[#164661]">
                    {locale === 'zh-CN' ? '最难替代：' : 'Most Protected:'}
                  </span>
                  <span className="nw-mono rounded bg-[#f3eee1] px-1 py-0.5 text-[12px] font-medium text-[#4d463b]">
                    {mostProtected.region}
                  </span>
                  <span className="truncate max-w-[260px]">
                    {locale === 'zh-CN' ? mostProtected.titleZh : mostProtected.titleEn}
                  </span>
                  <span className="nw-mono font-semibold text-[#164661]">
                    {mostProtected.metrics.consensusScore?.toFixed(1)}
                  </span>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
