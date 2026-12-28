/**
 * TierBadge & ConsensusWhisker (SRP: accessible non-color-only risk tier indicator and multi-source spread bar).
 * Depends on: @nextwave/shared taxonomy definitions.
 * Excludes: API calls or filter mutations.
 */

import { TIER_MAP, type ExposureTierId, type Locale } from '@nextwave/shared';

interface TierBadgeProps {
  tierId: ExposureTierId;
  score: number | null;
  locale: Locale;
  compact?: boolean;
}

export function TierBadge({ tierId, score, locale, compact = false }: TierBadgeProps) {
  const tier = TIER_MAP[tierId];
  const label = locale === 'zh-CN' ? tier.label.zh : tier.label.en;
  const isUnverified = tierId === 'unverified';

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[13px] font-medium leading-tight whitespace-nowrap"
      style={{
        backgroundColor: tier.tintHex,
        color: tier.inkHex,
        border: `1px ${isUnverified ? 'dashed' : 'solid'} ${tier.borderHex}`
      }}
      title={`${tier.code} · ${label} (${tier.scoreRangeLabel})`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] nw-pattern-${tier.pattern}`}
        style={{ backgroundColor: tier.inkHex }}
      />
      <span className="nw-mono font-semibold">{tier.code}</span>
      {!compact && <span>{label}</span>}
      <span className="nw-mono font-semibold opacity-90">
        {score !== null ? score.toFixed(1) : '—'}
      </span>
    </span>
  );
}

interface ConsensusWhiskerProps {
  consensusScore: number | null;
  scoreMin: number | null;
  scoreMax: number | null;
  tierId: ExposureTierId;
  citationCount: number;
}

export function ConsensusWhisker({
  consensusScore,
  scoreMin,
  scoreMax,
  tierId,
  citationCount
}: ConsensusWhiskerProps) {
  const tier = TIER_MAP[tierId];
  if (consensusScore === null) {
    return (
      <div className="flex items-center gap-2">
        <div className="h-2 w-24 rounded-full border border-dashed border-[#bfb193] bg-[#f6f1e6]" />
        <span className="text-[13px] text-[#756a59]">N/A</span>
      </div>
    );
  }

  const minPct = Math.max(0, Math.min(100, ((scoreMin ?? consensusScore) / 10) * 100));
  const maxPct = Math.max(0, Math.min(100, ((scoreMax ?? consensusScore) / 10) * 100));
  const meanPct = Math.max(0, Math.min(100, (consensusScore / 10) * 100));
  const hasSpread = citationCount >= 2 && scoreMin !== null && scoreMax !== null && scoreMax > scoreMin;

  return (
    <div className="flex items-center gap-2">
      <div
        className="relative h-4 w-24 shrink-0"
        aria-label={`Score ${consensusScore.toFixed(1)} out of 10${hasSpread ? `, range ${scoreMin.toFixed(1)} to ${scoreMax.toFixed(1)}` : ''}`}
      >
        {/* Calibrated 0..10 ruler track */}
        <div className="absolute top-1/2 left-0 right-0 h-[2px] -translate-y-1/2 bg-[#e6ddc9]" />
        <div className="absolute top-1 bottom-1 left-0 w-px bg-[#cabda0]" />
        <div className="absolute top-1 bottom-1 left-1/2 w-px bg-[#cabda0]" />
        <div className="absolute top-1 bottom-1 right-0 w-px bg-[#cabda0]" />

        {/* Multi-source range whisker */}
        {hasSpread && (
          <div
            className="absolute top-1/2 h-1.5 -translate-y-1/2 rounded-full opacity-40"
            style={{
              left: `${minPct}%`,
              width: `${Math.max(4, maxPct - minPct)}%`,
              backgroundColor: tier.inkHex
            }}
          />
        )}

        {/* Consensus point */}
        <div
          className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white"
          style={{
            left: `${meanPct}%`,
            backgroundColor: tier.inkHex
          }}
        />
      </div>
      <span className="nw-tabular text-[13px] text-[#655c4e] whitespace-nowrap">
        {hasSpread ? `${scoreMin!.toFixed(1)}–${scoreMax!.toFixed(1)}` : consensusScore.toFixed(1)}
      </span>
    </div>
  );
}
