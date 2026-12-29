/**
 * CommandPalette (SRP: Cmd/Ctrl+K native <dialog> quick launcher for instant search across all 2,555 occupations
 * plus fast view/filter/theme switching).
 * Depends on: hooks/useTopLayerDialog.ts, @nextwave/shared, TierBadge, lucide-react.
 * Excludes: direct URL synchronization or API writes.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Code2,
  CornerDownLeft,
  Grid2x2,
  PlusCircle,
  Rss,
  Search,
  ShieldCheck,
  Sparkles,
  SunMoon,
  X
} from 'lucide-react';
import { SECTOR_MAP, type ExposureTierId, type Locale, type OccupationRecord } from '@nextwave/shared';
import type { ExplorerDisplayMode, WorkspaceTab } from '../hooks/useWorkbenchUrlState.js';
import { useTopLayerDialog } from '../hooks/useTopLayerDialog.js';
import { getDisplayTitle } from '../lib/formatOccupationTitle.js';
import { TierBadge } from './TierBadge.js';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  allOccupations: OccupationRecord[];
  loadingIndex: boolean;
  locale: Locale;
  onSelectOccupation: (slug: string) => void;
  onJumpTab: (tab: WorkspaceTab) => void;
  onJumpFilter: (patch: { tier?: ExposureTierId | 'ALL'; onlyMultiSource?: boolean; onlyUnverified?: boolean; displayMode?: ExplorerDisplayMode }) => void;
  onToggleTheme: () => void;
  onToggleLocale: () => void;
}

const FEATURED_SLUGS = [
  'us-27-3091-interpreters-and-translators',
  'us-software-developers-software-developers',
  'us-financial-analysts-financial-analysts',
  'us-29-1141-registered-nurses',
  'us-47-2111-electricians',
  'global-emerging-ai-agent-orchestrator'
];

type PaletteItem =
  | { kind: 'occupation'; id: string; occ: OccupationRecord }
  | { kind: 'action'; id: string; label: string; hint: string; icon: React.ReactNode; run: () => void };

export function CommandPalette({
  open,
  onClose,
  allOccupations,
  loadingIndex,
  locale,
  onSelectOccupation,
  onJumpTab,
  onJumpFilter,
  onToggleTheme,
  onToggleLocale
}: CommandPaletteProps) {
  const { dialogRef, requestAnimatedClose } = useTopLayerDialog(open, onClose);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [term, setTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const zh = locale === 'zh-CN';

  useEffect(() => {
    if (open) {
      setTerm('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const quickActions = useMemo<PaletteItem[]>(
    () => [
      {
        kind: 'action',
        id: 'act-t5',
        label: zh ? '筛选：T5 高度替代职业' : 'Filter: T5 Core Displaced roles',
        hint: '8.0–10.0',
        icon: <Sparkles className="h-4 w-4 text-[var(--nw-t5-ink)]" strokeWidth={1.75} />,
        run: () => onJumpFilter({ tier: 'core-displaced', displayMode: 'ledger' })
      },
      {
        kind: 'action',
        id: 'act-t1',
        label: zh ? '筛选：T1 几乎不可替代职业' : 'Filter: T1 Irreplaceable Craft roles',
        hint: '0.0–1.9',
        icon: <ShieldCheck className="h-4 w-4 text-[var(--nw-t1-ink)]" strokeWidth={1.75} />,
        run: () => onJumpFilter({ tier: 'irreplaceable', displayMode: 'ledger' })
      },
      {
        kind: 'action',
        id: 'act-matrix',
        label: zh ? '查看：12 大行业暴露矩阵' : 'Switch to 12-Sector Bento Matrix',
        hint: zh ? '行业总览' : 'Sectors',
        icon: <Grid2x2 className="h-4 w-4 text-[var(--nw-accent)]" strokeWidth={1.75} />,
        run: () => onJumpFilter({ displayMode: 'matrix' })
      },
      {
        kind: 'action',
        id: 'act-submit',
        label: zh ? '前往：提交可验证证据 / 新职业' : 'Open: Submit Verifiable Evidence',
        hint: zh ? '社区贡献' : 'Contribute',
        icon: <PlusCircle className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onJumpTab('submit')
      },
      {
        kind: 'action',
        id: 'act-subscribe',
        label: zh ? '前往：RSS / Atom / Webhook 订阅' : 'Open: RSS / Atom / Webhook Subscriptions',
        hint: 'Feeds',
        icon: <Rss className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onJumpTab('subscribe')
      },
      {
        kind: 'action',
        id: 'act-api',
        label: zh ? '前往：Open API 在线试调与导出' : 'Open: Open API Playground & Exports',
        hint: 'JSON / CSV',
        icon: <Code2 className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onJumpTab('api')
      },
      {
        kind: 'action',
        id: 'act-theme',
        label: zh ? '切换浅色 / 深色主题' : 'Toggle Light / Dark Theme',
        hint: zh ? '外观' : 'Theme',
        icon: <SunMoon className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: onToggleTheme
      },
      {
        kind: 'action',
        id: 'act-lang',
        label: zh ? 'Switch interface to English' : '切换界面为简体中文',
        hint: zh ? 'EN' : '中文',
        icon: <ArrowRight className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: onToggleLocale
      }
    ],
    [zh, onJumpFilter, onJumpTab, onToggleTheme, onToggleLocale]
  );

  const matchedOccupations = useMemo(() => {
    const q = term.trim().toLowerCase();
    if (!q) {
      const bySlug = new Map(allOccupations.map((o) => [o.slug, o]));
      const curated = FEATURED_SLUGS.map((s) => bySlug.get(s)).filter(Boolean) as OccupationRecord[];
      if (curated.length >= 4) return curated;
      return allOccupations.slice(0, 6);
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    const scored: Array<{ occ: OccupationRecord; weight: number }> = [];

    for (const occ of allOccupations) {
      const zhTitle = occ.titleZh.toLowerCase();
      const enTitle = occ.titleEn.toLowerCase();
      const code = occ.code.toLowerCase();
      const hay = `${zhTitle} ${enTitle} ${code} ${occ.subCategoryZh.toLowerCase()} ${occ.subCategoryEn.toLowerCase()}`;
      if (!tokens.every((t) => hay.includes(t))) continue;

      let weight = 0;
      if (zhTitle === q || enTitle === q || code === q) weight += 100;
      else if (zhTitle.startsWith(q) || enTitle.startsWith(q) || code.startsWith(q)) weight += 50;
      else if (zhTitle.includes(q) || enTitle.includes(q)) weight += 25;
      else weight += 10;
      weight += occ.citations.length * 2;
      scored.push({ occ, weight });
    }

    scored.sort((a, b) => b.weight - a.weight);
    return scored.slice(0, 10).map((s) => s.occ);
  }, [allOccupations, term]);

  const items = useMemo<PaletteItem[]>(() => {
    const occItems: PaletteItem[] = matchedOccupations.map((occ) => ({
      kind: 'occupation',
      id: `occ-${occ.slug}`,
      occ
    }));

    if (term.trim()) {
      const q = term.trim().toLowerCase();
      const matchingActions = quickActions.filter(
        (a) => a.kind === 'action' && (a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q))
      );
      return [...occItems, ...matchingActions];
    }

    return [...occItems, ...quickActions];
  }, [matchedOccupations, quickActions, term]);

  useEffect(() => {
    setActiveIndex(0);
  }, [term, items.length]);

  const executeItem = (item: PaletteItem) => {
    void requestAnimatedClose();
    if (item.kind === 'occupation') {
      onSelectOccupation(item.occ.slug);
    } else {
      item.run();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i + 1) % items.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((i) => (items.length ? (i - 1 + items.length) % items.length : 0));
    } else if (e.key === 'Enter' && items[activeIndex]) {
      e.preventDefault();
      executeItem(items[activeIndex]);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-label={zh ? '快捷命令与职业搜索' : 'Quick command and occupation search'}
      className="nw-dialog-palette"
      onKeyDown={handleKeyDown}
    >
      {/* Top search input */}
      <div className="flex items-center gap-3 border-b border-[var(--nw-border)] px-4 py-3.5">
        <Search className="h-4.5 w-4.5 shrink-0 text-[var(--nw-ink-muted)]" strokeWidth={1.8} />
        <input
          ref={inputRef}
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder={
            zh
              ? '输入任意职业名称、国标码、SOC 编码，或跳转命令…'
              : 'Search any of 2,555 occupations, GB/SOC codes, or commands…'
          }
          aria-label={zh ? '搜索职业或命令' : 'Search occupations or commands'}
          className="w-full bg-transparent text-[15px] text-[var(--nw-ink)] placeholder:text-[var(--nw-ink-subtle)] focus:outline-none"
        />
        {term && (
          <button
            type="button"
            onClick={() => setTerm('')}
            className="rounded-lg p-1 text-[var(--nw-ink-muted)] hover:bg-[var(--nw-surface-muted)] hover:text-[var(--nw-ink)]"
            aria-label={zh ? '清空输入' : 'Clear search'}
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}
        <button
          type="button"
          onClick={() => void requestAnimatedClose()}
          className="nw-mono rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2 py-1 text-[11px] font-medium text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]"
        >
          ESC
        </button>
      </div>

      {/* Results list */}
      <div className="flex-1 overflow-y-auto p-2">
        {loadingIndex && allOccupations.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-[var(--nw-ink-muted)]">
            {zh ? '正在加载职业索引…' : 'Loading occupation index…'}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-[var(--nw-ink-muted)]">
            {zh ? `未找到匹配 “${term}” 的职业或命令` : `No occupations or commands matching “${term}”`}
          </div>
        ) : (
          <div className="space-y-0.5" role="listbox">
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              if (item.kind === 'occupation') {
                const { occ } = item;
                const sec = SECTOR_MAP[occ.sectorId];
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={() => executeItem(item)}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                      selected ? 'bg-[var(--nw-accent-soft)]' : 'hover:bg-[var(--nw-surface-hover)]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="nw-mono rounded bg-[var(--nw-surface-muted)] px-1.5 py-0.5 text-[11px] font-semibold text-[var(--nw-ink-muted)]">
                          {occ.region}
                        </span>
                        <span className="truncate text-sm font-semibold text-[var(--nw-ink)]">
                          {getDisplayTitle(occ, locale)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--nw-ink-muted)]">
                        <span className="nw-mono">{occ.code}</span>
                        <span>·</span>
                        <span className="truncate">{zh ? sec.label.zh : sec.label.en}</span>
                      </div>
                    </div>
                    <TierBadge
                      tierId={occ.tier}
                      score={occ.metrics.consensusScore}
                      locale={locale}
                      compact
                    />
                  </button>
                );
              }

              return (
                <button
                  key={item.id}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => executeItem(item)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    selected ? 'bg-[var(--nw-accent-soft)]' : 'hover:bg-[var(--nw-surface-hover)]'
                  }`}
                >
                  <span className="flex min-w-0 items-center gap-2.5 text-sm font-medium text-[var(--nw-ink)]">
                    {item.icon}
                    <span className="truncate">{item.label}</span>
                  </span>
                  <span className="nw-mono shrink-0 text-xs text-[var(--nw-ink-muted)]">{item.hint}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Footer keyboard hints */}
      <div className="flex items-center justify-between border-t border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-4 py-2 text-xs text-[var(--nw-ink-muted)]">
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center gap-1">
            <kbd className="nw-mono rounded border border-[var(--nw-border)] bg-[var(--nw-surface)] px-1.5 py-0.5 text-[11px]">↑↓</kbd>
            <span>{zh ? '移动' : 'Navigate'}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="nw-mono inline-flex items-center rounded border border-[var(--nw-border)] bg-[var(--nw-surface)] px-1.5 py-0.5 text-[11px]">
              <CornerDownLeft className="h-3 w-3" />
            </kbd>
            <span>{zh ? '打开详情' : 'Select'}</span>
          </span>
        </div>
        <span className="nw-tabular">
          {allOccupations.length.toLocaleString()} {zh ? '个可验证职业' : 'verified roles'}
        </span>
      </div>
    </dialog>
  );
}
