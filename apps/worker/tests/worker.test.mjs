import test from 'node:test';
import assert from 'node:assert/strict';
import { filterAndSortOccupations } from '@nextwave/shared';
import { createNextwaveApp } from '../dist/app.js';
import {
  OccupationQueryService,
  SubmissionService,
  SubscriptionService
} from '../dist/services/useCases.js';
import { WebhookDispatcher } from '../dist/adapters/webhookDispatcher.js';

function createInMemoryHarness(fetchOverride) {
  const occupations = [
    {
      slug: 'us-15-1252-software-developers',
      code: '15-1252',
      classificationSystem: 'US-BLS',
      region: 'US',
      titleZh: '软件开发工程师',
      titleEn: 'Software Developers',
      sectorId: 'software-data-ai',
      subCategoryZh: '计算机与信息技术',
      subCategoryEn: 'computer and information technology',
      tier: 'core-displaced',
      verificationStatus: 'verified',
      barrierTags: ['digital-symbolic'],
      summaryZh: null,
      summaryEn: 'Digital code production with high AI applicability.',
      officialUrl: 'https://www.bls.gov/ooh/computer-and-information-technology/software-developers.htm',
      metrics: {
        consensusScore: 8.4,
        scoreMin: 7.5,
        scoreMax: 9.0,
        empiricalApplicability: 0.38,
        humanExpertExposure: 0.9,
        employmentCount: 1692100,
        employmentGroupEstimate: null,
        employmentGroupLabel: null,
        medianPayUsd: 133080,
        outlookPct: 17,
        entryEducation: "Bachelor's degree",
        verifiedLayoffCount: null
      },
      citations: [
        {
          sourceId: 'karpathy-jobs',
          sourceName: 'karpathy/jobs',
          metricName: 'exposure',
          rawValue: 9,
          rawScale: '0-10',
          normalizedScore: 9,
          normalizationNote: 'direct',
          sourceUrl: 'https://github.com/karpathy/jobs',
          excerpt: 'Highly digital task structure.',
          publishedAt: '2025-03-01T00:00:00Z'
        }
      ],
      missingFields: ['verifiedLayoffCount'],
      updatedAt: '2026-12-18T00:00:00Z'
    },
    {
      slug: 'global-emerging-ai-agent-orchestrator',
      code: 'EMG-2026-01',
      classificationSystem: 'GLOBAL-EMERGING',
      region: 'GLOBAL',
      titleZh: 'AI Agent 编排工程师',
      titleEn: 'AI Agent Orchestration Engineer',
      sectorId: 'software-data-ai',
      subCategoryZh: '2026 新兴数字职业',
      subCategoryEn: '2026 Emerging Role',
      tier: 'unverified',
      verificationStatus: 'unverified',
      barrierTags: ['emerging-2026'],
      summaryZh: '待提交可验证证据',
      summaryEn: 'Unverified emerging role.',
      officialUrl: null,
      metrics: {
        consensusScore: null,
        scoreMin: null,
        scoreMax: null,
        empiricalApplicability: null,
        humanExpertExposure: null,
        employmentCount: null,
        employmentGroupEstimate: null,
        employmentGroupLabel: null,
        medianPayUsd: null,
        outlookPct: null,
        entryEducation: null,
        verifiedLayoffCount: null
      },
      citations: [],
      missingFields: ['consensusScore'],
      updatedAt: '2026-12-18T00:00:00Z'
    }
  ];

  let summary = {
    version: '2026.12.18',
    generatedAt: '2026-12-18T00:00:00Z',
    totalOccupations: occupations.length,
    verifiedCount: 1,
    unverifiedCount: 1,
    multiSourceCount: 0,
    tierCounts: { 'core-displaced': 1, unverified: 1 },
    regionCounts: { US: 1, GLOBAL: 1, CN: 0 },
    sectorCounts: { 'software-data-ai': 2 },
    sources: []
  };

  const changelog = [
    {
      id: 'sync-2026.12.18',
      version: '2026.12.18',
      publishedAt: '2026-12-18T00:00:00Z',
      kind: 'dataset_sync',
      titleZh: '初始数据集同步',
      titleEn: 'Initial dataset sync',
      summaryZh: '测试摘要',
      summaryEn: 'Test summary',
      affectedSlugs: ['us-15-1252-software-developers'],
      sourceUrl: 'https://github.com/nxwvlab/nxwvlab.github.io'
    }
  ];

  const submissions = [];
  const subscriptions = [];
  const snapshots = new Map();
  const dispatchedRequests = [];
  let snapshotInvalidations = 0;

  const occRepo = {
    async query(params) {
      return filterAndSortOccupations(occupations, params);
    },
    async getBySlug(slug) {
      return occupations.find((o) => o.slug === slug) ?? null;
    },
    async listAll() {
      return occupations;
    },
    async upsert(record) {
      const idx = occupations.findIndex((o) => o.slug === record.slug);
      if (idx >= 0) occupations[idx] = record;
      else occupations.push(record);
      return record;
    }
  };

  const changelogRepo = {
    async list(limit = 30) {
      return changelog.slice(0, limit);
    },
    async append(entry) {
      changelog.unshift(entry);
    }
  };

  const summaryRepo = {
    async getSummary() {
      return summary;
    },
    async saveSummary(next) {
      summary = next;
    }
  };

  const subRepo = {
    async list(opts) {
      return submissions.filter((s) => {
        if (opts.status && s.status !== opts.status) return false;
        if (opts.occupationSlug && s.occupationSlug !== opts.occupationSlug) return false;
        return true;
      });
    },
    async getById(id) {
      return submissions.find((s) => s.id === id) ?? null;
    },
    async create(input) {
      const rec = {
        ...input,
        id: `sub-${submissions.length + 1}`,
        status: 'pending_review',
        reviewerNote: null,
        createdAt: new Date().toISOString(),
        reviewedAt: null
      };
      submissions.push(rec);
      return rec;
    },
    async updateStatus(id, status, reviewerNote) {
      const found = submissions.find((s) => s.id === id);
      if (!found) return null;
      found.status = status;
      found.reviewerNote = reviewerNote;
      found.reviewedAt = new Date().toISOString();
      return found;
    }
  };

  const hookRepo = {
    async create(input, signingSecret, unsubscribeToken) {
      const rec = {
        ...input,
        id: `hook-${subscriptions.length + 1}`,
        signingSecret,
        signingSecretPreview: `${signingSecret.slice(0, 8)}...`,
        unsubscribeToken,
        active: true,
        lastChangelogId: null,
        lastDeliveredAt: null,
        failureCount: 0,
        createdAt: new Date().toISOString()
      };
      subscriptions.push(rec);
      return rec;
    },
    async listActive() {
      return subscriptions.filter((s) => s.active);
    },
    async deactivate(id, token) {
      const found = subscriptions.find((s) => s.id === id && s.unsubscribeToken === token);
      if (!found) return false;
      found.active = false;
      return true;
    },
    async recordDelivery({ subscriptionId, changelogId, ok }) {
      const found = subscriptions.find((s) => s.id === subscriptionId);
      if (found && ok) found.lastChangelogId = changelogId;
    }
  };

  const snapStore = {
    async getLatest(format) {
      return snapshots.get(format) ?? null;
    },
    async putLatest(format, body) {
      snapshots.set(format, {
        body,
        contentType: format === 'json' ? 'application/json; charset=utf-8' : 'text/csv; charset=utf-8',
        etag: '"mem"'
      });
    },
    async invalidate() {
      snapshotInvalidations += 1;
      snapshots.clear();
    }
  };

  const rateLimiter = {
    async consume() {
      return { allowed: true, remaining: 9 };
    }
  };

  const mockFetch =
    fetchOverride ||
    (async (url, init) => {
      dispatchedRequests.push({ url, init, body: JSON.parse(init.body) });
      return new Response('ok', { status: 200 });
    });

  const app = createNextwaveApp({
    queryService: new OccupationQueryService(occRepo, changelogRepo, summaryRepo, subRepo, snapStore),
    submissionService: new SubmissionService(subRepo, occRepo, changelogRepo, summaryRepo, snapStore, rateLimiter),
    subscriptionService: new SubscriptionService(
      hookRepo,
      occRepo,
      changelogRepo,
      rateLimiter,
      new WebhookDispatcher(undefined, mockFetch)
    ),
    siteUrl: 'https://nextwave.example.com',
    adminToken: 'secret-admin-token'
  });

  return { app, dispatchedRequests, getInvalidations: () => snapshotInvalidations };
}

