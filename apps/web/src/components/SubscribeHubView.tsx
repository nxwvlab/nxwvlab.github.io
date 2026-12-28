/**
 * SubscribeHubView (SRP: reverse-subscription center generating filtered RSS/Atom/JSON Feeds and registering HMAC-signed Webhooks).
 * Depends on: @nextwave/shared, api/client.ts, i18n/messages.ts.
 * Excludes: occupation table state.
 */

import { useState } from 'react';
import { BellRing, Check, Copy, ExternalLink, Rss } from 'lucide-react';
import {
  EXPOSURE_TIERS,
  SECTORS,
  validateWebhookSubscription,
  type ExposureTierId,
  type Locale,
  type OccupationQueryParams,
  type RegionScope,
  type SectorId,
  type WebhookChannel
} from '@nextwave/shared';
import {
  buildQueryString,
  type ApiRuntimeMode,
  type LiveWebhookRegistrationResult
} from '../api/client.js';
import { useNextwaveClient } from '../api/ClientContext.js';
import type { UiMessages } from '../i18n/messages.js';

interface SubscribeHubViewProps {
  activeQuery: OccupationQueryParams;
  runtimeMode: ApiRuntimeMode;
  locale: Locale;
  messages: UiMessages;
}

export function SubscribeHubView({
  activeQuery,
  runtimeMode,
  locale,
  messages
}: SubscribeHubViewProps) {
  const client = useNextwaveClient();
  const [region, setRegion] = useState<RegionScope | 'ALL'>(activeQuery.region ?? 'ALL');
  const [sectorId, setSectorId] = useState<SectorId | 'ALL'>(activeQuery.sector ?? 'ALL');
  const [tier, setTier] = useState<ExposureTierId | 'ALL'>(activeQuery.tier ?? 'ALL');
  const [channel, setChannel] = useState<WebhookChannel>('generic_hmac');
  const [endpointUrl, setEndpointUrl] = useState('');
  const [label, setLabel] = useState('');

  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);
  const [createdHook, setCreatedHook] = useState<LiveWebhookRegistrationResult | null>(null);

  const qs = buildQueryString({ region, sector: sectorId, tier });
  const origin = client.getApiOrigin();
  const staticBase = client.getStaticDataBase();

  const feedLinks = [
    {
      id: 'rss',
      label: 'RSS 2.0 XML',
      url:
        runtimeMode === 'worker_d1'
          ? `${origin}/api/v1/feeds/rss.xml${qs ? `?${qs}` : ''}`
          : `${staticBase}/rss.xml`
    },
    {
      id: 'atom',
      label: 'Atom 1.0 XML',
      url:
        runtimeMode === 'worker_d1'
          ? `${origin}/api/v1/feeds/atom.xml${qs ? `?${qs}` : ''}`
          : `${staticBase}/atom.xml`
    },
    {
      id: 'jsonfeed',
      label: 'JSON Feed 1.1',
      url:
        runtimeMode === 'worker_d1'
          ? `${origin}/api/v1/feeds/feed.json${qs ? `?${qs}` : ''}`
          : `${staticBase}/feed.json`
    }
  ];

  const handleCopy = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleRegisterWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setCreatedHook(null);

    const validated = validateWebhookSubscription({
      channel,
      endpointUrl: endpointUrl.trim(),
      label: label.trim() || null,
      filter: { region, sectorId, tier, occupationSlug: null }
    });

    if (!validated.ok) {
      setErrors(validated.errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await client.registerWebhook(validated.data);
      if (!res.ok) {
        setErrors(res.errors);
      } else {
        setCreatedHook(res.data);
        setEndpointUrl('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const verifyCode = `import crypto from 'node:crypto';

export function verifySignature(rawBody, sigHeader, secret) {
  const digest = crypto
    .createHmac('sha256', secret)
    .update(rawBody)
    .digest('hex');
  const expected = Buffer.from('sha256=' + digest);
  const actual = Buffer.from(sigHeader || '');
  return expected.length === actual.length &&
    crypto.timingSafeEqual(expected, actual);
}`;

  const isLive = runtimeMode === 'worker_d1';
  const feedsLeadText = isLive
    ? messages.subscribe.feedsLead
    : locale === 'zh-CN'
      ? '当前处于纯静态快照模式：以下地址提供全量归档订阅源；连接 Cloudflare Worker 后将自动按上方筛选条件动态输出子集订阅。'
      : 'Running in static snapshot mode: URLs below serve the full archive feeds. Connecting a Cloudflare Worker enables per-filter dynamic feeds.';

  return (
    <div className="mx-auto max-w-[1100px] space-y-12 px-4 pt-12 pb-4 sm:px-6">
      <div className="border-b border-[#e2dac7] pb-4">
        <h1 className="nw-serif text-3xl text-[#26211a]">{messages.subscribe.heading}</h1>
        <p className="mt-3 max-w-[74ch] text-base leading-relaxed text-[#4d463b]">
          {messages.subscribe.lead}
        </p>
      </div>

      {/* Unified hairline timetable sheet for scope + pull feeds + push webhooks */}
      <div className="border-t-2 border-[#26211a] pt-6 text-sm">
        {/* Shared Subscription Scope Filter */}
        <section className="border-b border-[#e2dac7] bg-[#f6f1e6] p-5">
          <h2 className="nw-serif text-xl text-[#26211a]">{messages.subscribe.filterScopeLabel}</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block font-medium text-[#655c4e]">{messages.rail.regionLabel}</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionScope | 'ALL')}
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                <option value="ALL">{messages.rail.allRegions}</option>
                <option value="CN">{messages.rail.regionCn}</option>
                <option value="US">{messages.rail.regionUs}</option>
                <option value="GLOBAL">{messages.rail.regionGlobal}</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-medium text-[#655c4e]">{messages.rail.sectorsHeading}</span>
              <select
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value as SectorId | 'ALL')}
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                <option value="ALL">{messages.rail.allSectors}</option>
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} {locale === 'zh-CN' ? s.label.zh : s.label.en}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1 block font-medium text-[#655c4e]">{messages.rail.tiersHeading}</span>
              <select
                value={tier}
                onChange={(e) => setTier(e.target.value as ExposureTierId | 'ALL')}
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                <option value="ALL">{messages.rail.allTiers}</option>
                {EXPOSURE_TIERS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.code} {locale === 'zh-CN' ? t.label.zh : t.label.en}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </section>

        <div className="grid divide-y divide-[#e2dac7] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Pull Subscriptions: Flat hairline-divided RSS / Atom / JSON Feed list */}
          <section className="p-5">
            <div className="flex items-center gap-2">
              <Rss className="h-4 w-4 text-[#b35309]" strokeWidth={1.75} />
              <h2 className="nw-serif text-xl text-[#26211a]">{messages.subscribe.feedsHeading}</h2>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#655c4e]">{feedsLeadText}</p>

            <div className="mt-4 divide-y divide-[#e8e0cd] border-t border-[#e2dac7]">
              {feedLinks.map((feed) => (
                <div key={feed.id} className="py-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#26211a]">{feed.label}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleCopy(feed.id, feed.url)}
                        className="inline-flex items-center gap-1 rounded border border-[#d0c3a6] bg-[#f6f1e6] px-2 py-0.5 text-[13px] font-medium text-[#26211a] hover:bg-[#f3eee1]"
                      >
                        {copiedId === feed.id ? (
                          <Check className="h-3 w-3 text-[#186a60]" strokeWidth={2} />
                        ) : (
                          <Copy className="h-3 w-3" strokeWidth={1.75} />
                        )}
                        <span>
                          {copiedId === feed.id ? messages.workbench.copied : messages.workbench.copy}
                        </span>
                      </button>
                      <a
                        href={feed.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${feed.label}`}
                        className="inline-flex items-center gap-1 rounded border border-[#d0c3a6] bg-[#f6f1e6] px-2 py-0.5 text-[13px] font-medium text-[#1c5c40] hover:bg-[#f3eee1]"
                      >
                        <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                      </a>
                    </div>
                  </div>
                  <code className="nw-mono mt-1.5 block break-all text-[13px] text-[#4d463b]">
                    {feed.url}
                  </code>
                </div>
              ))}
            </div>
          </section>

          {/* Push Subscriptions: Cloudflare D1 + Cron Webhooks */}
          <section className="p-5">
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-[#1c5c40]" strokeWidth={1.75} />
              <h2 className="nw-serif text-xl text-[#26211a]">{messages.subscribe.webhookHeading}</h2>
            </div>
            <p className="mt-1.5 leading-relaxed text-[#655c4e]">{messages.subscribe.webhookLead}</p>

            {!isLive && (
              <p className="mt-3 border-y border-[#e2dac7] bg-[#f4f8fc] px-3 py-2 text-[#4d463b]">
                {messages.subscribe.staticWebhookNote}
              </p>
            )}

            <form onSubmit={handleRegisterWebhook} className="mt-4 space-y-3">
              {errors.length > 0 && (
                <div className="rounded border border-[#e6b4b2] bg-[#fdf2f2] p-2.5 text-[#b92b27]">
                  {errors.join(' ')}
                </div>
              )}

              {createdHook && (
                <div className="space-y-1.5 border border-[#a9d5ce] bg-[#eef8f6] p-3 text-[#26211a]">
                  <div className="font-semibold text-[#186a60]">
                    Webhook #{createdHook.id.slice(0, 8)} active
                  </div>
                  <div className="text-[13px] text-[#4d463b]">{messages.subscribe.secretNotice}</div>
                  <code className="nw-mono block break-all bg-[#fffdf7] p-1.5 text-[13px]">
                    {createdHook.signingSecret}
                  </code>
                  <div className="text-[13px] text-[#4d463b]">{messages.subscribe.unsubscribeNotice}</div>
                  <code className="nw-mono block break-all bg-[#fffdf7] p-1.5 text-[13px]">
                    {createdHook.unsubscribeUrl}
                  </code>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1 block font-semibold text-[#26211a]">
                    {messages.subscribe.channelLabel}
                  </span>
                  <select
                    value={channel}
                    onChange={(e) => setChannel(e.target.value as WebhookChannel)}
                    className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
                  >
                    <option value="generic_hmac">Generic JSON (HMAC-SHA256)</option>
                    <option value="feishu">Feishu / 飞书机器人</option>
                    <option value="wecom">WeCom / 企业微信机器人</option>
                    <option value="slack">Slack Incoming Webhook</option>
                    <option value="discord">Discord Webhook</option>
                  </select>
                </label>

                <label className="block">
                  <span className="mb-1 block font-semibold text-[#26211a]">
                    {messages.subscribe.labelField}
                  </span>
                  <input
                    type="text"
                    value={label}
                    onChange={(e) => setLabel(e.target.value)}
                    placeholder="e.g. Weekly AI sector digest"
                    className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
                  />
                </label>
              </div>

              <label className="block">
                <span className="mb-1 block font-semibold text-[#26211a]">
                  {messages.subscribe.endpointLabel}
                </span>
                <input
                  type="url"
                  required
                  value={endpointUrl}
                  onChange={(e) => setEndpointUrl(e.target.value)}
                  placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..."
                  className="nw-mono h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
                />
              </label>

              <button
                type="submit"
                disabled={submitting || !isLive}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#26211a] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] hover:bg-[#3b352b] disabled:cursor-not-allowed disabled:opacity-45"
              >
                <BellRing className="h-3.5 w-3.5" strokeWidth={1.75} />
                <span>
                  {submitting ? messages.subscribe.registering : messages.subscribe.registerCta}
                </span>
              </button>
            </form>

            <div className="mt-5 border-t border-[#e8e0cd] pt-4">
              <h3 className="font-semibold text-[#26211a]">{messages.subscribe.verifySnippetHeading}</h3>
              <pre className="nw-mono mt-2 overflow-x-auto rounded bg-[#26211a] p-3 text-[13px] leading-relaxed text-[#dce8dd]">
                {verifyCode}
              </pre>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
