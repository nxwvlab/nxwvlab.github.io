/**
 * SubscribeHubView (SRP: reverse-subscription hub for filtered RSS/Atom/JSON Feeds
 * and HMAC-signed Webhook registrations, fully localized across all 8 languages).
 * Depends on: @nextwave/shared, api/client.ts, i18n/messages.ts.
 * Excludes: occupation table state.
 */

import { useState } from 'react';
import { BellRing, Check, Copy, ExternalLink, Rss } from 'lucide-react';
import {
  EXPOSURE_TIERS,
  getSectorCopy,
  getTierCopy,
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
import { formatTemplateString } from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';

interface SubscribeHubViewProps {
  activeQuery: OccupationQueryParams;
  runtimeMode: ApiRuntimeMode;
  locale: Locale;
  messages: UiMessages;
}

const INPUT_CLS =
  'h-11 w-full rounded-xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] px-3.5 text-sm text-[var(--nw-ink)] placeholder:text-[var(--nw-ink-subtle)] transition-colors focus:border-[var(--nw-accent)] focus:ring-3 focus:ring-[var(--nw-accent-soft)] focus:outline-none';
const SELECT_CLS = `nw-select ${INPUT_CLS}`;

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
  const isLive = runtimeMode === 'worker_d1';

  const feedLinks = [
    {
      id: 'rss',
      label: 'RSS 2.0 XML',
      url: isLive ? `${origin}/api/v1/feeds/rss.xml${qs ? `?${qs}` : ''}` : `${staticBase}/rss.xml`
    },
    {
      id: 'atom',
      label: 'Atom 1.0 XML',
      url: isLive ? `${origin}/api/v1/feeds/atom.xml${qs ? `?${qs}` : ''}` : `${staticBase}/atom.xml`
    },
    {
      id: 'jsonfeed',
      label: 'JSON Feed 1.1',
      url: isLive ? `${origin}/api/v1/feeds/feed.json${qs ? `?${qs}` : ''}` : `${staticBase}/feed.json`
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

  const feedsLeadText = isLive ? messages.subscribe.feedsLead : messages.subscribe.feedsLeadStatic;

  return (
    <div className="mx-auto max-w-[1160px] space-y-6 px-4 pt-9 pb-6 sm:px-6 sm:pt-12">
      <div className="max-w-3xl">
        <h1 className="nw-display text-2xl text-[var(--nw-ink)] sm:text-3xl">
          {messages.subscribe.heading}
        </h1>
        <p className="mt-2.5 max-w-[68ch] text-[15px] leading-relaxed text-[var(--nw-ink-muted)]">
          {messages.subscribe.lead}
        </p>
      </div>

      {/* Scope Filter Card */}
      <section className="nw-card rounded-2xl p-5 sm:p-6">
        <h2 className="nw-display text-base text-[var(--nw-ink)]">
          {messages.subscribe.filterScopeLabel}
        </h2>
        <div className="mt-3.5 grid gap-3 sm:grid-cols-3">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-muted)]">
              {messages.rail.regionLabel}
            </span>
            <select
              value={region}
              onChange={(e) => setRegion(e.target.value as RegionScope | 'ALL')}
              className={SELECT_CLS}
            >
              <option value="ALL">{messages.rail.allRegions}</option>
              <option value="CN">{messages.rail.regionCn}</option>
              <option value="US">{messages.rail.regionUs}</option>
              <option value="GLOBAL">{messages.rail.regionGlobal}</option>
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-muted)]">
              {messages.rail.sectorsHeading}
            </span>
            <select
              value={sectorId}
              onChange={(e) => setSectorId(e.target.value as SectorId | 'ALL')}
              className={SELECT_CLS}
            >
              <option value="ALL">{messages.rail.allSectors}</option>
              {SECTORS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.code} {getSectorCopy(s.id, locale).label}
                </option>
              ))}
            </select>
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-muted)]">
              {messages.rail.tiersHeading}
            </span>
            <select
              value={tier}
              onChange={(e) => setTier(e.target.value as ExposureTierId | 'ALL')}
              className={SELECT_CLS}
            >
              <option value="ALL">{messages.rail.allTiers}</option>
              {EXPOSURE_TIERS.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.code} {getTierCopy(t.id, locale).label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pull Feeds */}
        <section className="nw-card rounded-2xl p-5 text-sm sm:p-6">
          <div className="flex items-center gap-2">
            <Rss className="h-4.5 w-4.5 text-[var(--nw-t4-ink)]" strokeWidth={1.8} />
            <h2 className="nw-display text-lg text-[var(--nw-ink)]">
              {messages.subscribe.feedsHeading}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--nw-ink-muted)]">{feedsLeadText}</p>

          <div className="mt-4 divide-y divide-[var(--nw-divider)] border-t border-[var(--nw-divider)]">
            {feedLinks.map((feed) => (
              <div key={feed.id} className="py-3.5 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-[var(--nw-ink)]">{feed.label}</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleCopy(feed.id, feed.url)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nw-ink)] hover:border-[var(--nw-border-strong)]"
                    >
                      {copiedId === feed.id ? (
                        <Check className="h-3.5 w-3.5 text-[var(--nw-t2-ink)]" strokeWidth={2} />
                      ) : (
                        <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                      )}
                      <span>
                        {copiedId === feed.id ? messages.workbench.copied : messages.workbench.copy}
                      </span>
                    </button>
                    <a
                      href={feed.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={formatTemplateString(messages.subscribe.openFeedAria, {
                        label: feed.label
                      })}
                      className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-accent)] hover:border-[var(--nw-accent-border)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </a>
                  </div>
                </div>
                <code className="nw-mono mt-1.5 block break-all text-xs text-[var(--nw-ink-secondary)]">
                  {feed.url}
                </code>
              </div>
            ))}
          </div>
        </section>

        {/* Push Webhooks */}
        <section className="nw-card rounded-2xl p-5 text-sm sm:p-6">
          <div className="flex items-center gap-2">
            <BellRing className="h-4.5 w-4.5 text-[var(--nw-accent)]" strokeWidth={1.8} />
            <h2 className="nw-display text-lg text-[var(--nw-ink)]">
              {messages.subscribe.webhookHeading}
            </h2>
          </div>
          <p className="mt-2 text-xs leading-relaxed text-[var(--nw-ink-muted)]">
            {messages.subscribe.webhookLead}
          </p>

          {!isLive && (
            <p className="mt-3 rounded-xl border border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--nw-ink-secondary)]">
              {messages.subscribe.staticWebhookNote}
            </p>
          )}

          <form onSubmit={handleRegisterWebhook} className="mt-4 space-y-3.5">
            {errors.length > 0 && (
              <div className="rounded-xl border border-[var(--nw-t5-border)] bg-[var(--nw-t5-bg)] p-3 text-xs text-[var(--nw-t5-ink)]">
                {errors.join(' ')}
              </div>
            )}

            {createdHook && (
              <div className="space-y-1.5 rounded-xl border border-[var(--nw-t2-border)] bg-[var(--nw-t2-bg)] p-3.5 text-xs text-[var(--nw-ink)]">
                <div className="font-semibold text-[var(--nw-t2-ink)]">
                  {formatTemplateString(messages.subscribe.hookActiveTemplate, {
                    id: createdHook.id.slice(0, 8)
                  })}
                </div>
                <div className="text-[var(--nw-ink-secondary)]">{messages.subscribe.secretNotice}</div>
                <code className="nw-mono block break-all rounded-lg bg-[var(--nw-surface)] p-2">
                  {createdHook.signingSecret}
                </code>
                <div className="text-[var(--nw-ink-secondary)]">
                  {messages.subscribe.unsubscribeNotice}
                </div>
                <code className="nw-mono block break-all rounded-lg bg-[var(--nw-surface)] p-2">
                  {createdHook.unsubscribeUrl}
                </code>
              </div>
            )}

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                  {messages.subscribe.channelLabel}
                </span>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value as WebhookChannel)}
                  className={SELECT_CLS}
                >
                  <option value="generic_hmac">{messages.subscribe.channelGeneric}</option>
                  <option value="feishu">{messages.subscribe.channelFeishu}</option>
                  <option value="wecom">{messages.subscribe.channelWecom}</option>
                  <option value="slack">{messages.subscribe.channelSlack}</option>
                  <option value="discord">{messages.subscribe.channelDiscord}</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                  {messages.subscribe.labelField}
                </span>
                <input
                  type="text"
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  placeholder={messages.subscribe.labelPlaceholder}
                  className={INPUT_CLS}
                />
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.subscribe.endpointLabel}
              </span>
              <input
                type="url"
                required
                value={endpointUrl}
                onChange={(e) => setEndpointUrl(e.target.value)}
                placeholder="https://open.feishu.cn/open-apis/bot/v2/hook/..."
                className={`nw-mono ${INPUT_CLS}`}
              />
            </label>

            <button
              type="submit"
              disabled={submitting || !isLive}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--nw-accent-solid)] px-4 text-sm font-semibold text-white transition-colors hover:bg-[var(--nw-accent-solid-hover)] disabled:cursor-not-allowed disabled:border disabled:border-[var(--nw-border)] disabled:bg-[var(--nw-surface-muted)] disabled:text-[var(--nw-ink-muted)]"
            >
              <BellRing className="h-4 w-4" strokeWidth={1.8} />
              <span>
                {submitting ? messages.subscribe.registering : messages.subscribe.registerCta}
              </span>
            </button>
          </form>

          <div className="mt-5 border-t border-[var(--nw-divider)] pt-4">
            <h3 className="text-xs font-bold text-[var(--nw-ink)]">
              {messages.subscribe.verifySnippetHeading}
            </h3>
            <pre className="nw-code-console nw-mono mt-2 overflow-x-auto rounded-xl p-3.5 text-xs leading-relaxed">
              {verifyCode}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
