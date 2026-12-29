/**
 * App (SRP: root coordinator composing the studio header, hero spotlight, horizontal filter command bar,
 * occupation ledger & sector bento views, native <dialog> overlays, atomic 8-locale data provider, and secondary tabs).
 * Depends on: hooks/useWorkbenchUrlState.ts, hooks/useColorScheme.ts, hooks/useLocale.ts,
 * api/ClientContext.tsx, i18n/messages.ts, i18n/dataLocalization.ts, components/*.
 * Excludes: dataset parsing and low-level HTTP serialization.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Scale, X } from 'lucide-react';
import type {
  ChangelogEntry,
  CommunitySubmissionRecord,
  DatasetSummary,
  ExposureTierId,
  OccupationQueryExecutionOptions,
  OccupationRecord,
  SectorId
} from '@nextwave/shared';
import type { ApiRuntimeMode } from './api/client.js';
import { useNextwaveClient } from './api/ClientContext.js';
import { ApiPortalView } from './components/ApiPortalView.js';
import { CommandPalette } from './components/CommandPalette.js';
import { CompareDrawer } from './components/CompareDrawer.js';
import { EvidenceDrawer } from './components/EvidenceDrawer.js';
import { FilterCommandBar } from './components/FilterCommandBar.js';
import { HeroSpotlight } from './components/HeroSpotlight.js';
import { OccupationLedgerTable } from './components/OccupationLedgerTable.js';
import { SourcesChangelogView } from './components/SourcesChangelogView.js';
import { SpectrumMatrixView } from './components/SpectrumMatrixView.js';
import { SubmitEvidenceView } from './components/SubmitEvidenceView.js';
import { SubscribeHubView } from './components/SubscribeHubView.js';
import { TopWayfindingBar } from './components/TopWayfindingBar.js';
import { useColorScheme } from './hooks/useColorScheme.js';
import { useLocale } from './hooks/useLocale.js';
import { useWorkbenchUrlState, type ExplorerDisplayMode } from './hooks/useWorkbenchUrlState.js';
import {
  formatTemplateString,
  getLocalizedSearchText,
  getLocalizedTitle
} from './i18n/dataLocalization.js';
import { MESSAGES } from './i18n/messages.js';

export function App() {
  const client = useNextwaveClient();
  const { state, setTab, setDisplayMode, setSelectedSlug, patchQuery, resetFilters } =
    useWorkbenchUrlState();
  const { toggle: toggleColorScheme } = useColorScheme();
  const { locale, localePack, pendingLocale, selectLocale } = useLocale();

  const [runtimeMode, setRuntimeMode] = useState<ApiRuntimeMode>('static_snapshot');
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [changelog, setChangelog] = useState<ChangelogEntry[]>([]);

  const [items, setItems] = useState<OccupationRecord[]>([]);
  const [matrixItems, setMatrixItems] = useState<OccupationRecord[]>([]);
  const [paletteIndex, setPaletteIndex] = useState<OccupationRecord[]>([]);
  const [loadingPaletteIndex, setLoadingPaletteIndex] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);

  const [totalMatched, setTotalMatched] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingList, setLoadingList] = useState(true);

  const [activeOccupation, setActiveOccupation] = useState<OccupationRecord | null>(null);
  const [activeSubmissions, setActiveSubmissions] = useState<CommunitySubmissionRecord[]>([]);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [compareMap, setCompareMap] = useState<Record<string, OccupationRecord>>({});
  const [compareOpen, setCompareOpen] = useState(false);
  const [submitPrefill, setSubmitPrefill] = useState<OccupationRecord | null>(null);

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const messages = MESSAGES[locale];

  const queryExecutionOptions = useMemo<OccupationQueryExecutionOptions>(
    () => ({
      locale,
      getSearchText: (occ) => getLocalizedSearchText(occ, locale, localePack),
      getSortTitle: (occ) => getLocalizedTitle(occ, locale, localePack)
    }),
    [locale, localePack]
  );

  // Global keyboard shortcuts: Cmd/Ctrl+K opens Command Palette; "/" focuses Spotlight search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if (e.key === '/' && !inField && !paletteOpen) {
        e.preventDefault();
        if (state.tab !== 'explorer') setTab('explorer');
        window.setTimeout(() => searchInputRef.current?.focus(), 20);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [paletteOpen, setTab, state.tab]);

  // Lazy-load full occupation index when Command Palette opens
  useEffect(() => {
    if (!paletteOpen || paletteIndex.length > 0) return;
    let active = true;
    setLoadingPaletteIndex(true);
    client
      .getAllForMatrix({})
      .then((all) => {
        if (active) setPaletteIndex(all);
      })
      .finally(() => {
        if (active) setLoadingPaletteIndex(false);
      });
    return () => {
      active = false;
    };
  }, [paletteOpen, paletteIndex.length, client]);

  // Bootstrap summary + changelog + runtime mode detection
  useEffect(() => {
    let active = true;
    Promise.all([client.getSummary(), client.getChangelog()])
      .then(([{ summary: sum, mode }, logs]) => {
        if (!active) return;
        setSummary(sum);
        setRuntimeMode(mode);
        setChangelog(logs);
      })
      .catch((err) => {
        console.error('[nextwave] Bootstrap failed:', err);
      });
    return () => {
      active = false;
    };
  }, [client]);

  // Fetch filtered ledger or matrix slice whenever query, display mode, or localized sort/search options change
  // Keeps existing rows painted during updates so locale switches cause zero skeleton flash or layout jump.
  useEffect(() => {
    if (state.tab !== 'explorer') return;
    let active = true;

    const run = async () => {
      try {
        if (state.displayMode === 'matrix') {
          const allMatched = await client.getAllForMatrix(state.query, queryExecutionOptions);
          if (!active) return;
          setMatrixItems(allMatched);
          setTotalMatched(allMatched.length);
        } else {
          const res = await client.queryOccupations(state.query, queryExecutionOptions);
          if (!active) return;
          setItems(res.data);
          setTotalMatched(res.meta.total);
          setTotalPages(res.meta.totalPages);
        }
      } finally {
        if (active) setLoadingList(false);
      }
    };
    run();
    return () => {
      active = false;
    };
  }, [client, state.tab, state.displayMode, state.query, queryExecutionOptions]);

  // Fetch occupation provenance detail when selectedSlug changes
  useEffect(() => {
    if (!state.selectedSlug) {
      setActiveOccupation(null);
      setActiveSubmissions([]);
      return;
    }
    let active = true;
    setLoadingDetail(true);
    client
      .getOccupationDetail(state.selectedSlug)
      .then((detail) => {
        if (!active) return;
        if (detail) {
          setActiveOccupation(detail.occupation);
          setActiveSubmissions(detail.communitySubmissions);
        }
      })
      .finally(() => {
        if (active) setLoadingDetail(false);
      });
    return () => {
      active = false;
    };
  }, [client, state.selectedSlug]);

  const compareList = useMemo(() => Object.values(compareMap), [compareMap]);
  const compareSlugs = useMemo(() => Object.keys(compareMap), [compareMap]);

  const handleToggleCompare = useCallback((occ: OccupationRecord) => {
    setCompareMap((prev) => {
      if (prev[occ.slug]) {
        const next = { ...prev };
        delete next[occ.slug];
        return next;
      }
      if (Object.keys(prev).length >= 4) return prev;
      return { ...prev, [occ.slug]: occ };
    });
  }, []);

  const handleJumpSubmitForRole = useCallback(
    (occ?: OccupationRecord) => {
      setSubmitPrefill(occ ?? null);
      setSelectedSlug(null);
      setTab('submit');
    },
    [setSelectedSlug, setTab]
  );

  const handleMatrixDrillDown = useCallback(
    (sectorId: SectorId, tier?: ExposureTierId) => {
      patchQuery({ sector: sectorId, tier: tier ?? 'ALL', page: 1 });
      setDisplayMode('ledger');
    },
    [patchQuery, setDisplayMode]
  );

  const handlePaletteFilter = useCallback(
    (patch: {
      tier?: ExposureTierId | 'ALL';
      onlyMultiSource?: boolean;
      onlyUnverified?: boolean;
      displayMode?: ExplorerDisplayMode;
    }) => {
      setTab('explorer');
      if (patch.displayMode) setDisplayMode(patch.displayMode);
      patchQuery({
        tier: patch.tier ?? 'ALL',
        onlyMultiSource: patch.onlyMultiSource ?? false,
        onlyUnverified: patch.onlyUnverified ?? false,
        page: 1
      });
    },
    [patchQuery, setDisplayMode, setTab]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[var(--nw-bg)] text-[var(--nw-ink)]">
      <TopWayfindingBar
        activeTab={state.tab}
        onSelectTab={setTab}
        onOpenPalette={() => setPaletteOpen(true)}
        locale={locale}
        pendingLocale={pendingLocale}
        onSelectLocale={selectLocale}
        onToggleTheme={toggleColorScheme}
        runtimeMode={runtimeMode}
        datasetVersion={summary?.version ?? '2026'}
        messages={messages}
      />

      {state.tab === 'explorer' && (
        <>
          <HeroSpotlight
            summary={summary}
            searchValue={state.query.q ?? ''}
            onSearchChange={(q) => patchQuery({ q })}
            searchInputRef={searchInputRef}
            onOpenPalette={() => setPaletteOpen(true)}
            activeTier={state.query.tier}
            onToggleTier={(tier) => patchQuery({ tier })}
            locale={locale}
            messages={messages}
          />

          <main className="mx-auto w-full max-w-[1360px] flex-1 space-y-4 px-4 py-6 sm:px-6">
            <FilterCommandBar
              query={state.query}
              summary={summary}
              totalMatched={totalMatched}
              displayMode={state.displayMode}
              runtimeMode={runtimeMode}
              onPatchQuery={patchQuery}
              onReset={resetFilters}
              onChangeDisplayMode={setDisplayMode}
              onJumpSubscribe={() => setTab('subscribe')}
              locale={locale}
              messages={messages}
            />

            {state.displayMode === 'ledger' ? (
              <OccupationLedgerTable
                items={items}
                loading={loadingList}
                page={state.query.page ?? 1}
                totalPages={totalPages}
                totalMatched={totalMatched}
                sortBy={state.query.sortBy ?? 'score_desc'}
                selectedSlug={state.selectedSlug}
                compareSlugs={compareSlugs}
                onSelectOccupation={setSelectedSlug}
                onToggleCompare={handleToggleCompare}
                onChangeSort={(sortBy) => patchQuery({ sortBy })}
                onChangePage={(page) => patchQuery({ page })}
                onResetFilters={resetFilters}
                onJumpSubmitForRole={handleJumpSubmitForRole}
                locale={locale}
                localePack={localePack}
                messages={messages}
              />
            ) : (
              <SpectrumMatrixView
                records={matrixItems}
                loading={loadingList}
                locale={locale}
                localePack={localePack}
                messages={messages}
                onDrillDown={handleMatrixDrillDown}
                onSelectOccupation={setSelectedSlug}
              />
            )}
          </main>
        </>
      )}

      {state.tab === 'submit' && (
        <main className="flex-1">
          <SubmitEvidenceView
            prefillOccupation={submitPrefill}
            runtimeMode={runtimeMode}
            locale={locale}
            messages={messages}
          />
        </main>
      )}

      {state.tab === 'subscribe' && (
        <main className="flex-1">
          <SubscribeHubView
            activeQuery={state.query}
            runtimeMode={runtimeMode}
            locale={locale}
            messages={messages}
          />
        </main>
      )}

      {state.tab === 'api' && (
        <main className="flex-1">
          <ApiPortalView
            runtimeMode={runtimeMode}
            summary={summary}
            locale={locale}
            messages={messages}
          />
        </main>
      )}

      {state.tab === 'sources' && (
        <main className="flex-1">
          <SourcesChangelogView
            summary={summary}
            changelog={changelog}
            locale={locale}
            localePack={localePack}
            messages={messages}
          />
        </main>
      )}

      {/* Clean studio footer */}
      <footer className="mt-12 border-t border-[var(--nw-border)] bg-[var(--nw-surface)]/50">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-4 py-7 text-xs text-[var(--nw-ink-muted)] sm:px-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2">
              <img
                src={`${import.meta.env.BASE_URL}logo.svg`}
                width={20}
                height={20}
                alt="nextwave logo"
                className="h-5 w-5 rounded-[5px]"
              />
              <span className="nw-display text-sm text-[var(--nw-ink)] lowercase">nextwave</span>
              <span aria-hidden="true" className="text-[var(--nw-border-strong)]">·</span>
              <a
                href="https://github.com/nxwvlab"
                target="_blank"
                rel="noreferrer"
                className="nw-mono hover:text-[var(--nw-ink)] hover:underline"
              >
                nxwvlab
              </a>
            </div>
            <p className="mt-2 leading-relaxed">{messages.intro.footerNote}</p>
          </div>

          <div className="flex flex-wrap items-center gap-4 font-medium">
            <a
              href="https://github.com/nxwvlab/nextwave"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--nw-ink)] hover:underline"
            >
              GitHub
            </a>
            <button
              type="button"
              onClick={() => setTab('api')}
              className="hover:text-[var(--nw-ink)] hover:underline"
            >
              {messages.nav.api}
            </button>
            <button
              type="button"
              onClick={() => setTab('subscribe')}
              className="hover:text-[var(--nw-ink)] hover:underline"
            >
              {messages.nav.subscribe}
            </button>
            <button
              type="button"
              onClick={() => setTab('sources')}
              className="hover:text-[var(--nw-ink)] hover:underline"
            >
              {messages.nav.sources}
            </button>
          </div>
        </div>
      </footer>

      {/* Floating Compare Dock */}
      {compareList.length > 0 && (
        <div className="fixed right-4 bottom-4 left-4 z-30 mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/12 bg-[var(--nw-dock-bg)] px-4 py-3 text-xs text-[var(--nw-dock-ink)] shadow-2xl">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1.5 pr-1 font-semibold text-white">
              <Scale className="h-4 w-4 text-[#60a5fa]" strokeWidth={1.8} />
              <span>
                {messages.workbench.compareTrayLabel} ({compareList.length}/4)
              </span>
            </span>
            {compareList.map((o) => {
              const title = getLocalizedTitle(o, locale, localePack);
              return (
                <span
                  key={o.slug}
                  className="inline-flex max-w-[160px] items-center gap-1 rounded-lg bg-white/10 px-2 py-1 text-[11.5px] text-white/90"
                >
                  <span className="truncate">{title}</span>
                  <button
                    type="button"
                    onClick={() => handleToggleCompare(o)}
                    className="text-white/60 hover:text-white"
                    aria-label={formatTemplateString(messages.workbench.removeCompareAria, {
                      title
                    })}
                  >
                    <X className="h-3 w-3" strokeWidth={2} />
                  </button>
                </span>
              );
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareMap({})}
              className="rounded-xl px-3 py-1.5 font-medium text-white/75 transition-colors hover:bg-white/10 hover:text-white"
            >
              {messages.workbench.compareClear}
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="rounded-xl bg-[#2563eb] px-3.5 py-1.5 font-semibold text-white transition-colors hover:bg-[#3b82f6]"
            >
              {messages.workbench.compareOpen}
            </button>
          </div>
        </div>
      )}

      {/* Top-layer native <dialog> overlays */}
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        allOccupations={paletteIndex}
        loadingIndex={loadingPaletteIndex}
        locale={locale}
        localePack={localePack}
        messages={messages}
        onSelectOccupation={(slug) => {
          setTab('explorer');
          setSelectedSlug(slug);
        }}
        onJumpTab={setTab}
        onJumpFilter={handlePaletteFilter}
        onToggleTheme={toggleColorScheme}
        onSelectLocale={selectLocale}
      />

      <EvidenceDrawer
        occupation={activeOccupation}
        communitySubmissions={activeSubmissions}
        loading={loadingDetail}
        isCompared={activeOccupation ? Boolean(compareMap[activeOccupation.slug]) : false}
        canAddCompare={compareList.length < 4}
        onClose={() => setSelectedSlug(null)}
        onToggleCompare={handleToggleCompare}
        onSubmitForRole={handleJumpSubmitForRole}
        locale={locale}
        localePack={localePack}
        messages={messages}
      />

      <CompareDrawer
        occupations={compareList}
        open={compareOpen}
        onClose={() => setCompareOpen(false)}
        onRemove={(slug) =>
          setCompareMap((prev) => {
            const next = { ...prev };
            delete next[slug];
            return next;
          })
        }
        locale={locale}
        localePack={localePack}
        messages={messages}
      />
    </div>
  );
}

export default App;
