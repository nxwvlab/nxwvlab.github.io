/**
 * HeroSpotlight (SRP: focused modern studio opening with immediate search spotlight,
 * 1-click localized quick-lookup chips, live verified counts, and interactive 6-tier spectrum bar;
 * vertical block rhythm is stabilized across all 8 languages to prevent layout reflow on language switch).
 * Depends on: @nextwave/shared taxonomy, TierBadge, lucide-react, i18n/messages.ts.
 * Excludes: table pagination or network requests.
 */

import type { RefObject } from 'react';
import { Command, Search, X } from 'lucide-react';
import {
  EXPOSURE_TIERS,
  getTierCopy,
  type DatasetSummary,
  type ExposureTierId,
  type Locale
} from '@nextwave/shared';
import type { UiMessages } from '../i18n/messages.js';
import { getTierCssVars } from './TierBadge.js';

interface HeroSpotlightProps {
  summary: DatasetSummary | null;
  searchValue: string;
  onSearchChange: (q: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  onOpenPalette: () => void;
  activeTier: ExposureTierId | 'ALL' | undefined;
  onToggleTier: (tier: ExposureTierId | 'ALL') => void;
  locale: Locale;
  messages: UiMessages;
}

export function HeroSpotlight({
  summary,
  searchValue,
  onSearchChange,
  searchInputRef,
  onOpenPalette,
  activeTier,
  onToggleTier,
  locale,
  messages
}: HeroSpotlightProps) {
  const totalAll = summary?.totalOccupations ?? 1;

  return (
    <section className="nw-hero-backdrop border-b border-[var(--nw-divider)]">
      <div className="mx-auto max-w-[1360px] px-4 pt-6 pb-5 sm:px-6 sm:pt-8 sm:pb-6">
        <div className="mx-auto max-w-4xl text-center">
          {/* Stabilized min-block-size prevents vertical jump between 1-line CJK and 2-line European headlines */}
          <h1 className="nw-display nw-hero-title flex min-h-[2.3em] items-center justify-center text-[28px] leading-[1.15] text-[var(--nw-ink)] sm:min-h-[1.25em] sm:text-[34px] lg:text-[38px]">
            {messages.intro.headline}
          </h1>

          <p className="mx-auto mt-2.5 min-h-[3.2em] max-w-[66ch] text-[15px] leading-[1.6] text-[var(--nw-ink-muted)]">
            {messages.intro.lede}
          </p>

          {/* Spotlight search bar */}
          <div className="mt-4">
            <div className="relative mx-auto max-w-2xl">
              <Search
                className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 text-[var(--nw-ink-subtle)]"
                strokeWidth={1.85}
              />
              <input
                ref={searchInputRef}
                type="search"
                value={searchValue}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder={messages.intro.searchPlaceholderShort}
                aria-label={messages.nav.searchPlaceholder}
                className={`h-12 w-full rounded-2xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] pl-11 text-[15px] text-[var(--nw-ink)] shadow-[var(--nw-card-shadow)] placeholder:text-[var(--nw-ink-subtle)] transition-all focus:border-[var(--nw-accent)] focus:ring-4 focus:ring-[var(--nw-accent-soft)] focus:outline-none sm:h-[52px] sm:pr-24 ${
                  searchValue ? 'pr-12' : 'pr-4'
                }`}
              />
              <div className="absolute top-1/2 right-2.5 flex -translate-y-1/2 items-center gap-1.5">
                {searchValue && (
                  <button
                    type="button"
                    onClick={() => onSearchChange('')}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-xl text-[var(--nw-ink-muted)] hover:bg-[var(--nw-surface-muted)] hover:text-[var(--nw-ink)]"
                    aria-label={messages.intro.clearSearch}
                  >
                    <X className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenPalette}
                  className="hidden h-8 items-center gap-1 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2.5 text-xs font-medium text-[var(--nw-ink-muted)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)] sm:inline-flex"
                  title={messages.intro.openPaletteTitle}
                >
                  <Command className="h-3 w-3" strokeWidth={1.8} />
                  <span className="nw-mono">K</span>
                </button>
              </div>
            </div>

            {/* 1-click localized sample lookup chips — single-row scroll on mobile, fixed min-h on desktop */}
            <div className="mt-3 flex min-h-[30px] flex-wrap items-center justify-center gap-1.5 text-xs">
              <span className="mr-0.5 text-[var(--nw-ink-subtle)]">
                {messages.intro.tryLabel}
              </span>
              {messages.intro.quickChips.map((chip) => {
                const active = searchValue.trim().toLowerCase() === chip.query.toLowerCase();
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => onSearchChange(active ? '' : chip.query)}
                    className={`whitespace-nowrap rounded-full border px-2.5 py-1 font-medium transition-colors ${
                      active
                        ? 'border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
                        : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Concise verified telemetry line */}
          {summary && (
            <div className="nw-tabular mt-3.5 flex min-h-[18px] flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[var(--nw-ink-muted)]">
              <span className="whitespace-nowrap">
                <strong className="font-semibold text-[var(--nw-ink)]">
                  {summary.totalOccupations.toLocaleString(locale)}
                </strong>{' '}
                {messages.intro.latestOccupations}
              </span>
              <span className="whitespace-nowrap">
                <strong className="font-semibold text-[var(--nw-ink)]">
                  {summary.sources.length}
                </strong>{' '}
                {messages.intro.latestSources}
              </span>
              <span className="whitespace-nowrap">
                <strong className="font-semibold text-[var(--nw-ink)]">
                  {summary.multiSourceCount.toLocaleString(locale)}
                </strong>{' '}
                {messages.intro.latestCrossChecked}
              </span>
              <span className="nw-mono whitespace-nowrap text-[var(--nw-ink-subtle)]">
                v{summary.version}
                {summary.generatedAt ? ` (${summary.generatedAt.slice(0, 10)})` : ''}
              </span>
            </div>
          )}
        </div>

        {/* Interactive 6-Tier Exposure Spectrum Card */}
        {summary && (
          <div className="nw-card mt-5 rounded-2xl p-3.5 sm:p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
              <div className="text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.intro.spectrumHeading}
              </div>
              {activeTier && activeTier !== 'ALL' ? (
                <button
                  type="button"
                  onClick={() => onToggleTier('ALL')}
                  className="text-xs font-semibold text-[var(--nw-accent)] hover:underline"
                >
                  {messages.intro.showAllTiers}
                </button>
              ) : (
                <span className="text-xs text-[var(--nw-ink-subtle)]">
                  {messages.intro.spectrumLegend}
                </span>
              )}
            </div>

            {/* Proportional 6-tier bar — geometric patterns + color */}
            <div
              className="flex h-3 w-full overflow-hidden rounded-full bg-[var(--nw-surface-muted)]"
              role="group"
              aria-label={messages.rail.tiersHeading}
            >
              {EXPOSURE_TIERS.map((tier) => {
                const count = summary.tierCounts[tier.id] ?? 0;
                const pct = Math.max(count > 0 ? 1.5 : 0, (count / totalAll) * 100);
                const tokens = getTierCssVars(tier.id);
                const copy = getTierCopy(tier.id, locale);
                const isSelected = activeTier === tier.id;
                const isDimmed = activeTier && activeTier !== 'ALL' && !isSelected;

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onToggleTier(isSelected ? 'ALL' : tier.id)}
                    style={{
                      width: `${pct}%`,
                      backgroundColor: tokens.bar,
                      opacity: isDimmed ? 0.24 : 1
                    }}
                    className={`h-full border-r-2 border-[var(--nw-surface)] transition-all duration-150 last:border-r-0 hover:opacity-100 nw-pattern-${tier.pattern}`}
                    title={`${tier.code} ${copy.label}: ${count.toLocaleString(locale)} (${((count / totalAll) * 100).toFixed(1)}%)`}
                    aria-label={`${tier.code} ${copy.label}: ${count}`}
                    aria-pressed={isSelected}
                  />
                );
              })}
            </div>

            {/* 2-line interactive tier filter tiles — locked single-line title + count to prevent wrap shift */}
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
              {EXPOSURE_TIERS.map((tier) => {
                const count = summary.tierCounts[tier.id] ?? 0;
                const pct = ((count / totalAll) * 100).toFixed(1);
                const tokens = getTierCssVars(tier.id);
                const copy = getTierCopy(tier.id, locale);
                const isSelected = activeTier === tier.id;
                const isUnverified = tier.id === 'unverified';

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onToggleTier(isSelected ? 'ALL' : tier.id)}
                    aria-pressed={isSelected}
                    title={`${tier.code} ${copy.label} — ${copy.description}`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: tokens.bg,
                            borderColor: tokens.border
                          }
                        : undefined
                    }
                    className={`flex min-w-0 flex-col gap-0.5 rounded-xl border px-3 py-2 text-left text-xs transition-colors ${
                      isSelected
                        ? isUnverified
                          ? 'border-dashed shadow-xs'
                          : 'shadow-xs'
                        : 'border-transparent bg-[var(--nw-surface-muted)]/60 hover:border-[var(--nw-border)] hover:bg-[var(--nw-surface-muted)]'
                    }`}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-[2px] nw-pattern-${tier.pattern}`}
                        style={{ backgroundColor: tokens.bar }}
                      />
                      <span className="nw-mono shrink-0 font-semibold" style={{ color: tokens.ink }}>
                        {tier.code}
                      </span>
                      <span className="truncate font-semibold text-[var(--nw-ink)]">
                        {copy.compactLabel}
                      </span>
                    </span>
                    <span className="nw-tabular pl-4 text-[11.5px] text-[var(--nw-ink-muted)]">
                      <strong className="font-semibold text-[var(--nw-ink-secondary)]">
                        {count.toLocaleString(locale)}
                      </strong>{' '}
                      <span className="text-[var(--nw-ink-subtle)]">({pct}%)</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