test('GET /api/v1/occupations handles malformed NaN pagination safely and emits verifiable feeds/specs', async () => {
  const { app } = createInMemoryHarness();

  const listRes = await app.request('/api/v1/occupations?region=US&page=abc&limit=xyz');
  assert.equal(listRes.status, 200);
  const listJson = await listRes.json();
  assert.equal(listJson.meta.page, 1);
  assert.equal(listJson.meta.limit, 50);
  assert.equal(listJson.data.length, 1);

  const rssRes = await app.request('/api/v1/feeds/rss.xml?tier=unverified');
  assert.equal(rssRes.status, 200);
  assert.match(await rssRes.text(), /AI Agent/);

  const specRes = await app.request('/api/v1/openapi.json');
  assert.equal(specRes.status, 200);
  const spec = await specRes.json();
  assert.equal(spec.openapi, '3.1.0');

  const csvRes = await app.request('/api/v1/snapshots/latest?format=csv');
  assert.equal(csvRes.status, 200);
  assert.match(await csvRes.text(), /us-15-1252-software-developers/);
});

test('Open submission -> idempotent admin verification -> snapshot invalidation -> signed non-redirect webhook', async () => {
  const { app, dispatchedRequests, getInvalidations } = createInMemoryHarness();

  const hookRes = await app.request('/api/v1/subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      channel: 'generic_hmac',
      endpointUrl: 'https://hooks.example.org/nextwave',
      label: 'Software & AI monitor',
      filter: { region: 'ALL', sectorId: 'software-data-ai', tier: 'ALL' }
    })
  });
  assert.equal(hookRes.status, 201);
  const hookData = (await hookRes.json()).data;

  const subRes = await app.request('/api/v1/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      submissionType: 'evidence_update',
      occupationSlug: 'global-emerging-ai-agent-orchestrator',
      proposedTitleZh: 'AI Agent 编排工程师',
      proposedTitleEn: 'AI Agent Orchestration Engineer',
      region: 'GLOBAL',
      sectorId: 'software-data-ai',
      proposedScore: 4.5,
      evidenceKind: 'academic_paper',
      sourceTitle: '2026 Empirical Agent Workforce Study',
      sourceUrl: 'https://arxiv.org/abs/2507.07935',
      rationale: 'Empirical workflow telemetry indicates strong augmentation with human oversight.'
    })
  });
  assert.equal(subRes.status, 201);
  const submission = (await subRes.json()).data;

  const unauthRes = await app.request(`/api/v1/admin/submissions/${submission.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer wrong' },
    body: JSON.stringify({ status: 'verified' })
  });
  assert.equal(unauthRes.status, 401);

  const approve1 = await app.request(`/api/v1/admin/submissions/${submission.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer secret-admin-token' },
    body: JSON.stringify({ status: 'verified', reviewerNote: 'Verified.' })
  });
  assert.equal(approve1.status, 200);
  const d1 = (await approve1.json()).data;
  assert.equal(d1.occupation.tier, 'hybrid-augmented');
  assert.equal(d1.occupation.citations.length, 1);
  assert.equal(getInvalidations(), 1);

  // Repeat approval must be idempotent (no duplicate citation, no extra invalidation)
  const approve2 = await app.request(`/api/v1/admin/submissions/${submission.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: 'Bearer secret-admin-token' },
    body: JSON.stringify({ status: 'verified' })
  });
  assert.equal(approve2.status, 200);
  const d2 = (await approve2.json()).data;
  assert.equal(d2.alreadyProcessed, true);
  assert.equal(d2.occupation.citations.length, 1);
  assert.equal(getInvalidations(), 1);

  // Stats updated cleanly
  const stats = await (await app.request('/api/v1/stats')).json();
  assert.equal(stats.verifiedCount, 2);
  assert.equal(stats.unverifiedCount, 0);

  // Dispatch webhook & verify redirect: 'manual' + HMAC header
  const dispatchRes = await app.request('/api/v1/admin/dispatch-webhooks', {
    method: 'POST',
    headers: { Authorization: 'Bearer secret-admin-token' }
  });
  assert.equal((await dispatchRes.json()).data.delivered, 1);
  assert.equal(dispatchedRequests[0].init.redirect, 'manual');
  assert.match(dispatchedRequests[0].init.headers['X-Nextwave-Signature-256'], /^sha256=[a-f0-9]{64}$/);

  // Self-service unsubscribe
  const delRes = await app.request(`/api/v1/subscriptions/${hookData.id}?token=${hookData.unsubscribeToken}`, {
    method: 'DELETE'
  });
  assert.equal(delRes.status, 200);
});

test('WebhookDispatcher blocks 3xx SSRF redirect responses', async () => {
  const { app } = createInMemoryHarness(async () => new Response(null, { status: 307, headers: { Location: 'http://169.254.169.254/' } }));
  await app.request('/api/v1/subscriptions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      channel: 'generic_hmac',
      endpointUrl: 'https://redirect.example.org/hook',
      filter: { region: 'ALL', sectorId: 'ALL', tier: 'ALL' }
    })
  });
  const dispatchRes = await app.request('/api/v1/admin/dispatch-webhooks', {
    method: 'POST',
    headers: { Authorization: 'Bearer secret-admin-token' }
  });
  const report = (await dispatchRes.json()).data;
  assert.equal(report.delivered, 0);
  assert.equal(report.failed, 1);
});
