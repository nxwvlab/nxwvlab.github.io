/**
 * ApiPortalView (SRP: interactive Open API playground, copyable client snippets, and Cloudflare R2/static bulk dataset exports).
 * Depends on: api/client.ts, api/ClientContext.tsx, lucide-react, i18n/messages.ts.
 * Excludes: table pagination state.
 */

import { useState } from 'react';
import { Check, Copy, Download, FileCode2, Play } from 'lucide-react';
import { DEFAULT_API_URL, type DatasetSummary } from '@nextwave/shared';
import type { ApiRuntimeMode } from '../api/client.js';
import { useNextwaveClient } from '../api/ClientContext.js';
import type { UiMessages } from '../i18n/messages.js';

interface ApiPortalViewProps {
  runtimeMode: ApiRuntimeMode;
  summary: DatasetSummary | null;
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

export function ApiPortalView({ runtimeMode, summary, messages }: ApiPortalViewProps) {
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
    print(role["code"], role["titleZh"], role["metrics"]["consensusScore"])`;

  const exportsList = [
    {
      name: 'occupations.json',
      desc: `Full normalized JSON snapshot (${(summary?.totalOccupations ?? 0).toLocaleString()} occupations + citations)`,
      href: isLive ? `${apiOrigin}/api/v1/snapshots/latest?format=json` : `${staticBase}/occupations.json`
    },
    {
      name: 'occupations.csv',
      desc: 'Flat RFC-4180 CSV ready for Pandas / Excel / DuckDB',
      href: isLive ? `${apiOrigin}/api/v1/snapshots/latest?format=csv` : `${staticBase}/occupations.csv`
    },
    {
      name: 'openapi.json',
      desc: 'OpenAPI 3.1.0 machine-readable REST contract',
      href: isLive ? `${apiOrigin}/api/v1/openapi.json` : `${staticBase}/openapi.json`
    },
    {
      name: 'llms.txt',
      desc: 'Concise AI agent / LLM discovery manifest',
      href: isLive ? `${apiOrigin}/api/v1/llms.txt` : `${staticBase}/llms.txt`
    }
  ];

  return (
    <div className="mx-auto max-w-[1100px] space-y-12 px-4 pt-12 pb-4 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#e2dac7] pb-4">
        <div>
          <h1 className="nw-serif text-3xl text-[#26211a]">{messages.api.heading}</h1>
          <p className="mt-3 max-w-[72ch] text-base leading-relaxed text-[#4d463b]">
            {messages.api.lead}
          </p>
        </div>
        <div className="text-sm">
          <span className="text-[#655c4e]">
            {isLive ? messages.api.baseUrlLabel : 'Worker API / Static Archive'}:{' '}
          </span>
          <code className="nw-mono font-semibold text-[#26211a]">
            {isLive ? `${apiOrigin}/api/v1` : `${staticBase}/`}
          </code>
        </div>
      </div>

      {/* Unified hairline timetable panel for Playground + Exports + Snippets */}
      <div className="border-t-2 border-[#26211a] pt-6 text-sm">
        {/* Interactive Playground */}
        <section className="border-b border-[#e2dac7] p-5">
          <h2 className="nw-serif text-xl text-[#26211a]">{messages.api.tryItHeading}</h2>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {PRESET_ENDPOINTS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setEndpoint(p)}
                className={`nw-mono rounded border px-2 py-1 text-[13px] transition-colors ${
                  endpoint === p
                    ? 'border-[#26211a] bg-[#26211a] text-white'
                    : 'border-[#e2dac7] bg-[#f6f1e6] text-[#4d463b] hover:border-[#9a8d74]'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="mt-3 flex flex-wrap gap-2">
            <input
              type="text"
              value={endpoint}
              onChange={(e) => setEndpoint(e.target.value)}
              aria-label="API path"
              className="nw-mono h-11 flex-1 rounded-md border border-[#bfb193] bg-[#f6f1e6] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
            />
            <button
              type="button"
              onClick={handleRun}
              disabled={running}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#26211a] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] hover:bg-[#3b352b] disabled:opacity-50"
            >
              <Play className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{messages.api.sendRequest}</span>
            </button>
          </div>

          {response && (
            <div className="mt-4">
              <div className="flex items-center gap-3 text-[13px] text-[#655c4e]">
                <span className="nw-mono rounded bg-[#eef8f6] px-2 py-0.5 font-semibold text-[#186a60]">
                  HTTP {response.status}
                </span>
                <span className="nw-mono">{response.durationMs} ms</span>
              </div>
              <pre className="nw-mono mt-2 max-h-[380px] overflow-auto rounded bg-[#26211a] p-3.5 text-[13px] leading-relaxed text-[#dce8dd]">
                {response.body.slice(0, 12000)}
              </pre>
            </div>
          )}
        </section>

        {/* Flat hairline two-column split for Bulk Exports & Code Snippets */}
        <div className="grid divide-y divide-[#e2dac7] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          <section className="p-5">
            <div className="flex items-center gap-2">
              <Download className="h-4 w-4 text-[#26211a]" strokeWidth={1.75} />
              <h2 className="nw-serif text-xl text-[#26211a]">{messages.api.exportsHeading}</h2>
            </div>
            <p className="mt-1 text-[#655c4e]">{messages.api.exportsLead}</p>
            <div className="mt-4 divide-y divide-[#e8e0cd] border-t border-[#e2dac7]">
              {exportsList.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <div className="nw-mono font-semibold text-[#26211a]">{item.name}</div>
                    <div className="mt-0.5 text-[13px] text-[#655c4e]">{item.desc}</div>
                  </div>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[#d0c3a6] bg-[#f6f1e6] px-2.5 py-1 text-[13px] font-semibold text-[#26211a] hover:bg-[#26211a] hover:text-white"
                  >
                    <Download className="h-3 w-3" strokeWidth={1.75} />
                    <span>GET</span>
                  </a>
                </div>
              ))}
            </div>
          </section>

          <section className="p-5">
            <div className="flex items-center gap-2">
              <FileCode2 className="h-4 w-4 text-[#1c5c40]" strokeWidth={1.75} />
              <h2 className="nw-serif text-xl text-[#26211a]">{messages.api.snippetsHeading}</h2>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-semibold text-[#4d463b]">cURL</span>
                  <button
                    type="button"
                    onClick={() => copyText('curl', curlSnippet)}
                    className="inline-flex items-center gap-1 text-[13px] text-[#1c5c40] hover:underline"
                  >
                    {copiedSnippet === 'curl' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSnippet === 'curl' ? messages.workbench.copied : messages.workbench.copy}</span>
                  </button>
                </div>
                <pre className="nw-mono overflow-x-auto rounded bg-[#26211a] p-3 text-[13px] leading-relaxed text-[#dce8dd]">
                  {curlSnippet}
                </pre>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <span className="font-semibold text-[#4d463b]">Python</span>
                  <button
                    type="button"
                    onClick={() => copyText('py', pythonSnippet)}
                    className="inline-flex items-center gap-1 text-[13px] text-[#1c5c40] hover:underline"
                  >
                    {copiedSnippet === 'py' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                    <span>{copiedSnippet === 'py' ? messages.workbench.copied : messages.workbench.copy}</span>
                  </button>
                </div>
                <pre className="nw-mono overflow-x-auto rounded bg-[#26211a] p-3 text-[13px] leading-relaxed text-[#dce8dd]">
                  {pythonSnippet}
                </pre>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
