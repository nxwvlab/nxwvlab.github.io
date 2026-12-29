import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BARRIER_TAGS,
  classifyExposureTier,
  computeConsensusFromCitations,
  EXPOSURE_TIERS,
  filterAllOccupations,
  getBarrierLabel,
  getSectorCopy,
  getTierCopy,
  isSafePublicHttpUrl,
  isSupportedLocale,
  LOCALE_REGISTRY,
  normalizeMicrosoftApplicability,
  normalizeOpenAiExposure,
  parseOccupationQueryParams,
  reconcileVerifiedSubmission,
  SECTORS,
  SUPPORTED_LOCALES,
  validateCommunitySubmission,
  validateWebhookSubscription,
  buildRssXml,
  buildAtomXml,
  buildJsonFeed
} from '../dist/index.js';

test('classifyExposureTier maps score bands and keeps null strictly unverified', () => {
  assert.equal(classifyExposureTier(9.2), 'core-displaced');
  assert.equal(classifyExposureTier(8.0), 'core-displaced');
  assert.equal(classifyExposureTier(6.5), 'high-restructure');
  assert.equal(classifyExposureTier(4.2), 'hybrid-augmented');
  assert.equal(classifyExposureTier(2.5), 'low-exposure');
  assert.equal(classifyExposureTier(1.0), 'irreplaceable');
  assert.equal(classifyExposureTier(null), 'unverified');
});

test('multi-source consensus returns null when no citations exist and exact spread otherwise', () => {
  assert.deepEqual(computeConsensusFromCitations([]), {
    consensusScore: null,
    scoreMin: null,
    scoreMax: null
  });
  const res = computeConsensusFromCitations([
    {
      sourceId: 'karpathy-jobs',
      sourceName: 'karpathy/jobs',
      metricName: 'exposure',
      rawValue: 8,
      rawScale: '0-10',
      normalizedScore: 8,
      normalizationNote: 'direct',
      sourceUrl: 'https://github.com/karpathy/jobs',
      excerpt: null,
      publishedAt: '2026-01-01T00:00:00Z'
    },
    {
      sourceId: 'microsoft-working-with-ai',
      sourceName: 'microsoft/working-with-ai',
      metricName: 'applicability',
      rawValue: 0.25,
      rawScale: '0-0.5',
      normalizedScore: normalizeMicrosoftApplicability(0.25),
      normalizationNote: 'raw * 20',
      sourceUrl: 'https://github.com/microsoft/working-with-ai',
      excerpt: null,
      publishedAt: '2025-07-10T00:00:00Z'
    }
  ]);
  assert.equal(res.consensusScore, 6.5);
  assert.equal(res.scoreMin, 5);
  assert.equal(res.scoreMax, 8);
  assert.equal(normalizeOpenAiExposure(0.84), 8.4);
});

test('validators reject SSRF/private URLs and accept valid submissions & webhooks', () => {
  const badSub = validateCommunitySubmission({
    submissionType: 'evidence_update',
    proposedTitleZh: '测试工程师',
    proposedTitleEn: 'QA Engineer',
    region: 'CN',
    sectorId: 'software-data-ai',
    proposedScore: 8.5,
    evidenceKind: 'academic_paper',
    sourceTitle: 'Local file leak',
    sourceUrl: 'http://127.0.0.1:8080/internal',
    rationale: 'Attempting SSRF private host should fail validation cleanly.'
  });
  assert.equal(badSub.ok, false);

  const okSub = validateCommunitySubmission({
    submissionType: 'evidence_update',
    occupationSlug: 'us-15-1252-software-developers',
    proposedTitleZh: '软件开发工程师',
    proposedTitleEn: 'Software Developers',
    region: 'US',
    sectorId: 'software-data-ai',
    proposedScore: 8.2,
    evidenceKind: 'academic_paper',
    sourceTitle: 'Anthropic Economic Index 2025',
    sourceUrl: 'https://www.anthropic.com/economic-index',
    rationale: 'Empirical Claude task distribution shows high coding automation share.'
  });
  assert.equal(okSub.ok, true);

  const badHook = validateWebhookSubscription({
    channel: 'slack',
    endpointUrl: 'http://hooks.slack.com/services/insecure',
    filter: { region: 'ALL', sectorId: 'ALL', tier: 'ALL' }
  });
  assert.equal(badHook.ok, false);

  const okHook = validateWebhookSubscription({
    channel: 'feishu',
    endpointUrl: 'https://open.feishu.cn/open-apis/bot/v2/hook/example-id',
    label: 'AI Job Shifts',
    filter: { region: 'CN', sectorId: 'software-data-ai', tier: 'core-displaced' }
  });
  assert.equal(okHook.ok, true);
});

