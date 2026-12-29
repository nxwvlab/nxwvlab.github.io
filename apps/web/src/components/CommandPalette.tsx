/**
 * CommandPalette (SRP: Cmd/Ctrl+K native <dialog> quick launcher for instant localized search
 * across all 2,555 occupations plus fast view/filter/theme/language switching across all 8 languages).
 * Depends on: hooks/useTopLayerDialog.ts, @nextwave/shared, i18n/dataLocalization.ts, TierBadge, lucide-react.
 * Excludes: direct URL synchronization or API writes.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Code2,
  CornerDownLeft,
  Globe,
  Grid2x2,
  PlusCircle,
  Rss,
  Search,
  ShieldCheck,
  Sparkles,
  SunMoon,
  X
} from 'lucide-react';
import {
  getSectorCopy,
  LOCALE_REGISTRY,
  type ExposureTierId,
  type Locale,
  type LocaleDataPack,
  type OccupationRecord
} from '@nextwave/shared';
import type { ExplorerDisplayMode, WorkspaceTab } from '../hooks/useWorkbenchUrlState.js';
import { useTopLayerDialog } from '../hooks/useTopLayerDialog.js';
import {
  formatTemplateString,
  getLocalizedSubCategory,
  getLocalizedTitle
} from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';
import { TierBadge } from './TierBadge.js';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  allOccupations: OccupationRecord[];
  loadingIndex: boolean;
  locale: Locale;
  localePack: LocaleDataPack | null;
  messages: UiMessages;
  onSelectOccupation: (slug: string) => void;
  onJumpTab: (tab: WorkspaceTab) => void;
  onJumpFilter: (patch: {
    tier?: ExposureTierId | 'ALL';
    onlyMultiSource?: boolean;
    onlyUnverified?: boolean;
    displayMode?: ExplorerDisplayMode;
  }) => void;
  onToggleTheme: () => void;
  onSelectLocale: (locale: Locale) => void;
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
  localePack,
  messages,
  onSelectOccupation,
  onJumpTab,
  onJumpFilter,
  onToggleTheme,
  onSelectLocale
}: CommandPaletteProps) {
  const { dialogRef, requestAnimatedClose } = useTopLayerDialog(open, onClose);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [term, setTerm] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (open) {
      setTerm('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const quickActions = useMemo<PaletteItem[]>(() => {
    const baseActions: PaletteItem[] = [
      {
        kind: 'action',
        id: 'act-t5',
        label: messages.palette.actT5,
        hint: '8.0–10.0',
        icon: <Sparkles className="h-4 w-4 text-[var(--nw-t5-ink)]" strokeWidth={1.75} />,
        run: () => onJumpFilter({ tier: 'core-displaced', displayMode: 'ledger' })
      },
      {
        kind: 'action',
        id: 'act-t1',
        label: messages.palette.actT1,
        hint: '0.0–1.9',
        icon: <ShieldCheck className="h-4 w-4 text-[var(--nw-t1-ink)]" strokeWidth={1.75} />,
        run: () => onJumpFilter({ tier: 'irreplaceable', displayMode: 'ledger' })
      },
      {
        kind: 'action',
        id: 'act-matrix',
        label: messages.palette.actMatrix,
        hint: messages.palette.actMatrixHint,
        icon: <Grid2x2 className="h-4 w-4 text-[var(--nw-accent)]" strokeWidth={1.75} />,
        run: () => onJumpFilter({ displayMode: 'matrix' })
      },
      {
        kind: 'action',
        id: 'act-submit',
        label: messages.palette.actSubmit,
        hint: messages.palette.actSubmitHint,
        icon: <PlusCircle className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onJumpTab('submit')
      },
      {
        kind: 'action',
        id: 'act-subscribe',
        label: messages.palette.actSubscribe,
        hint: messages.palette.actSubscribeHint,
        icon: <Rss className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onJumpTab('subscribe')
      },
      {
        kind: 'action',
        id: 'act-api',
        label: messages.palette.actApi,
        hint: messages.palette.actApiHint,
        icon: <Code2 className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onJumpTab('api')
      },
      {
        kind: 'action',
        id: 'act-theme',
        label: messages.palette.actTheme,
        hint: messages.palette.actThemeHint,
        icon: <SunMoon className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: onToggleTheme
      }
    ];

    const languageActions: PaletteItem[] = LOCALE_REGISTRY.filter((l) => l.code !== locale).map(
      (l) => ({
        kind: 'action',
        id: `act-lang-${l.code}`,
        label: `${messages.palette.actLangPrefix} ${l.nativeName}`,
        hint: l.shortCode,
        icon: <Globe className="h-4 w-4 text-[var(--nw-ink-muted)]" strokeWidth={1.75} />,
        run: () => onSelectLocale(l.code)
      })
    );

    return [...baseActions, ...languageActions];
  }, [locale, messages.palette, onJumpFilter, onJumpTab, onToggleTheme, onSelectLocale]);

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
      const locTitle = getLocalizedTitle(occ, locale, localePack).toLowerCase();
      const locSub = getLocalizedSubCategory(occ, locale, localePack).toLowerCase();
      const zhTitle = occ.titleZh.toLowerCase();
      const enTitle = occ.titleEn.toLowerCase();
      const code = occ.code.toLowerCase();
      const hay = `${locTitle} ${locSub} ${zhTitle} ${enTitle} ${code} ${occ.subCategoryZh.toLowerCase()} ${occ.subCategoryEn.toLowerCase()}`;
      if (!tokens.every((t) => hay.includes(t))) continue;

      let weight = 0;
      if (locTitle === q || zhTitle === q || enTitle === q || code === q) weight += 100;
      else if (locTitle.startsWith(q) || zhTitle.startsWith(q) || enTitle.startsWith(q) || code.startsWith(q))
        weight += 50;
      else if (locTitle.includes(q) || zhTitle.includes(q) || enTitle.includes(q)) weight += 25;
      else weight += 10;
      weight += occ.citations.length * 2;
      scored.push({ occ, weight });
    }

    scored.sort((a, b) => b.weight - a.weight);
    return scored.slice(0, 10).map((s) => s.occ);
  }, [allOccupations, locale, localePack, term]);

  const items = useMemo<PaletteItem[]>(() => {
    const occItems: PaletteItem[] = matchedOccupations.map((occ) => ({
      kind: 'occupation',
      id: `occ-${occ.slug}`,
      occ
    }));

    if (term.trim()) {
      const q = term.trim().toLowerCase();
      const matchingActions = quickActions.filter(
        (a) =>
          a.kind === 'action' &&
          (a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q))
      );
      return [...occItems, ...matchingActions];
    }

    return [...occItems, ...quickActions.slice(0, 8)];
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
      aria-label={messages.palette.dialogAria}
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
          placeholder={messages.palette.inputPlaceholder}
          aria-label={messages.palette.inputAria}
          className="w-full bg-transparent text-[15px] text-[var(--nw-ink)] placeholder:text-[var(--nw-ink-subtle)] focus:outline-none"
        />
        {term && (
          <button
            type="button"
            onClick={() => setTerm('')}
            className="rounded-lg p-1 text-[var(--nw-ink-muted)] hover:bg-[var(--nw-surface-muted)] hover:text-[var(--nw-ink)]"
            aria-label={messages.palette.clearAria}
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
            {messages.palette.loadingIndex}
          </div>
        ) : items.length === 0 ? (
          <div className="px-4 py-10 text-center text-sm text-[var(--nw-ink-muted)]">
            {formatTemplateString(messages.palette.noMatches, { term })}
          </div>
        ) : (
          <div className="space-y-0.5" role="listbox">
            {items.map((item, idx) => {
              const selected = idx === activeIndex;
              if (item.kind === 'occupation') {
                const { occ } = item;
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
                          {getLocalizedTitle(occ, locale, localePack)}
                        </span>
                      </div>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-[var(--nw-ink-muted)]">
                        <span className="nw-mono">{occ.code}</span>
                        <span>·</span>
                        <span className="truncate">{getSectorCopy(occ.sectorId, locale).label}</span>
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
            <span>{messages.palette.navigateHint}</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <kbd className="nw-mono inline-flex items-center rounded border border-[var(--nw-border)] bg-[var(--nw-surface)] px-1.5 py-0.5 text-[11px]">
              <CornerDownLeft className="h-3 w-3" />
            </kbd>
            <span>{messages.palette.selectHint}</span>
          </span>
        </div>
        <span className="nw-tabular">
          {allOccupations.length.toLocaleString(locale)} {messages.palette.verifiedRolesSuffix}
        </span>
      </div>
    </dialog>
  );
}
