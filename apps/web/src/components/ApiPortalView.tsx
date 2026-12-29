/**
 * ApiPortalView (SRP: interactive Open API playground, copyable client snippets,
 * and zero-egress R2 / static bulk dataset exports, fully localized across all 8 languages).
 * Depends on: api/client.ts, api/ClientContext.tsx, lucide-react, i18n/messages.ts.
 * Excludes: table pagination state.
 */

import { useState } from 'react';
import { Check, Copy, Download, FileCode2, Play } from 'lucide-react';
import { DEFAULT_API_URL, type DatasetSummary, type Locale } from '@nextwave/shared';
import type { ApiRuntimeMode } from '../api/client.js';
import { useNextwaveClient } from '../api/ClientContext.js';
import { formatTemplateString } from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';

interface ApiPortalViewProps {
  runtimeMode: ApiRuntimeMode;
  summary: DatasetSummary | null;
  locale: Locale;
  messages: UiMessages;
}

const PRESET_ENDPOINTS = [
  '/api/v1/occupations?region=US&onlyMultiSource=true&limit=5',
  '/api/v1/occupations?region=CN&tier=irreplaceable&limit=5',
  '/api/v1/occupations?tier=unverified&limit=10',
  '/api/v1/stats',
  '/api/v1/sources',
  '/api/v1/changelog',
  '/api/v1/openapi.json'
];

