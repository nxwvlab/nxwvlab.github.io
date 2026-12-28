/**
 * TopWayfindingBar (SRP: paper masthead — wordmark, section links, search, locale switch).
 * Editorial style: ink on warm paper, double rule underneath, text links
 * instead of pill buttons. Depends on: lucide-react, i18n/messages.ts.
 * Excludes: data fetching and table rendering.
 */

import type { RefObject } from 'react';
import { Filter, Search, X } from 'lucide-react';
import type { Locale } from '@nextwave/shared';
import type { ApiRuntimeMode } from '../api/client.js';
import type { WorkspaceTab } from '../hooks/useWorkbenchUrlState.js';
import type { UiMessages } from '../i18n/messages.js';

interface TopWayfindingBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  locale: Locale;
  onToggleLocale: () => void;
  runtimeMode: ApiRuntimeMode;
  datasetVersion: string;
  onToggleMobileFilters: () => void;
  activeFilterCount: number;
  messages: UiMessages;
}

export function TopWayfindingBar({
  activeTab,
  onSelectTab,
  searchValue,
  onSearchChange,
  searchInputRef,
  locale,
  onToggleLocale,
  runtimeMode,
  datasetVersion,
  onToggleMobileFilters,
  activeFilterCount,
  messages
}: TopWayfindingBarProps) {
  const navItems: Array<{ id: WorkspaceTab; label: string; mobileLabel: string }> = [
    { id: 'explorer', label: messages.nav.explorer, mobileLabel: locale === 'zh-CN' ? '台账' : 'Ledger' },
    { id: 'submit', label: messages.nav.submit, mobileLabel: locale === 'zh-CN' ? '提交' : 'Submit' },
    { id: 'subscribe', label: messages.nav.subscribe, mobileLabel: locale === 'zh-CN' ? '订阅' : 'Feeds' },
    { id: 'api', label: messages.nav.api, mobileLabel: 'API' },
    { id: 'sources', label: messages.nav.sources, mobileLabel: locale === 'zh-CN' ? '出处' : 'Sources' }
  ];

  const searchField = (mobile: boolean) => (
    <div className="relative">
      <Search
        className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#756a59]"
        strokeWidth={1.75}
      />
      <input
        ref={mobile ? undefined : searchInputRef}
        type="search"
        value={searchValue}
        onChange={(e) => {
          onSearchChange(e.target.value);
          if (!mobile && activeTab !== 'explorer') onSelectTab('explorer');
        }}
        placeholder={
          mobile
            ? locale === 'zh-CN'
              ? '搜索职业名称、国标码、SOC 编码…'
              : 'Search occupation or code…'
            : messages.nav.searchPlaceholder
        }
        aria-label={messages.nav.searchPlaceholder}
        className="h-10 w-full rounded-full border border-[#d0c3a6] bg-[#fffdf7] pr-14 pl-9 text-sm text-[#26211a] placeholder-[#756a59] transition-colors focus:border-[#1c5c40] focus:outline-none"
      />
      {searchValue ? (
        <button
          type="button"
          onClick={() => onSearchChange('')}
          className="absolute top-1/2 right-3 -translate-y-1/2 text-[#756a59] hover:text-[#26211a]"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
        </button>
      ) : (
        !mobile && (
          <kbd className="nw-mono pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 rounded border border-[#e2dac7] bg-[#f6f1e6] px-1.5 py-0.5 text-[12px] text-[#655c4e]">
            / · ⌘K
          </kbd>
        )
      )}
    </div>
  );

  return (
    <header className="nw-masthead-rule sticky top-0 z-30 bg-[#faf7f0]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1400px] items-center justify-between gap-4 px-4 py-3 sm:px-6">
        {/* Wordmark — strictly all-lowercase nextwave, set in serif like a printed atlas */}
        <div className="flex shrink-0 items-baseline gap-3">
          {activeTab === 'explorer' && (
            <button
              type="button"
              onClick={onToggleMobileFilters}
              className="inline-flex items-center gap-1.5 self-center rounded-full border border-[#d0c3a6] px-3 py-1.5 text-sm text-[#4d463b] hover:border-[#26211a] hover:text-[#26211a] lg:hidden"
              aria-label={messages.nav.filtersToggle}
            >
              <Filter className="h-4 w-4" strokeWidth={1.75} />
              <span>{messages.nav.filtersToggle}</span>
              {activeFilterCount > 0 && (
                <span className="nw-mono rounded-full bg-[#b92b27] px-1.5 text-[12px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('explorer')}
            className="flex items-center gap-2.5 text-left"
            aria-label="nextwave — home"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              width={30}
              height={30}
              alt="nextwave logo"
              className="h-[30px] w-[30px] shrink-0 rounded-[6px]"
            />
            <span>
            <span className="nw-serif block text-[26px] leading-none tracking-tight lowercase">
              nextwave
            </span>
            <span className="mt-1 hidden text-[13px] leading-tight text-[#655c4e] sm:block">
              {locale === 'zh-CN'
                ? '职业 AI 替代溯源图谱'
                : 'Occupational AI displacement atlas'}
              <span className="nw-mono ml-2 text-[12px] text-[#756a59]">v{datasetVersion}</span>
            </span>
            </span>
          </button>
        </div>

        {/* Desktop search */}
        <div className="hidden max-w-md flex-1 md:block">{searchField(false)}</div>

        {/* Section links + locale */}
        <div className="flex items-center gap-5">
          <nav aria-label="Primary" className="hidden items-center gap-5 sm:flex">
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`whitespace-nowrap pb-0.5 text-sm transition-colors ${
                    isActive
                      ? 'font-semibold text-[#26211a] underline decoration-[#1c5c40] decoration-2 underline-offset-4'
                      : 'text-[#4d463b] hover:text-[#26211a] hover:underline hover:underline-offset-4'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <span
            className="hidden items-center gap-1.5 text-[13px] text-[#655c4e] 2xl:inline-flex"
            title={runtimeMode === 'worker_d1' ? messages.nav.liveMode : messages.nav.staticMode}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                runtimeMode === 'worker_d1' ? 'bg-[#1c5c40]' : 'bg-[#b3a586]'
              }`}
            />
            <span>{runtimeMode === 'worker_d1' ? messages.nav.liveMode : messages.nav.staticMode}</span>
          </span>

          <button
            type="button"
            onClick={onToggleLocale}
            className="text-sm font-medium text-[#4d463b] underline-offset-4 hover:text-[#26211a] hover:underline"
            aria-label="Toggle language"
          >
            {locale === 'zh-CN' ? 'English' : '中文'}
          </button>
        </div>
      </div>

      {/* Mobile section links */}
      <nav
        aria-label="Mobile"
        className="flex items-center justify-between border-t border-[#e2dac7] px-4 py-2 sm:hidden"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`whitespace-nowrap text-sm ${
                isActive
                  ? 'font-semibold text-[#26211a] underline decoration-[#1c5c40] decoration-2 underline-offset-4'
                  : 'text-[#4d463b]'
              }`}
            >
              {item.mobileLabel}
            </button>
          );
        })}
      </nav>

      {/* Mobile search, first thing under the masthead on the ledger tab */}
      {activeTab === 'explorer' && (
        <div className="border-t border-[#e2dac7] px-4 py-2.5 md:hidden">{searchField(true)}</div>
      )}
    </header>
  );
}
