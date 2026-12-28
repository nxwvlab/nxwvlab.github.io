/**
 * LiveSyncRibbon (SRP: quiet footnote strip — the current filtered view as a
 * copyable API URL and RSS feed, plus a subscribe link).
 * Depends on: api/client.ts, api/ClientContext.tsx, lucide-react, i18n/messages.ts.
 * Excludes: actual HTTP execution or filter state mutation.
 */

import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { DEFAULT_API_URL, type Locale, type OccupationQueryParams } from '@nextwave/shared';
import { buildQueryString, type ApiRuntimeMode } from '../api/client.js';
import { useNextwaveClient } from '../api/ClientContext.js';
import type { UiMessages } from '../i18n/messages.js';

interface LiveSyncRibbonProps {
  query: OccupationQueryParams;
  runtimeMode: ApiRuntimeMode;
  locale: Locale;
  onJumpSubscribe: () => void;
  messages: UiMessages;
}

export function LiveSyncRibbon({
  query,
  runtimeMode,
  locale,
  onJumpSubscribe,
  messages
}: LiveSyncRibbonProps) {
  const client = useNextwaveClient();
  const [copiedKey, setCopiedKey] = useState<'api' | 'rss' | null>(null);
  const zh = locale === 'zh-CN';

  const qs = buildQueryString({ ...query, page: 1, limit: 50 });
  const isLive = runtimeMode === 'worker_d1';
  const apiOrigin = isLive ? client.getApiOrigin() : DEFAULT_API_URL;
  const staticBase = client.getStaticDataBase();

  const apiCopyUrl = isLive
    ? `${apiOrigin}/api/v1/occupations${qs ? `?${qs}` : ''}`
    : `${staticBase}/occupations.json`;
  const apiDisplayLabel = isLive
    ? `GET /api/v1/occupations${qs ? `?${qs}` : ''}`
    : 'GET /data/occupations.json';

  const rssUrl = isLive
    ? `${apiOrigin}/api/v1/feeds/rss.xml${qs ? `?${qs}` : ''}`
    : `${staticBase}/rss.xml`;

  const handleCopy = async (kind: 'api' | 'rss', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(kind);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Clipboard may be unavailable in restricted contexts
    }
  };

  const copyButton = (kind: 'api' | 'rss', text: string, label: string) => (
    <button
      type="button"
      onClick={() => handleCopy(kind, text)}
      className="inline-flex shrink-0 items-center gap-1 font-medium text-[#1c5c40] underline-offset-4 hover:underline"
    >
      {copiedKey === kind ? (
        <Check className="h-3.5 w-3.5" strokeWidth={2} />
      ) : (
        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
      )}
      <span>{copiedKey === kind ? messages.workbench.copied : label}</span>
    </button>
  );

  return (
    <div className="border-y border-[#e2dac7] px-4 py-3 text-sm text-[#655c4e] sm:px-6">
      <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
        <span>
          {zh
            ? '你正在看的这个视图，也可以用程序直接读取：'
            : 'This exact view is also available to programs:'}
        </span>
        <code className="nw-mono min-w-0 max-w-full truncate text-[13px] text-[#4d463b]">
          {apiDisplayLabel}
        </code>
        {copyButton('api', apiCopyUrl, zh ? '复制 API 地址' : 'Copy API URL')}
        <span aria-hidden="true" className="text-[#d0c3a6]">·</span>
        {copyButton('rss', rssUrl, zh ? '复制 RSS' : 'Copy RSS')}
        <span aria-hidden="true" className="text-[#d0c3a6]">·</span>
        <button
          type="button"
          onClick={onJumpSubscribe}
          className="font-medium text-[#1c5c40] underline-offset-4 hover:underline"
        >
          {messages.workbench.subscribeSlice}
        </button>
      </p>
    </div>
  );
}
