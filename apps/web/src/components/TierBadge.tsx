/**
 * TierBadge & ConsensusWhisker (SRP: accessible non-color-only risk tier indicator and calibrated 0–10 multi-source spread bar).
 * Uses dual-theme CSS variables (--nw-t5..t0-*) and 8-locale taxonomy labels.
 * Depends on: @nextwave/shared taxonomy definitions, i18n/messages.ts.
 * Excludes: API calls or filter mutations.
 */

import { getTierCopy, TIER_MAP, type ExposureTierId, type Locale } from '@nextwave/shared';
import { formatTemplateString } from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';

export interface TierThemeTokens {
  ink: string;
  bar: string;
  bg: string;
  border: string;
}

const TIER_TOKEN_KEY: Record<ExposureTierId, 't5' | 't4' | 't3' | 't2' | 't1' | 't0'> = {
  'core-displaced': 't5',
  'high-restructure': 't4',
  'hybrid-augmented': 't3',
  'low-exposure': 't2',
  irreplaceable: 't1',
  unverified: 't0'
};

export function getTierCssVars(tierId: ExposureTierId): TierThemeTokens {
  const k = TIER_TOKEN_KEY[tierId];
  return {
    ink: `var(--nw-${k}-ink)`,
    bar: `var(--nw-${k}-bar)`,
    bg: `var(--nw-${k}-bg)`,
    border: `var(--nw-${k}-border)`
  };
}

interface TierBadgeProps {
  tierId: ExposureTierId;
  score: number | null;
  locale: Locale;
  compact?: boolean;
}

export function TierBadge({ tierId, score, locale, compact = false }: TierBadgeProps) {
  const tier = TIER_MAP[tierId];
  const tokens = getTierCssVars(tierId);
  const copy = getTierCopy(tierId, locale);
  const isUnverified = tierId === 'unverified';

  return (
    <span
      className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium leading-none whitespace-nowrap"
      style={{
        backgroundColor: tokens.bg,
        color: tokens.ink,
        border: `1px ${isUnverified ? 'dashed' : 'solid'} ${tokens.border}`
      }}
      title={`${tier.code} · ${copy.label} (${tier.scoreRangeLabel})`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-2.5 w-2.5 shrink-0 rounded-[2px] nw-pattern-${tier.pattern}`}
        style={{ backgroundColor: tokens.bar }}
      />
      <span className="nw-mono font-semibold">{tier.code}</span>
      {!compact && <span className="max-w-[116px] truncate">{copy.compactLabel}</span>}
      <span className="nw-mono font-semibold">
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
  messages: UiMessages;
}

export function ConsensusWhisker({
  consensusScore,
  scoreMin,
  scoreMax,
  tierId,
  citationCount,
  messages
}: ConsensusWhiskerProps) {
  const tokens = getTierCssVars(tierId);

  if (consensusScore === null) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="h-2 w-24 rounded-full border border-dashed border-[var(--nw-border-strong)] bg-[var(--nw-surface-muted)]" />
        <span className="nw-mono text-xs text-[var(--nw-ink-subtle)]">
          {messages.workbench.notAvailable}
        </span>
      </div>
    );
  }

  const minPct = Math.max(0, Math.min(100, ((scoreMin ?? consensusScore) / 10) * 100));
  const maxPct = Math.max(0, Math.min(100, ((scoreMax ?? consensusScore) / 10) * 100));
  const meanPct = Math.max(0, Math.min(100, (consensusScore / 10) * 100));
  const hasSpread =
    citationCount >= 2 && scoreMin !== null && scoreMax !== null && scoreMax > scoreMin;

  const ariaText = hasSpread
    ? formatTemplateString(messages.workbench.scoreAriaRange, {
        score: consensusScore.toFixed(1),
        min: scoreMin!.toFixed(1),
        max: scoreMax!.toFixed(1)
      })
    : formatTemplateString(messages.workbench.scoreAriaSingle, {
        score: consensusScore.toFixed(1)
      });

  return (
    <div className="flex items-center gap-2.5">
      <div className="relative h-4 w-24 shrink-0" aria-label={ariaText}>
        {/* Calibrated 0..10 ruler track */}
        <div className="absolute top-1/2 right-0 left-0 h-[3px] -translate-y-1/2 rounded-full bg-[var(--nw-surface-muted)]" />
        <div className="absolute top-1 bottom-1 left-0 w-px bg-[var(--nw-border-strong)]" />
        <div className="absolute top-1 bottom-1 left-1/2 w-px bg-[var(--nw-border-strong)]" />
        <div className="absolute top-1 bottom-1 right-0 w-px bg-[var(--nw-border-strong)]" />

        {/* Multi-source range whisker */}
        {hasSpread && (
          <div
            className="absolute top-1/2 h-2 -translate-y-1/2 rounded-full opacity-35"
            style={{
              left: `${minPct}%`,
              width: `${Math.max(5, maxPct - minPct)}%`,
              backgroundColor: tokens.bar
            }}
          />
        )}

        {/* Consensus marker */}
        <div
          className="absolute top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full ring-2 ring-[var(--nw-surface)]"
          style={{
            left: `${meanPct}%`,
            backgroundColor: tokens.bar
          }}
        />
      </div>
      <span className="nw-mono text-xs text-[var(--nw-ink-muted)] whitespace-nowrap">
        {hasSpread ? `${scoreMin!.toFixed(1)}–${scoreMax!.toFixed(1)}` : consensusScore.toFixed(1)}
      </span>
    </div>
  );
}
