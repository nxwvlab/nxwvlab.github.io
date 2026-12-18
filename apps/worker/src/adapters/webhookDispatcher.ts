/**
 * HMAC-SHA256 signed Webhook Dispatcher (SRP: formats, signs, and delivers reverse-subscription callbacks safely).
 * Depends on: WebhookFormatterRegistry, Web Crypto API, isSafePublicHttpUrl.
 * Excludes: D1 persistence and cron scheduling orchestration.
 */

import { isSafePublicHttpUrl } from '@nextwave/shared';
import type {
  IWebhookDispatcher,
  StoredWebhookSubscription,
  WebhookDispatchResult,
  WebhookEventPayload
} from '../ports/repositories.js';
import { WebhookFormatterRegistry } from './webhookFormatters.js';

export class WebhookDispatcher implements IWebhookDispatcher {
  constructor(
    private readonly formatters: WebhookFormatterRegistry = new WebhookFormatterRegistry(),
    private readonly fetchImpl: typeof fetch = fetch
  ) {}

  async send(
    subscription: StoredWebhookSubscription,
    payload: WebhookEventPayload
  ): Promise<WebhookDispatchResult> {
    if (!subscription.endpointUrl.startsWith('https://') || !isSafePublicHttpUrl(subscription.endpointUrl)) {
      return { ok: false, httpStatus: null, errorMessage: 'Rejected unsafe webhook endpoint URL.' };
    }

    const formatter = this.formatters.get(subscription.channel);
    const bodyJson = JSON.stringify(formatter.format(payload));
    const signature = await computeHmacSha256Hex(subscription.signingSecret, bodyJson);

    try {
      const response = await this.fetchImpl(subscription.endpointUrl, {
        method: 'POST',
        redirect: 'manual',
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'User-Agent': 'nextwave-webhook/1.0 (+https://github.com/nxwvlab/nxwvlab.github.io)',
          'X-Nextwave-Event': payload.event,
          'X-Nextwave-Subscription-Id': subscription.id,
          'X-Nextwave-Signature-256': `sha256=${signature}`
        },
        body: bodyJson,
        signal: AbortSignal.timeout(5000)
      });

      if (response.status >= 300 && response.status < 400) {
        return {
          ok: false,
          httpStatus: response.status,
          errorMessage: 'Webhook HTTP redirects are disallowed for SSRF safety.'
        };
      }

      return {
        ok: response.ok,
        httpStatus: response.status,
        errorMessage: response.ok ? null : `Remote webhook returned HTTP ${response.status}`
      };
    } catch (err) {
      return {
        ok: false,
        httpStatus: null,
        errorMessage: err instanceof Error ? err.message : 'Unknown network error'
      };
    }
  }
}

export async function computeHmacSha256Hex(secret: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sigBuffer = await crypto.subtle.sign('HMAC', key, enc.encode(message));
  return Array.from(new Uint8Array(sigBuffer))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}