test('feed serializers escape XML safely and emit valid RSS/Atom/JSON Feed', () => {
  const opts = {
    siteUrl: 'https://nxwvlab.github.io',
    feedUrl: 'https://nxwvlab.github.io/data/rss.xml',
    title: 'nextwave <verified> & open',
    description: 'Verifiable occupational AI ledger',
    updatedAt: '2026-12-18T00:00:00Z'
  };
  const items = [
    {
      id: 'id-1',
      url: 'https://nxwvlab.github.io/?occupation=test&a=1',
      title: 'R&D Engineer <T4>',
      summary: 'Summary with "quotes" & tags',
      publishedAt: '2026-12-18T00:00:00Z',
      tags: ['US', 'high-restructure']
    }
  ];
  const rss = buildRssXml(opts, items);
  assert.match(rss, /<rss version="2\.0"/);
  assert.match(rss, /&amp;/);
  const atom = buildAtomXml(opts, items);
  assert.match(atom, /<feed xmlns="http:\/\/www\.w3\.org\/2005\/Atom">/);
  const jf = buildJsonFeed(opts, items);
  assert.equal(jf.version, 'https://jsonfeed.org/version/1.1');
});

test('SSRF URL hardening rejects loopback ranges, trailing dots, CGNAT, IPv6, and credentials', () => {
  const blocked = [
    'https://127.0.0.2/hook',
    'https://0.1.2.3/hook',
    'https://localhost./hook',
    'https://foo.localhost/hook',
    'https://100.64.0.1/hook',
    'https://169.254.169.254/latest/meta-data/',
    'https://[::1]/hook',
    'https://user:pass@example.com/hook',
    'https://224.0.0.1/hook'
  ];
  for (const url of blocked) {
    assert.equal(isSafePublicHttpUrl(url), false, `Expected blocked SSRF URL: ${url}`);
  }
  assert.equal(isSafePublicHttpUrl('https://arxiv.org/abs/2507.07935'), true);
});

test('parseOccupationQueryParams handles NaN/malformed params safely and reconcileVerifiedSubmission is idempotent', () => {
  const parsed = parseOccupationQueryParams({ page: 'abc', limit: '-5', region: 'INVALID', onlyMultiSource: 'true' });
  assert.equal(parsed.page, 1);
  assert.equal(parsed.limit, 1);
  assert.equal(parsed.region, 'ALL');
  assert.equal(parsed.onlyMultiSource, true);

  const sub = {
    id: 'sub-42',
    submissionType: 'evidence_update',
    occupationSlug: 'global-emerging-ai-agent-orchestrator',
    proposedTitleZh: 'AI Agent 编排工程师',
    proposedTitleEn: 'AI Agent Orchestration Engineer',
    region: 'GLOBAL',
    sectorId: 'software-data-ai',
    proposedScore: 5.0,
    evidenceKind: 'academic_paper',
    sourceTitle: 'Agent Study',
    sourceUrl: 'https://arxiv.org/abs/2507.07935',
    rationale: 'Empirical evidence with clear source URL and reproducible metrics.',
    submitterHandle: null,
    status: 'verified',
    reviewerNote: null,
    createdAt: '2026-12-18T00:00:00Z',
    reviewedAt: '2026-12-18T00:00:00Z'
  };
  const first = reconcileVerifiedSubmission(null, sub, '2026-12-18T00:00:00Z');
  const second = reconcileVerifiedSubmission(first, sub, '2026-12-18T00:01:00Z');
  assert.equal(first.citations.length, 1);
  assert.equal(second.citations.length, 1);
  assert.equal(second.metrics.consensusScore, 5.0);
});

test('all 8 supported locales have complete taxonomy labels and localized search/sort support', () => {
  assert.equal(SUPPORTED_LOCALES.length, 8);
  assert.equal(LOCALE_REGISTRY.length, 8);
  for (const loc of SUPPORTED_LOCALES) {
    assert.equal(isSupportedLocale(loc), true);
    for (const tier of EXPOSURE_TIERS) {
      const copy = getTierCopy(tier.id, loc);
      assert.ok(copy.label.length > 0 && copy.compactLabel.length > 0 && copy.description.length > 0);
    }
    for (const sec of SECTORS) {
      const copy = getSectorCopy(sec.id, loc);
      assert.ok(copy.label.length > 0 && copy.shortLabel.length > 0);
    }
    for (const bar of BARRIER_TAGS) {
      assert.ok(getBarrierLabel(bar.id, loc).length > 0);
    }
  }
  assert.equal(isSupportedLocale('xx'), false);

  const sample = [
    {
      slug: 'us-software-developers',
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
      summaryEn: null,
      officialUrl: null,
      metrics: {
        consensusScore: 8.5,
        scoreMin: 8.5,
        scoreMax: 8.5,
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
      missingFields: [],
      updatedAt: '2026-12-29T00:00:00Z'
    }
  ];

  const foundJa = filterAllOccupations(
    sample,
    { q: 'ソフトウェア', sortBy: 'title_asc' },
    {
      locale: 'ja',
      getSearchText: () => 'ソフトウェア開発者',
      getSortTitle: () => 'ソフトウェア開発者'
    }
  );
  assert.equal(foundJa.length, 1);
});
