/**
 * LanguageDropdown (SRP: zero-reflow fixed-width language selector opening a top-layer popover menu
 * built with native Popover API, Invoker Commands, CSS Anchor Positioning, focusgroup="menu nomemory",
 * role="menuitemradio", and full progressive fallbacks for Safari/Firefox).
 * Depends on: @nextwave/shared LOCALE_REGISTRY, lucide-react, i18n/messages.ts.
 * Excludes: network fetching and data localization logic.
 */

import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Globe } from 'lucide-react';
import { LOCALE_META_MAP, LOCALE_REGISTRY, type Locale } from '@nextwave/shared';
import type { UiMessages } from '../i18n/messages.js';

interface LanguageDropdownProps {
  locale: Locale;
  pendingLocale: Locale | null;
  onSelectLocale: (locale: Locale) => void;
  messages: UiMessages;
}

function supportsPopover(): boolean {
  return typeof HTMLElement !== 'undefined' && Object.hasOwn(HTMLElement.prototype, 'popover');
}

function supportsInvokerCommands(): boolean {
  return (
    typeof HTMLButtonElement !== 'undefined' &&
    'commandForElement' in HTMLButtonElement.prototype
  );
}

function supportsPositionArea(): boolean {
  return typeof CSS !== 'undefined' && CSS.supports('position-area: block-end');
}

