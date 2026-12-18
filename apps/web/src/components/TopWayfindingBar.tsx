/**
 * TopWayfindingBar (SRP: persistent railway-navy shell navigation, workspace tabs, desktop/mobile search input, and locale switch).
 * Depends on: lucide-react, i18n/messages.ts, hooks/useWorkbenchUrlState.ts.
 * Excludes: data fetching and table rendering.
 */

import type { RefObject } from 'react';
import {
  BookOpen,
  Code2,
  Compass,
  Filter,
  Languages,
  PlusCircle,
  Rss,
  Search,
  X
} from 'lucide-react';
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
  const navItems: Array<{ id: WorkspaceTab; label: string; mobileLabel: string; icon: typeof Compass }> = [
    { id: 'explorer', label: messages.nav.explorer, mobileLabel: locale === 'zh-CN' ? '图谱' : 'Explore', icon: Compass },
    { id: 'submit', label: messages.nav.submit, mobileLabel: locale === 'zh-CN' ? '提交' : 'Submit', icon: PlusCircle },
    { id: 'subscribe', label: messages.nav.subscribe, mobileLabel: locale === 'zh-CN' ? '订阅' : 'Feeds', icon: Rss },
    { id: 'api', label: messages.nav.api, mobileLabel: 'API', icon: Code2 },
    { id: 'sources', label: messages.nav.sources, mobileLabel: locale === 'zh-CN' ? '溯源' : 'Sources', icon: BookOpen }
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#223b63] bg-[#0f1e36] text-white">
      <div className="mx-auto flex h-13 max-w-[1640px] items-center justify-between gap-3 px-3 sm:px-5">
        {/* Brand mark — strictly all-lowercase nextwave */}
        <div className="flex items-center gap-2.5 shrink-0">
          {activeTab === 'explorer' && (
            <button
              type="button"
              onClick={onToggleMobileFilters}
              className="inline-flex items-center gap-1.5 rounded border border-[#2a4572] bg-[#162a4b] px-2.5 py-1.5 text-xs font-medium text-slate-100 hover:bg-[#1e3761] lg:hidden"
              aria-label={messages.nav.filtersToggle}
            >
              <Filter className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{messages.nav.filtersToggle}</span>
              {activeFilterCount > 0 && (
                <span className="nw-mono rounded bg-[#b92b27] px-1 text-[10px] font-semibold text-white">
                  {activeFilterCount}
                </span>
              )}
            </button>
          )}
          <button
            type="button"
            onClick={() => onSelectTab('explorer')}
            className="flex items-center gap-2 rounded py-1 text-left focus-visible:outline-white"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              width={26}
              height={26}
              alt="nextwave logo"
              className="h-[26px] w-[26px] shrink-0 rounded-[6px]"
            />
            <span className="text-[17px] font-bold tracking-tight lowercase text-white">
              nextwave
            </span>
            <span className="nw-mono hidden rounded border border-[#2c4a7a] bg-[#162b4d] px-1.5 py-0.5 text-[10px] text-[#c7daf0] xl:inline-block">
              v{datasetVersion}
            </span>
          </button>
        </div>

        {/* Desktop search bar with physical shortcut keycap */}
        <div className="hidden max-w-md flex-1 md:block">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#a6c0de]"
              strokeWidth={1.75}
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchValue}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeTab !== 'explorer') onSelectTab('explorer');
              }}
              placeholder={messages.nav.searchPlaceholder}
              aria-label={messages.nav.searchPlaceholder}
              className="h-8 w-full rounded border border-[#294572] bg-[#152847] pr-16 pl-8 text-xs text-white placeholder-[#aac2df] transition-colors focus:border-[#60a5fa] focus:bg-[#1a3258] focus:outline-none"
            />
            {searchValue ? (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#a6c0de] hover:text-white"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            ) : (
              <kbd className="nw-mono pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 rounded border border-[#345487] bg-[#0f1e36] px-1.5 py-0.5 text-[10px] text-[#bfd3ec]">
                / · ⌘K
              </kbd>
            )}
          </div>
        </div>

        {/* Workspace navigation tabs + locale toggle */}
        <div className="flex items-center gap-1.5">
          <nav aria-label="Primary workspace" className="hidden items-center gap-0.5 sm:flex">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  className={`inline-flex items-center gap-1.5 rounded px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    isActive
                      ? 'bg-white text-[#0f1e36]'
                      : 'text-[#d2e0f0] hover:bg-[#182e50] hover:text-white'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <span
            className="hidden items-center gap-1.5 rounded border border-[#2a4673] bg-[#152847] px-2 py-1 text-[11px] text-[#c7d8ee] 2xl:inline-flex"
            title={runtimeMode === 'worker_d1' ? messages.nav.liveMode : messages.nav.staticMode}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${
                runtimeMode === 'worker_d1' ? 'bg-emerald-400' : 'bg-sky-300'
              }`}
            />
            <span>{runtimeMode === 'worker_d1' ? messages.nav.liveMode : messages.nav.staticMode}</span>
          </span>

          <button
            type="button"
            onClick={onToggleLocale}
            className="inline-flex items-center gap-1 rounded border border-[#2c4a7a] bg-[#162b4d] px-2.5 py-1.5 text-xs font-medium text-[#e2ecf8] transition-colors hover:bg-[#1e3966]"
            aria-label="Toggle language"
          >
            <Languages className="h-3.5 w-3.5" strokeWidth={1.75} />
            <span className="nw-mono text-[11px]">{locale === 'zh-CN' ? 'EN' : '中文'}</span>
          </button>
        </div>
      </div>

      {/* Mobile 5-column tab strip — fits 100% cleanly within 390px with zero character clipping */}
      <nav
        aria-label="Mobile workspace"
        className="grid grid-cols-5 gap-1 border-t border-[#1e3559] bg-[#132543] px-2 py-1.5 sm:hidden"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`inline-flex items-center justify-center gap-1 rounded px-1 py-1 text-[11px] font-medium whitespace-nowrap ${
                isActive ? 'bg-white text-[#0f1e36]' : 'text-[#d2e0f0]'
              }`}
            >
              <Icon className="h-3 w-3 shrink-0" strokeWidth={1.75} />
              <span>{item.mobileLabel}</span>
            </button>
          );
        })}
      </nav>

      {/* Mobile immediate first-viewport search bar */}
      {activeTab === 'explorer' && (
        <div className="border-t border-[#1e3559] bg-[#162b4d] px-3 py-2 md:hidden">
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[#a6c0de]"
              strokeWidth={1.75}
            />
            <input
              type="search"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={locale === 'zh-CN' ? '搜索职业名称、国标码、SOC 编码…' : 'Search occupation or code…'}
              aria-label={messages.nav.searchPlaceholder}
              className="h-8 w-full rounded border border-[#2d4c7d] bg-[#0f1e36] pr-8 pl-8 text-xs text-white placeholder-[#aac2df] focus:border-[#60a5fa] focus:outline-none"
            />
            {searchValue && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute top-1/2 right-2 -translate-y-1/2 text-[#a6c0de]"
                aria-label="Clear search"
              >
                <X className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
