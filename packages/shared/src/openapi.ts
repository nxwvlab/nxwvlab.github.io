/**
 * OpenAPI 3.1.0 contract & llms.txt builders for nextwave (SRP + DRY: authoritative machine-readable specs).
 * Depends on: taxonomy.ts, types.ts.
 * Excludes: HTTP runtime routing.
 */

import { BARRIER_TAGS, EXPOSURE_TIERS, SECTORS } from './taxonomy.js';
import type { DatasetSummary } from './types.js';

export const DEFAULT_SITE_URL = 'https://nxwvlab.github.io';
export const DEFAULT_API_URL = 'https://nextwave.nxwvlab.workers.dev';

export function buildOpenApiSpec(baseUrl: string, datasetVersion: string): Record<string, unknown> {
  const cleanBase = baseUrl.replace(/\/$/, '');
  return {
    openapi: '3.1.0',
    info: {
      title: 'nextwave Open API',
      version: datasetVersion,
      description:
        'Public, verifiable bilingual API tracking occupational AI displacement, human irreplaceability, multi-source provenance citations, open community submissions, and reverse subscriptions (RSS/Atom/JSON Feed/Webhooks).',
      license: {
        name: 'MIT',
        url: 'https://github.com/nxwvlab/nxwvlab.github.io/blob/main/LICENSE'
      }
    },
    servers: [{ url: cleanBase, description: 'nextwave API endpoint' }],
    paths: {
      '/api/v1/occupations': {
        get: {
          summary: 'List and filter verified & unverified occupations',
          parameters: [
            { name: 'q', in: 'query', schema: { type: 'string' }, description: 'Search Chinese/English title, code, slug, or subcategory' },
            { name: 'region', in: 'query', schema: { type: 'string', enum: ['ALL', 'CN', 'US', 'GLOBAL'] } },
            { name: 'sector', in: 'query', schema: { type: 'string', enum: ['ALL', ...SECTORS.map((s) => s.id)] } },
            { name: 'tier', in: 'query', schema: { type: 'string', enum: ['ALL', ...EXPOSURE_TIERS.map((t) => t.id)] } },
            { name: 'barrier', in: 'query', schema: { type: 'string', enum: ['ALL', ...BARRIER_TAGS.map((b) => b.id)] } },
            { name: 'sourceId', in: 'query', schema: { type: 'string' }, description: 'Filter by upstream source ID' },
            { name: 'onlyMultiSource', in: 'query', schema: { type: 'boolean' } },
            { name: 'onlyUnverified', in: 'query', schema: { type: 'boolean' } },
            { name: 'sortBy', in: 'query', schema: { type: 'string', enum: ['score_desc', 'score_asc', 'citations_desc', 'employment_desc', 'title_asc'] } },
            { name: 'page', in: 'query', schema: { type: 'integer', minimum: 1, default: 1 } },
            { name: 'limit', in: 'query', schema: { type: 'integer', minimum: 1, maximum: 200, default: 50 } }
          ],
          responses: { '200': { description: 'Paginated occupation ledger with provenance citations' } }
        }
      },
      '/api/v1/occupations/{slug}': {
        get: {
          summary: 'Get full provenance record and citations for a single occupation',
          parameters: [{ name: 'slug', in: 'path', required: true, schema: { type: 'string' } }],
          responses: {
            '200': { description: 'Occupation detail with upstream citations & community submissions' },
            '404': { description: 'Occupation not found' }
          }
        }
      },
      '/api/v1/stats': {
        get: {
          summary: 'Aggregate counts across exposure tiers, regions, sectors, and upstream sources',
          responses: { '200': { description: 'DatasetSummary object' } }
        }
      },
      '/api/v1/sources': {
        get: {
          summary: 'List all upstream open datasets with SHA-256 checksums, licenses, and methodology notes',
          responses: { '200': { description: 'Upstream source provenance registry' } }
        }
      },
      '/api/v1/changelog': {
        get: {
          summary: 'Versioned history of dataset syncs and verified community evidence additions',
          responses: { '200': { description: 'ChangelogEntry array' } }
        }
      },
      '/api/v1/submissions': {
        get: {
          summary: 'List recent public community evidence submissions and review status',
          responses: { '200': { description: 'Community submission ledger' } }
        },
        post: {
          summary: 'Submit a new occupation, verifiable evidence URL, or score correction',
          responses: {
            '201': { description: 'Submission accepted into provenance queue' },
            '400': { description: 'Validation error' },
            '429': { description: 'Rate limit exceeded' }
          }
        }
      },
      '/api/v1/subscriptions': {
        post: {
          summary: 'Register a reverse-subscription webhook (Generic HMAC-SHA256, Slack, Discord, Feishu, WeCom)',
          responses: {
            '201': { description: 'Webhook subscription created; returns one-time HMAC signing secret' },
            '400': { description: 'Invalid URL or filter' }
          }
        }
      },
      '/api/v1/subscriptions/{id}': {
        delete: {
          summary: 'Unsubscribe a webhook using its unsubscribe token',
          parameters: [{ name: 'id', in: 'path', required: true, schema: { type: 'string' } }],
          responses: { '200': { description: 'Subscription removed' } }
        }
      },
      '/api/v1/feeds/rss.xml': {
        get: {
          summary: 'Filtered RSS 2.0 reverse-subscription feed (supports region, sector, tier, barrier, q)',
          responses: { '200': { description: 'application/rss+xml' } }
        }
      },
      '/api/v1/feeds/atom.xml': {
        get: {
          summary: 'Filtered Atom 1.0 reverse-subscription feed',
          responses: { '200': { description: 'application/atom+xml' } }
        }
      },
      '/api/v1/feeds/feed.json': {
        get: {
          summary: 'Filtered JSON Feed 1.1 reverse-subscription feed',
          responses: { '200': { description: 'application/feed+json' } }
        }
      },
      '/api/v1/snapshots/latest': {
        get: {
          summary: 'Download full verifiable snapshot from Cloudflare R2 (or D1 archive) as JSON or CSV',
          parameters: [{ name: 'format', in: 'query', schema: { type: 'string', enum: ['json', 'csv'], default: 'json' } }],
          responses: { '200': { description: 'Full verifiable snapshot payload' } }
        }
      }
    }
  };
}