export function LanguageDropdown({
  locale,
  pendingLocale,
  onSelectLocale,
  messages
}: LanguageDropdownProps) {
  const reactId = useId().replace(/:/g, '');
  const triggerId = `nw-lang-trigger-${reactId}`;
  const popoverId = `nw-lang-popover-${reactId}`;

  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);
  const focusgroupRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const enterOnOpenRef = useRef(false);
  const pointerDownTriggerRef = useRef(false);
  const lastActivationPointerRef = useRef(false);

  const currentMeta = LOCALE_META_MAP[locale];

  const getMenuItems = useCallback((): HTMLButtonElement[] => {
    const group = focusgroupRef.current;
    if (!group) return [];
    return Array.from(group.querySelectorAll<HTMLButtonElement>('button[role="menuitemradio"]')).filter(
      (btn) => !btn.disabled && btn.getAttribute('aria-disabled') !== 'true'
    );
  }, []);

  const positionFallback = useCallback(() => {
    if (supportsPositionArea()) return;
    const trigger = triggerRef.current;
    const popover = popoverRef.current;
    if (!trigger || !popover) return;
    const rect = trigger.getBoundingClientRect();
    const menuWidth = popover.offsetWidth || 196;
    const menuHeight = popover.offsetHeight || 292;
    const gap = 6;

    let left = rect.right - menuWidth;
    left = Math.max(8, Math.min(left, window.innerWidth - menuWidth - 8));

    let top = rect.bottom + gap;
    if (top + menuHeight > window.innerHeight - 8 && rect.top - menuHeight - gap >= 8) {
      top = rect.top - menuHeight - gap;
    }

    popover.style.left = `${Math.round(left)}px`;
    popover.style.top = `${Math.round(top)}px`;
  }, []);

  const hideMenu = useCallback((restoreFocus = false) => {
    const popover = popoverRef.current;
    const trigger = triggerRef.current;
    if (!popover) return;
    if (supportsPopover()) {
      try {
        if (popover.matches(':popover-open')) {
          popover.hidePopover();
        }
      } catch {
        // ignore if already hidden
      }
    } else {
      setOpen(false);
    }
    if (restoreFocus && trigger) {
      trigger.focus({ preventScroll: true });
    }
  }, []);

  const openMenu = useCallback((enterByKeyboard: boolean) => {
    const popover = popoverRef.current;
    const trigger = triggerRef.current;
    if (!popover) return;
    enterOnOpenRef.current = enterByKeyboard;
    if (supportsPopover()) {
      try {
        if (!popover.matches(':popover-open')) {
          if (trigger && 'showPopover' in popover) {
            (popover as HTMLElement & { showPopover: (opts?: { source?: HTMLElement }) => void }).showPopover({
              source: trigger
            });
          } else {
            popover.showPopover();
          }
        }
      } catch {
        popover.showPopover();
      }
    } else {
      setOpen(true);
    }
  }, []);

  // Conditionally install Popover polyfill only when native support is missing
  useEffect(() => {
    if (typeof HTMLElement !== 'undefined' && !Object.hasOwn(HTMLElement.prototype, 'popover')) {
      // Lightweight fallback works via React state; no external bundle required
      setOpen(false);
    }
  }, []);

  // Progressive fallback for browsers without native focusgroup: add role="menu" + arrow/Home/End navigation
  useEffect(() => {
    const group = focusgroupRef.current;
    if (!group) return;
    const nativeFocusgroup =
      typeof HTMLElement !== 'undefined' && 'focusGroup' in HTMLElement.prototype;

    if (!nativeFocusgroup) {
      group.setAttribute('role', 'menu');
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        hideMenu(true);
        return;
      }
      if (event.key === 'Tab') {
        hideMenu(false);
        return;
      }

      const items = getMenuItems();
      if (items.length === 0) return;

      if (event.key === 'Home' || event.key === 'End') {
        event.preventDefault();
        const target = event.key === 'Home' ? items[0] : items[items.length - 1];
        target?.focus({ preventScroll: true });
        return;
      }

      if (!nativeFocusgroup && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
        const current = items.indexOf(document.activeElement as HTMLButtonElement);
        if (current < 0) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const nextIdx =
          (current + (event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
        items[nextIdx]?.focus({ preventScroll: true });
      }
    };

    group.addEventListener('keydown', onKeyDown, true);
    return () => {
      group.removeEventListener('keydown', onKeyDown, true);
    };
  }, [getMenuItems, hideMenu]);

  // Listen to native Popover toggle event to synchronize aria-expanded, fallback positioning, and focus
  useEffect(() => {
    const popover = popoverRef.current;
    if (!popover || !supportsPopover()) return;

    const onToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      const isNowOpen = toggleEvent.newState === 'open';
      setOpen(isNowOpen);

      if (isNowOpen) {
        positionFallback();
        if (enterOnOpenRef.current) {
          enterOnOpenRef.current = false;
          const items = getMenuItems();
          const checked = items.find((b) => b.getAttribute('aria-checked') === 'true');
          (checked ?? items[0])?.focus({ preventScroll: true });
        } else if (pointerDownTriggerRef.current) {
          pointerDownTriggerRef.current = false;
          triggerRef.current?.focus({ preventScroll: true });
        }
      } else {
        enterOnOpenRef.current = false;
      }
    };

    popover.addEventListener('toggle', onToggle);
    return () => popover.removeEventListener('toggle', onToggle);
  }, [getMenuItems, positionFallback]);

  // Reposition fallback menu on resize/scroll while open, and close when focus leaves the menu system
  useEffect(() => {
    if (!open) return;

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as Node | null;
      if (
        target &&
        !triggerRef.current?.contains(target) &&
        !popoverRef.current?.contains(target)
      ) {
        hideMenu(false);
      }
    };

    const onViewportChange = () => positionFallback();
    document.addEventListener('focusin', onFocusIn);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, { passive: true });
    return () => {
      document.removeEventListener('focusin', onFocusIn);
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange);
    };
  }, [open, hideMenu, positionFallback]);

  const handleTriggerKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (open) {
        const items = getMenuItems();
        items[0]?.focus({ preventScroll: true });
      } else {
        openMenu(true);
      }
    } else if (event.key === 'Enter' || event.key === ' ') {
      enterOnOpenRef.current = true;
    }
  };

  const handleTriggerClick = () => {
    if (supportsPopover() && supportsInvokerCommands()) {
      // Native command="toggle-popover" handles toggling without duplicate calls
      return;
    }
    if (open) {
      hideMenu(false);
    } else {
      openMenu(!pointerDownTriggerRef.current);
      pointerDownTriggerRef.current = false;
    }
  };

  const handleItemPointerMove = (event: React.PointerEvent<HTMLButtonElement>) => {
    const item = event.currentTarget;
    const hit = document.elementFromPoint(event.clientX, event.clientY);
    if (hit && item.contains(hit) && document.activeElement !== item) {
      item.focus({ preventScroll: true });
    }
  };

  const handleSelect = (nextLocale: Locale) => {
    const viaPointer = lastActivationPointerRef.current;
    lastActivationPointerRef.current = false;
    onSelectLocale(nextLocale);
    window.setTimeout(() => {
      hideMenu(!viaPointer);
      if (viaPointer) {
        triggerRef.current?.focus({ preventScroll: true });
      }
    }, 90);
  };

  const invokerAttrs = supportsInvokerCommands()
    ? ({ commandfor: popoverId, command: 'toggle-popover' } as Record<string, string>)
    : ({} as Record<string, string>);

  const popoverAttrs = supportsPopover()
    ? ({ popover: 'auto' } as Record<string, string>)
    : ({ 'data-fallback-open': open ? 'true' : 'false' } as Record<string, string>);

  return (
    <div className="relative shrink-0">
      {/* Fixed-width trigger button: guarantees 0px horizontal header shift across all 8 languages */}
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`${messages.nav.languageAria}: ${currentMeta.nativeName}`}
        title={pendingLocale ? messages.nav.languageLoading : messages.nav.languageAria}
        onPointerDown={() => {
          pointerDownTriggerRef.current = true;
        }}
        onKeyDown={handleTriggerKeyDown}
        onClick={handleTriggerClick}
        {...invokerAttrs}
        className={`nw-lang-trigger inline-flex h-9 w-[74px] items-center justify-between gap-1 rounded-xl border px-2 text-xs font-semibold transition-colors sm:w-[126px] sm:px-2.5 ${
          open
            ? 'border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] text-[var(--nw-accent)]'
            : 'border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
        }`}
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <Globe
            aria-hidden="true"
            className={`h-3.5 w-3.5 shrink-0 ${pendingLocale ? 'animate-spin text-[var(--nw-accent)]' : 'text-[var(--nw-ink-muted)]'}`}
            strokeWidth={1.85}
          />
          <span className="truncate sm:hidden">{currentMeta.shortCode}</span>
          <span className="hidden truncate sm:inline">{currentMeta.nativeName}</span>
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-3.5 w-3.5 shrink-0 text-[var(--nw-ink-subtle)] transition-transform duration-150 ${
            open ? 'rotate-180 text-[var(--nw-accent)]' : ''
          }`}
          strokeWidth={1.9}
        />
      </button>

      {/* Top-layer popover immediately after its trigger (avoids implicit aria-details) */}
      <div
        ref={popoverRef}
        id={popoverId}
        {...popoverAttrs}
        className="nw-lang-popover"
      >
        <div
          ref={focusgroupRef}
          {...({ focusgroup: 'menu nomemory' } as Record<string, string>)}
          aria-labelledby={triggerId}
          className="nw-lang-menu"
        >
          <div role="group" aria-label={messages.nav.languageMenuLabel}>
            {LOCALE_REGISTRY.map((item) => {
              const isSelected = item.code === locale;
              const isPending = item.code === pendingLocale;
              return (
                <button
                  key={item.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onPointerDown={() => {
                    lastActivationPointerRef.current = true;
                  }}
                  onPointerMove={handleItemPointerMove}
                  onClick={() => handleSelect(item.code)}
                  className="nw-lang-item"
                >
                  <span className="truncate font-medium">{item.nativeName}</span>
                  <span className="hint nw-mono" aria-hidden="true">
                    {isPending ? '…' : item.shortCode}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
