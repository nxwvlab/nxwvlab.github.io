/**
 * TopWayfindingBar (SRP: compact frosted studio header — lowercase brand mark,
 * segmented workspace tabs, Cmd+K palette trigger, GitHub link, two-state theme toggle, language switch).
 * Depends on: lucide-react, hooks/useColorScheme.ts, hooks/useWorkbenchUrlState.ts, i18n/messages.ts.
 * Excludes: table state and data fetching.
 */

import { Moon, Search, Sun } from 'lucide-react';
import type { Locale } from '@nextwave/shared';
import type { ApiRuntimeMode } from '../api/client.js';
import type { WorkspaceTab } from '../hooks/useWorkbenchUrlState.js';
import type { UiMessages } from '../i18n/messages.js';

interface TopWayfindingBarProps {
  activeTab: WorkspaceTab;
  onSelectTab: (tab: WorkspaceTab) => void;
  onOpenPalette: () => void;
  locale: Locale;
  onToggleLocale: () => void;
  onToggleTheme: () => void;
  runtimeMode: ApiRuntimeMode;
  datasetVersion: string;
  messages: UiMessages;
}

function GithubMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function TopWayfindingBar({
  activeTab,
  onSelectTab,
  onOpenPalette,
  locale,
  onToggleLocale,
  onToggleTheme,
  runtimeMode,
  datasetVersion,
  messages
}: TopWayfindingBarProps) {
  const zh = locale === 'zh-CN';
  const navItems: Array<{ id: WorkspaceTab; label: string; shortLabel: string }> = [
    { id: 'explorer', label: messages.nav.explorer, shortLabel: zh ? '图谱' : 'Explorer' },
    { id: 'submit', label: messages.nav.submit, shortLabel: zh ? '提交' : 'Submit' },
    { id: 'subscribe', label: messages.nav.subscribe, shortLabel: zh ? '订阅' : 'Feeds' },
    { id: 'api', label: messages.nav.api, shortLabel: 'API' },
    { id: 'sources', label: messages.nav.sources, shortLabel: zh ? '出处' : 'Sources' }
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--nw-border)] bg-[var(--nw-header-bg)] backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-[1360px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand lockup — strictly lowercase nextwave */}
        <div className="flex shrink-0 items-center gap-2.5">
          <button
            type="button"
            onClick={() => onSelectTab('explorer')}
            className="group flex items-center gap-2.5 rounded-lg text-left"
            aria-label="nextwave — home"
          >
            <img
              src={`${import.meta.env.BASE_URL}logo.svg`}
              width={28}
              height={28}
              alt="nextwave logo"
              className="h-7 w-7 shrink-0 rounded-[7px] shadow-xs transition-transform duration-150 group-hover:scale-[1.03]"
            />
            <span className="nw-display text-[19px] leading-none tracking-[-0.03em] text-[var(--nw-ink)] lowercase">
              nextwave
            </span>
          </button>
          <span
            className="nw-mono hidden items-center gap-1.5 rounded-full border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2 py-0.5 text-[11px] text-[var(--nw-ink-muted)] xl:inline-flex"
            title={runtimeMode === 'worker_d1' ? messages.nav.liveMode : messages.nav.staticMode}
          >
            <span
              aria-hidden="true"
              className={`h-1.5 w-1.5 rounded-full ${
                runtimeMode === 'worker_d1' ? 'bg-[#10b981]' : 'bg-[var(--nw-accent)]'
              }`}
            />
            <span>v{datasetVersion}</span>
          </span>
        </div>

        {/* Desktop segmented pill navigation */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] p-1 md:flex"
        >
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`whitespace-nowrap rounded-lg px-3 py-1.5 text-[13px] font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-[var(--nw-surface)] text-[var(--nw-ink)] shadow-[var(--nw-pill-shadow)]'
                    : 'text-[var(--nw-ink-muted)] hover:text-[var(--nw-ink)]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Quick actions: Command Palette, GitHub, Theme, Locale */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onOpenPalette}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 text-[13px] text-[var(--nw-ink-muted)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)] sm:px-3"
            aria-label={zh ? '打开快捷搜索面板 (⌘K)' : 'Open command palette (⌘K)'}
          >
            <Search className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
            <span className="hidden lg:inline">
              {zh ? '搜索职业…' : 'Quick jump…'}
            </span>
            <kbd className="nw-mono hidden rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-1.5 py-0.5 text-[11px] font-medium text-[var(--nw-ink-muted)] sm:inline">
              ⌘K
            </kbd>
          </button>

          <a
            href="https://github.com/nxwvlab/nextwave"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-muted)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            aria-label="nextwave on GitHub"
            title="github.com/nxwvlab/nextwave"
          >
            <GithubMark className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-muted)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            title={zh ? '切换浅色 / 深色模式' : 'Toggle light / dark theme'}
          >
            <span className="nw-theme-icon-sun items-center justify-center">
              <Sun className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">{zh ? '切换到浅色模式' : 'Switch to light theme'}</span>
            </span>
            <span className="nw-theme-icon-moon items-center justify-center">
              <Moon className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
              <span className="sr-only">{zh ? '切换到深色模式' : 'Switch to dark theme'}</span>
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleLocale}
            className="inline-flex h-9 items-center justify-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 text-[13px] font-semibold text-[var(--nw-ink-secondary)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
            aria-label={zh ? 'Switch to English' : '切换到中文'}
          >
            {zh ? 'EN' : '中文'}
          </button>
        </div>
      </div>

      {/* Mobile / tablet compact single-row tab strip */}
      <nav
        aria-label="Mobile navigation"
        className="flex items-center gap-1 overflow-x-auto border-t border-[var(--nw-divider)] px-3 py-1.5 md:hidden"
      >
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`shrink-0 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors ${
                isActive
                  ? 'bg-[var(--nw-ink)] text-[var(--nw-bg)]'
                  : 'text-[var(--nw-ink-muted)] hover:bg-[var(--nw-surface-muted)] hover:text-[var(--nw-ink)]'
              }`}
            >
              {item.shortLabel}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