export function buildLlmsTxt(opts: {
  siteUrl: string;
  apiUrl: string;
  summary: DatasetSummary | null;
}): string {
  const site = opts.siteUrl.replace(/\/$/, '');
  const api = opts.apiUrl.replace(/\/$/, '');
  const s = opts.summary;
  return [
    '# nextwave — Open Verifiable AI Occupational Observatory',
    '',
    `Dataset Version: ${s?.version ?? '1.0.0'}`,
    `Total Occupations: ${s?.totalOccupations ?? 0} (${s?.verifiedCount ?? 0} verified, ${s?.multiSourceCount ?? 0} multi-source, ${s?.unverifiedCount ?? 0} intentionally unverified emerging roles)`,
    '',
    '## Live Worker API Endpoints',
    `- OpenAPI 3.1 Spec: ${api}/api/v1/openapi.json`,
    `- List & Filter Occupations: ${api}/api/v1/occupations?region=ALL&tier=ALL&limit=50`,
    `- Dataset Stats & SHA-256 Registry: ${api}/api/v1/stats`,
    `- Filtered RSS 2.0 Feed: ${api}/api/v1/feeds/rss.xml`,
    `- Filtered Atom 1.0 Feed: ${api}/api/v1/feeds/atom.xml`,
    `- Filtered JSON Feed 1.1: ${api}/api/v1/feeds/feed.json`,
    `- Full Snapshot (JSON): ${api}/api/v1/snapshots/latest?format=json`,
    `- Full Snapshot (CSV): ${api}/api/v1/snapshots/latest?format=csv`,
    '',
    '## Static GitHub Pages Archive',
    `- JSON Snapshot: ${site}/data/occupations.json`,
    `- CSV Snapshot: ${site}/data/occupations.csv`,
    `- Summary & Provenance: ${site}/data/summary.json`,
    `- Static RSS / Atom / JSON Feed: ${site}/data/rss.xml | ${site}/data/atom.xml | ${site}/data/feed.json`,
    '',
    '## Verification Policy',
    '- Every numeric score links to a public upstream URL, raw value, scale, and SHA-256 source checksum.',
    '- Missing dimensions (layoff counts, local salaries, unscored emerging roles) remain strictly null and invite verifiable community submissions.'
  ].join('\n');
}
