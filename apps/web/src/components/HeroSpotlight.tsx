/**
 * HeroSpotlight (SRP: focused modern studio opening with immediate search spotlight,
 * 1-click quick-lookup chips, live verified counts, and interactive 6-tier exposure spectrum bar).
 * Depends on: @nextwave/shared taxonomy, TierBadge, lucide-react, i18n/messages.ts.
 * Excludes: table pagination or network requests.
 */

import type { RefObject } from 'react';
import { Command, Search, X } from 'lucide-react';
import {
  EXPOSURE_TIERS,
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

const QUICK_CHIPS: Array<{ queryEn: string; queryZh: string; labelEn: string; labelZh: string }> = [
  { queryEn: 'Software Developer', queryZh: '软件', labelEn: 'Software Developer', labelZh: '软件工程' },
  { queryEn: 'Interpreter', queryZh: '翻译', labelEn: 'Interpreter', labelZh: '翻译 / 口译' },
  { queryEn: 'Financial Analyst', queryZh: '金融', labelEn: 'Financial Analyst', labelZh: '金融分析' },
  { queryEn: 'Registered Nurse', queryZh: '护士', labelEn: 'Registered Nurse', labelZh: '医疗护理' },
  { queryEn: 'Electrician', queryZh: '电工', labelEn: 'Electrician', labelZh: '电工维修' },
  { queryEn: 'AI Agent', queryZh: 'Agent', labelEn: 'AI Agent (T0)', labelZh: 'AI Agent (待提交)' }
];

const COMPACT_TIER_NAME: Record<ExposureTierId, { zh: string; en: string }> = {
  'core-displaced': { zh: '高度替代', en: 'Core Displaced' },
  'high-restructure': { zh: '深度重构', en: 'Restructure' },
  'hybrid-augmented': { zh: '人机协同', en: 'Augmented' },
  'low-exposure': { zh: '低暴露', en: 'Low Exposure' },
  irreplaceable: { zh: '不可替代', en: 'Irreplaceable' },
  unverified: { zh: '待提交', en: 'Unverified' }
};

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
  const zh = locale === 'zh-CN';
  const totalAll = summary?.totalOccupations ?? 1;

  return (
    <section className="nw-hero-backdrop border-b border-[var(--nw-divider)]">
      <div className="mx-auto max-w-[1360px] px-4 pt-6 pb-5 sm:px-6 sm:pt-8 sm:pb-6">
        <div className="mx-auto max-w-4xl text-center">
          <h1 className="nw-display nw-hero-title text-3xl text-[var(--nw-ink)] sm:text-4xl lg:text-[42px]">
            {messages.intro.headline}
          </h1>

          <p className="mx-auto mt-2.5 max-w-[64ch] text-[15px] leading-relaxed text-[var(--nw-ink-muted)] sm:text-base">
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
                placeholder={
                  zh
                    ? '搜索 2,555 个职业名称或国标码…'
                    : 'Search 2,555 occupations or code…'
                }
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
                    aria-label={zh ? '清空搜索' : 'Clear search'}
                  >
                    <X className="h-4 w-4" strokeWidth={1.8} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onOpenPalette}
                  className="hidden h-8 items-center gap-1 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2.5 text-xs font-medium text-[var(--nw-ink-muted)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)] sm:inline-flex"
                  title={zh ? '打开全局快捷面板 (⌘K)' : 'Open command palette (⌘K)'}
                >
                  <Command className="h-3 w-3" strokeWidth={1.8} />
                  <span className="nw-mono">K</span>
                </button>
              </div>
            </div>

            {/* 1-click sample lookup chips */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-xs">
              <span className="mr-0.5 text-[var(--nw-ink-subtle)]">
                {zh ? '快速查看：' : 'Try:'}
              </span>
              {QUICK_CHIPS.map((chip) => {
                const q = zh ? chip.queryZh : chip.queryEn;
                const active = searchValue.trim().toLowerCase() === q.toLowerCase();
                return (
                  <button
                    key={chip.queryEn}
                    type="button"
                    onClick={() => onSearchChange(active ? '' : q)}
                    className={`rounded-full border px-2.5 py-1 font-medium transition-colors ${
                      active
                        ? 'border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
                        : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
                    }`}
                  >
                    {zh ? chip.labelZh : chip.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Concise verified telemetry line — clean spacing with zero orphaned dots on narrow wrap */}
          {summary && (
            <div className="nw-tabular mt-3.5 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-[var(--nw-ink-muted)]">
              <span className="whitespace-nowrap">
                <strong className="font-semibold text-[var(--nw-ink)]">
                  {summary.totalOccupations.toLocaleString()}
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
                  {summary.multiSourceCount.toLocaleString()}
                </strong>{' '}
                {zh ? '多源交叉核验' : 'cross-checked'}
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
                {zh
                  ? 'AI 暴露光谱分布（点击任意分级筛选）'
                  : 'AI Exposure Spectrum — click any tier to filter'}
              </div>
              {activeTier && activeTier !== 'ALL' ? (
                <button
                  type="button"
                  onClick={() => onToggleTier('ALL')}
                  className="text-xs font-semibold text-[var(--nw-accent)] hover:underline"
                >
                  {zh ? '显示全部分级' : 'Show all tiers'}
                </button>
              ) : (
                <span className="text-xs text-[var(--nw-ink-subtle)]">
                  {zh
                    ? '0 = 不可替代 · 10 = 高度替代 · T0 = 待提交'
                    : '0 = Irreplaceable · 10 = Core Displaced · T0 = Unverified'}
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
                    title={`${tier.code} ${zh ? tier.label.zh : tier.label.en}: ${count.toLocaleString()} (${((count / totalAll) * 100).toFixed(1)}%)`}
                    aria-label={`${tier.code} ${zh ? tier.label.zh : tier.label.en}: ${count}`}
                    aria-pressed={isSelected}
                  />
                );
              })}
            </div>

            {/* 2-line interactive tier filter tiles — zero text truncation at every breakpoint */}
            <div className="mt-2.5 grid grid-cols-2 gap-1.5 sm:grid-cols-3 lg:grid-cols-6">
              {EXPOSURE_TIERS.map((tier) => {
                const count = summary.tierCounts[tier.id] ?? 0;
                const pct = ((count / totalAll) * 100).toFixed(1);
                const tokens = getTierCssVars(tier.id);
                const isSelected = activeTier === tier.id;
                const isUnverified = tier.id === 'unverified';
                const compactName = COMPACT_TIER_NAME[tier.id];

                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() => onToggleTier(isSelected ? 'ALL' : tier.id)}
                    aria-pressed={isSelected}
                    style={
                      isSelected
                        ? {
                            backgroundColor: tokens.bg,
                            borderColor: tokens.border
                          }
                        : undefined
                    }
                    className={`flex flex-col gap-0.5 rounded-xl border px-3 py-2 text-left text-xs transition-all ${
                      isSelected
                        ? isUnverified
                          ? 'border-dashed shadow-xs'
                          : 'shadow-xs'
                        : 'border-transparent bg-[var(--nw-surface-muted)]/60 hover:border-[var(--nw-border)] hover:bg-[var(--nw-surface-muted)]'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 shrink-0 rounded-[2px] nw-pattern-${tier.pattern}`}
                        style={{ backgroundColor: tokens.bar }}
                      />
                      <span className="nw-mono font-semibold" style={{ color: tokens.ink }}>
                        {tier.code}
                      </span>
                      <span className="font-semibold text-[var(--nw-ink)] whitespace-nowrap">
                        {zh ? compactName.zh : compactName.en}
                      </span>
                    </span>
                    <span className="nw-tabular pl-4 text-[11.5px] text-[var(--nw-ink-muted)]">
                      <strong className="font-semibold text-[var(--nw-ink-secondary)]">
                        {count.toLocaleString()}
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