export function ApiPortalView({ runtimeMode, summary, locale, messages }: ApiPortalViewProps) {
  const client = useNextwaveClient();
  const [endpoint, setEndpoint] = useState(PRESET_ENDPOINTS[0]!);
  const [running, setRunning] = useState(false);
  const [response, setResponse] = useState<{ status: number; durationMs: number; body: string } | null>(
    null
  );
  const [copiedSnippet, setCopiedSnippet] = useState<string | null>(null);

  const isLive = runtimeMode === 'worker_d1';
  const apiOrigin = isLive ? client.getApiOrigin() : DEFAULT_API_URL;
  const staticBase = client.getStaticDataBase();

  const handleRun = async () => {
    setRunning(true);
    try {
      const res = await client.runRawApiRequest(endpoint);
      setResponse(res);
    } finally {
      setRunning(false);
    }
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSnippet(key);
      window.setTimeout(() => setCopiedSnippet(null), 1800);
    } catch {
      // ignore
    }
  };

  const [pathPart, queryPart] = endpoint.split('?');
  const curlSnippet = queryPart
    ? `curl -sG "${apiOrigin}${pathPart}" \\\n${queryPart
        .split('&')
        .map((kv) => `  --data-urlencode "${kv}"`)
        .join(' \\\n')} | jq '.data[0]'`
    : `curl -s "${apiOrigin}${pathPart}" | jq '.'`;

  const pythonSnippet = `import requests

res = requests.get(
    "${apiOrigin}/api/v1/occupations",
    params={"region": "CN", "tier": "core-displaced", "limit": 50},
).json()
for role in res["data"]:
    score = role["metrics"]["consensusScore"]
    print(role["code"], role["titleEn"], score)`;

  const exportsList = [
    {
      name: 'occupations.json',
      desc: formatTemplateString(messages.api.exportOccJsonDesc, {
        count: (summary?.totalOccupations ?? 0).toLocaleString(locale)
      }),
      href: isLive
        ? `${apiOrigin}/api/v1/snapshots/latest?format=json`
        : `${staticBase}/occupations.json`
    },
    {
      name: 'occupations.csv',
      desc: messages.api.exportOccCsvDesc,
      href: isLive
        ? `${apiOrigin}/api/v1/snapshots/latest?format=csv`
        : `${staticBase}/occupations.csv`
    },
    {
      name: 'openapi.json',
      desc: messages.api.exportOpenApiDesc,
      href: isLive ? `${apiOrigin}/api/v1/openapi.json` : `${staticBase}/openapi.json`
    },
    {
      name: 'llms.txt',
      desc: messages.api.exportLlmsDesc,
      href: isLive ? `${apiOrigin}/api/v1/llms.txt` : `${staticBase}/llms.txt`
    }
  ];

  return (
    <div className="mx-auto max-w-[1160px] space-y-6 px-4 pt-9 pb-6 sm:px-6 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="nw-display text-2xl text-[var(--nw-ink)] sm:text-3xl">
            {messages.api.heading}
          </h1>
          <p className="mt-2.5 max-w-[68ch] text-[15px] leading-relaxed text-[var(--nw-ink-muted)]">
            {messages.api.lead}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] px-3.5 py-2 text-xs">
          <span className="text-[var(--nw-ink-muted)]">
            {isLive ? messages.api.baseUrlLabel : messages.api.archiveBaseLabel}:{' '}
          </span>
          <code className="nw-mono font-semibold text-[var(--nw-ink)]">
            {isLive ? `${apiOrigin}/api/v1` : `${staticBase}/`}
          </code>
        </div>
      </div>

      {/* Interactive Request Runner */}
      <section className="nw-card rounded-2xl p-5 text-sm sm:p-6">
        <h2 className="nw-display text-lg text-[var(--nw-ink)]">{messages.api.tryItHeading}</h2>
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {PRESET_ENDPOINTS.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setEndpoint(p)}
              className={`nw-mono rounded-lg border px-2.5 py-1.5 text-xs transition-colors ${
                endpoint === p
                  ? 'border-[var(--nw-accent-solid)] bg-[var(--nw-accent-solid)] text-white'
                  : 'border-[var(--nw-border)] bg-[var(--nw-surface-muted)] text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        <div className="mt-3.5 flex flex-wrap gap-2">
          <input
            type="text"
            value={endpoint}
            onChange={(e) => setEndpoint(e.target.value)}
            aria-label={messages.api.apiPathAria}
            className="nw-mono h-11 min-w-[240px] flex-1 rounded-xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface-muted)] px-3.5 text-xs text-[var(--nw-ink)] focus:border-[var(--nw-accent)] focus:ring-3 focus:ring-[var(--nw-accent-soft)] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleRun}
            disabled={running}
            className="inline-flex h-11 items-center gap-2 rounded-xl bg-[var(--nw-accent-solid)] px-5 text-sm font-semibold text-white transition-colors hover:bg-[var(--nw-accent-solid-hover)] disabled:opacity-50"
          >
            <Play className="h-3.5 w-3.5" strokeWidth={2} />
            <span>{messages.api.sendRequest}</span>
          </button>
        </div>

        {response && (
          <div className="mt-4">
            <div className="flex items-center gap-3 text-xs text-[var(--nw-ink-muted)]">
              <span className="nw-mono rounded-full bg-[var(--nw-t2-bg)] px-2.5 py-0.5 font-semibold text-[var(--nw-t2-ink)]">
                HTTP {response.status}
              </span>
              <span className="nw-mono">{response.durationMs} ms</span>
            </div>
            <pre className="nw-code-console nw-mono mt-2 max-h-[380px] overflow-auto rounded-xl p-4 text-xs leading-relaxed">
              {response.body.slice(0, 12000)}
            </pre>
          </div>
        )}
      </section>

      {/* Bulk Exports & Quickstart Snippets */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="nw-card rounded-2xl p-5 text-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Download className="h-4.5 w-4.5 text-[var(--nw-ink)]" strokeWidth={1.8} />
            <h2 className="nw-display text-lg text-[var(--nw-ink)]">{messages.api.exportsHeading}</h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--nw-ink-muted)]">
            {messages.api.exportsLead}
          </p>
          <div className="mt-4 divide-y divide-[var(--nw-divider)]">
            {exportsList.map((item) => (
              <div key={item.name} className="flex items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
                <div className="min-w-0">
                  <div className="nw-mono text-sm font-semibold text-[var(--nw-ink)]">
                    {item.name}
                  </div>
                  <div className="mt-0.5 text-xs text-[var(--nw-ink-muted)]">{item.desc}</div>
                </div>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--nw-ink)] transition-colors hover:bg-[var(--nw-ink)] hover:text-[var(--nw-bg)]"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.8} />
                  <span>{messages.api.downloadAction}</span>
                </a>
              </div>
            ))}
          </div>
        </section>

        <section className="nw-card rounded-2xl p-5 text-sm sm:p-6">
          <div className="flex items-center gap-2">
            <FileCode2 className="h-4.5 w-4.5 text-[var(--nw-accent)]" strokeWidth={1.8} />
            <h2 className="nw-display text-lg text-[var(--nw-ink)]">
              {messages.api.snippetsHeading}
            </h2>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--nw-ink-secondary)]">cURL</span>
                <button
                  type="button"
                  onClick={() => copyText('curl', curlSnippet)}
                  className="inline-flex items-center gap-1 font-medium text-[var(--nw-accent)] hover:underline"
                >
                  {copiedSnippet === 'curl' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedSnippet === 'curl' ? messages.workbench.copied : messages.workbench.copy}
                  </span>
                </button>
              </div>
              <pre className="nw-code-console nw-mono overflow-x-auto rounded-xl p-3.5 text-xs leading-relaxed">
                {curlSnippet}
              </pre>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between text-xs">
                <span className="font-semibold text-[var(--nw-ink-secondary)]">Python</span>
                <button
                  type="button"
                  onClick={() => copyText('py', pythonSnippet)}
                  className="inline-flex items-center gap-1 font-medium text-[var(--nw-accent)] hover:underline"
                >
                  {copiedSnippet === 'py' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {copiedSnippet === 'py' ? messages.workbench.copied : messages.workbench.copy}
                  </span>
                </button>
              </div>
              <pre className="nw-code-console nw-mono overflow-x-auto rounded-xl p-3.5 text-xs leading-relaxed">
                {pythonSnippet}
              </pre>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
