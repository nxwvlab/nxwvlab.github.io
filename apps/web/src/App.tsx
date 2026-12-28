/**
 * App (SRP: root coordinator composing the wayfinding shell, explorer workbench, drawers, and secondary tabs).
 * Depends on: hooks/useWorkbenchUrlState.ts, api/client.ts, i18n/messages.ts, components/*.
 * Excludes: dataset parsing and low-level HTTP serialization.
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Scale } from 'lucide-react';
import type {
  ChangelogEntry,
  CommunitySubmissionRecord,
  DatasetSummary,
  ExposureTierId,
  Locale,
  OccupationRecord,
  SectorId
} from '@nextwave/shared';
import type { ApiRuntimeMode } from './api/client.js';
import { useNextwaveClient } from './api/ClientContext.js';
import { ApiPortalView } from './components/ApiPortalView.js';
import { CompareDrawer } from './components/CompareDrawer.js';
import { EvidenceDrawer } from './components/EvidenceDrawer.js';
import { LiveSyncRibbon } from './components/LiveSyncRibbon.js';
import { OccupationLedgerTable } from './components/OccupationLedgerTable.js';
import { SourcesChangelogView } from './components/SourcesChangelogView.js';
import { SpectrumDistributionBar } from './components/SpectrumDistributionBar.js';
import { SpectrumMatrixView } from './components/SpectrumMatrixView.js';
import { SubmitEvidenceView } from './components/SubmitEvidenceView.js';
import { SubscribeHubView } from './components/SubscribeHubView.js';
import { TaxonomyRail } from './components/TaxonomyRail.js';
import { TopWayfindingBar } from './components/TopWayfindingBar.js';
import { useWorkbenchUrlState } from './hooks/useWorkbenchUrlState.js';
import { MESSAGES } from './i18n/messages.js';

export function App() {
  const client = useNextwaveClient();
  const { state, setTab, setDisplayMode, setSelectedSlug, patchQuery, resetFilters } =
    useWorkbenchUrlState();

  const [locale, setLocale] = useState<Locale>('en');
  const [runtimeMode, setRuntimeMode] = useState<ApiRuntimeMode>('static_snapshot');
  const [summary, setSummary] = useState<DatasetSummary | null>(null);
  const [changelog, setChangelog] = useState<ChangelogEntry[]>([]);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);
  const [desktopRailCollapsed, setDesktopRailCollapsed] = useState(false);

  const [items, setItems] = useState<OccupationRecord[]>([]);
  const [matrixItems, setMatrixItems] = useState<OccupationRecord[]>([]);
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

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // Global keyboard ergonomics: "/" or Cmd/Ctrl+K focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inField =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT');
      if ((e.key === '/' && !inField) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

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

  // Fetch filtered ledger or matrix slice whenever query or display mode changes
  useEffect(() => {
    if (state.tab !== 'explorer') return;
    let active = true;
    setLoadingList(true);

    const run = async () => {
      try {
        if (state.displayMode === 'matrix') {
          const allMatched = await client.getAllForMatrix(state.query);
          if (!active) return;
          setMatrixItems(allMatched);
          setTotalMatched(allMatched.length);
        } else {
          const res = await client.queryOccupations(state.query);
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
  }, [client, state.tab, state.displayMode, state.query]);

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

  const activeFilterCount = [
    state.query.q?.trim() ? 1 : 0,
    state.query.region && state.query.region !== 'ALL' ? 1 : 0,
    state.query.sector && state.query.sector !== 'ALL' ? 1 : 0,
    state.query.tier && state.query.tier !== 'ALL' ? 1 : 0,
    state.query.barrier && state.query.barrier !== 'ALL' ? 1 : 0,
    state.query.onlyMultiSource ? 1 : 0,
    state.query.onlyUnverified ? 1 : 0
  ].reduce((a, b) => a + b, 0);

  return (
    <div className="min-h-screen bg-[#faf7f0] text-[#26211a]">
      <TopWayfindingBar
        activeTab={state.tab}
        onSelectTab={setTab}
        searchValue={state.query.q ?? ''}
        onSearchChange={(q) => patchQuery({ q })}
        searchInputRef={searchInputRef}
        locale={locale}
        onToggleLocale={() => setLocale((l) => (l === 'zh-CN' ? 'en' : 'zh-CN'))}
        runtimeMode={runtimeMode}
        datasetVersion={summary?.version ?? '2026'}
        onToggleMobileFilters={() => setMobileRailOpen((o) => !o)}
        activeFilterCount={activeFilterCount}
        messages={messages}
      />

      {state.tab === 'explorer' && (
        <section className="mx-auto max-w-[1400px] px-4 pt-12 pb-4 sm:px-6 sm:pt-16">
          <h1 className="nw-serif max-w-3xl text-3xl leading-tight text-[#26211a] sm:text-4xl">
            {messages.intro.headline}
          </h1>
          <p className="mt-5 max-w-[68ch] text-lg leading-relaxed text-[#4d463b]">
            {messages.intro.lede}
          </p>
          {summary && (
            <p className="nw-tabular mt-6 text-sm text-[#655c4e]">
              {messages.intro.latestPrefix}{locale === 'zh-CN' ? '：' : ': '}
              <strong className="font-semibold text-[#26211a]">
                {summary.totalOccupations.toLocaleString()}
              </strong>{' '}
              {messages.intro.latestOccupations} ·{' '}
              <strong className="font-semibold text-[#26211a]">{summary.sources.length}</strong>{' '}
              {messages.intro.latestSources} · {messages.intro.latestVersion}{' '}
              <span className="nw-mono text-[13px]">{summary.version}</span>
              {summary.generatedAt ? ` · ${summary.generatedAt.slice(0, 10)}` : ''}
            </p>
          )}
          <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-[#655c4e]">
            {messages.intro.howToRead}
          </p>
          <p className="mt-8 text-sm font-semibold text-[#1c5c40]">{messages.intro.browseCta} ↓</p>
        </section>
      )}

      {state.tab === 'explorer' && (
        <div className="mx-auto flex max-w-[1500px] items-stretch border-t border-[#e2dac7]">
          <TaxonomyRail
            query={state.query}
            summary={summary}
            onPatchQuery={patchQuery}
            onReset={resetFilters}
            locale={locale}
            messages={messages}
            desktopCollapsed={desktopRailCollapsed}
            mobileOpen={mobileRailOpen}
            onCloseMobile={() => setMobileRailOpen(false)}
          />

          <main className="min-w-0 flex-1">
            <SpectrumDistributionBar
              summary={summary}
              totalMatched={totalMatched}
              activeTier={state.query.tier}
              onToggleTier={(tier) => patchQuery({ tier })}
              displayMode={state.displayMode}
              onChangeDisplayMode={setDisplayMode}
              sortBy={state.query.sortBy}
              onChangeSort={(sortBy) => patchQuery({ sortBy })}
              railCollapsed={desktopRailCollapsed}
              onToggleRailCollapsed={() => setDesktopRailCollapsed((c) => !c)}
              locale={locale}
              messages={messages}
            />

            <LiveSyncRibbon
              query={state.query}
              runtimeMode={runtimeMode}
              locale={locale}
              onJumpSubscribe={() => setTab('subscribe')}
              messages={messages}
            />

            {state.displayMode === 'ledger' ? (
              <OccupationLedgerTable
                items={items}
                loading={loadingList}
                page={state.query.page ?? 1}
                totalPages={totalPages}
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
                messages={messages}
              />
            ) : (
              <SpectrumMatrixView
                records={matrixItems}
                loading={loadingList}
                locale={locale}
                onDrillDown={handleMatrixDrillDown}
                onSelectOccupation={setSelectedSlug}
              />
            )}
          </main>
        </div>
      )}

      {state.tab === 'submit' && (
        <main>
          <SubmitEvidenceView
            prefillOccupation={submitPrefill}
            runtimeMode={runtimeMode}
            locale={locale}
            messages={messages}
          />
        </main>
      )}

      {state.tab === 'subscribe' && (
        <main>
          <SubscribeHubView
            activeQuery={state.query}
            runtimeMode={runtimeMode}
            locale={locale}
            messages={messages}
          />
        </main>
      )}

      {state.tab === 'api' && (
        <main>
          <ApiPortalView runtimeMode={runtimeMode} summary={summary} messages={messages} />
        </main>
      )}

      {state.tab === 'sources' && (
        <main>
          <SourcesChangelogView
            summary={summary}
            changelog={changelog}
            locale={locale}
            messages={messages}
          />
        </main>
      )}

      <footer className="mx-auto max-w-[1400px] px-4 pt-14 pb-10 sm:px-6">
        <div className="border-t border-[#e2dac7] pt-6">
          <p className="nw-serif text-lg lowercase">nextwave</p>
          <p className="mt-2 max-w-[68ch] text-sm leading-relaxed text-[#655c4e]">
            {messages.intro.footerNote}
          </p>
        </div>
      </footer>

      {/* Floating compare tray */}
      {compareList.length > 0 && (
        <div className="fixed right-4 bottom-4 left-4 z-30 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-full bg-[#26211a] px-5 py-3 text-sm text-[#faf7f0] shadow-xl">
          <div className="flex items-center gap-2">
            <Scale className="h-4 w-4 text-[#c9bda0]" strokeWidth={1.75} />
            <span className="font-semibold">
              {messages.workbench.compareTrayLabel} ({compareList.length}/4):
            </span>
            <span className="truncate max-w-[260px] text-[#ddd2ba]">
              {compareList.map((o) => (locale === 'zh-CN' ? o.titleZh : o.titleEn)).join(' · ')}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setCompareMap({})}
              className="rounded-full px-3 py-1.5 text-[#ddd2ba] hover:bg-[#3b352b] hover:text-white"
            >
              {messages.workbench.compareClear}
            </button>
            <button
              type="button"
              onClick={() => setCompareOpen(true)}
              className="rounded-full bg-[#faf7f0] px-4 py-1.5 font-semibold text-[#26211a] hover:bg-white"
            >
              {messages.workbench.compareOpen}
            </button>
          </div>
        </div>
      )}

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
      />
    </div>
  );
}

export default App;
