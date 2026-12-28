/**
 * Bilingual UI dictionary for nextwave (SRP: centralized zh-CN / en strings and locale formatter).
 * Depends on: @nextwave/shared Locale type.
 * Excludes: React components and API logic.
 */

import type { Locale } from '@nextwave/shared';

export interface UiMessages {
  intro: {
    headline: string;
    lede: string;
    latestPrefix: string;
    latestOccupations: string;
    latestSources: string;
    latestVersion: string;
    howToRead: string;
    browseCta: string;
    footerNote: string;
  };
  nav: {
    explorer: string;
    submit: string;
    subscribe: string;
    api: string;
    sources: string;
    searchPlaceholder: string;
    liveMode: string;
    staticMode: string;
    filtersToggle: string;
  };
  rail: {
    regionLabel: string;
    allRegions: string;
    regionCn: string;
    regionUs: string;
    regionGlobal: string;
    tiersHeading: string;
    allTiers: string;
    provenanceHeading: string;
    onlyMultiSource: string;
    onlyUnverified: string;
    sectorsHeading: string;
    allSectors: string;
    barriersHeading: string;
    resetAll: string;
  };
  workbench: {
    ledgerView: string;
    matrixView: string;
    sortLabel: string;
    sortScoreDesc: string;
    sortScoreAsc: string;
    sortCitationsDesc: string;
    sortEmploymentDesc: string;
    sortTitleAsc: string;
    showingPrefix: string;
    ofWord: string;
    occupationsUnit: string;
    liveSyncApiLabel: string;
    liveSyncRssLabel: string;
    copy: string;
    copied: string;
    subscribeSlice: string;
    colCode: string;
    colOccupation: string;
    colTierScore: string;
    colConsensus: string;
    colBarriers: string;
    colSources: string;
    colEmployment: string;
    colCompare: string;
    unverifiedBadge: string;
    submitGapCta: string;
    emptyTitle: string;
    emptyBody: string;
    emptyReset: string;
    prevPage: string;
    nextPage: string;
    compareTrayLabel: string;
    compareOpen: string;
    compareClear: string;
    compareLimitHint: string;
  };
  drawer: {
    close: string;
    consensusHeading: string;
    unverifiedHeading: string;
    unverifiedExplain: string;
    submitForRole: string;
    citationsHeading: string;
    noCitations: string;
    rawScore: string;
    normalized: string;
    viewSource: string;
    officialMetricsHeading: string;
    employmentDirect: string;
    employmentGroup: string;
    medianPay: string;
    outlook: string;
    education: string;
    empiricalUsage: string;
    humanExposure: string;
    verifiedLayoffs: string;
    noDataSubmit: string;
    communityHeading: string;
    noCommunitySubs: string;
    addCompare: string;
    removeCompare: string;
  };
  submit: {
    heading: string;
    lead: string;
    typeLabel: string;
    typeNew: string;
    typeEvidence: string;
    typeDispute: string;
    typeLayoff: string;
    slugLabel: string;
    titleZhLabel: string;
    titleEnLabel: string;
    regionLabel: string;
    sectorLabel: string;
    scoreLabel: string;
    scoreHint: string;
    evidenceKindLabel: string;
    sourceTitleLabel: string;
    sourceUrlLabel: string;
    rationaleLabel: string;
    handleLabel: string;
    submitWorkerCta: string;
    submitting: string;
    openGithubIssueCta: string;
    staticNotice: string;
    successTitle: string;
    successBody: string;
    queueHeading: string;
    queueEmpty: string;
  };
  subscribe: {
    heading: string;
    lead: string;
    feedsHeading: string;
    feedsLead: string;
    webhookHeading: string;
    webhookLead: string;
    channelLabel: string;
    endpointLabel: string;
    labelField: string;
    filterScopeLabel: string;
    registerCta: string;
    registering: string;
    secretNotice: string;
    unsubscribeNotice: string;
    verifySnippetHeading: string;
    staticWebhookNote: string;
  };
  api: {
    heading: string;
    lead: string;
    baseUrlLabel: string;
    tryItHeading: string;
    sendRequest: string;
    exportsHeading: string;
    exportsLead: string;
    snippetsHeading: string;
  };
  sources: {
    heading: string;
    lead: string;
    policyHeading: string;
    policyBody: string;
    changelogHeading: string;
    recordsUnit: string;
    shaLabel: string;
  };
}

export const MESSAGES: Record<Locale, UiMessages> = {
  'zh-CN': {
    intro: {
      headline: '哪些职业正在被 AI 改变，哪些依然难以替代？',
      lede: 'nextwave 是一本持续更新的职业图谱。我们把中国《国家职业分类大典》与美国 BLS、O*NET 等公开数据集放在一起，逐个职业标出 AI 替代的程度——每个分数都能点开看到出处，没有数据的职业就老实留空，等你来补。',
      latestPrefix: '本期数据',
      latestOccupations: '个职业',
      latestSources: '个公开数据源交叉核对',
      latestVersion: '数据版本',
      howToRead: '怎么读：分数 0–10，越高表示越容易被 AI 替代；T5 是核心替代，T1 是难以替代，T0 表示暂无可靠数据。点任意一行，可以看到每个分数的原始出处。',
      browseCta: '从下面的台账开始查你的职业',
      footerNote: 'nextwave 是开放数据项目：所有评分均可追溯到公开出处，缺失数据绝不编造。数据通过开放 API 与 RSS 免费提供。'
    },
    nav: {
      explorer: '职业台账',
      submit: '提交证据',
      subscribe: '订阅更新',
      api: '开放 API',
      sources: '出处与日志',
      searchPlaceholder: '搜索职业名称、国标码、SOC 编码… (按 / 聚焦)',
      liveMode: 'Worker + D1 实时模式',
      staticMode: '静态可验证快照',
      filtersToggle: '筛选'
    },
    rail: {
      regionLabel: '数据范围',
      allRegions: '全部',
      regionCn: '中国大典',
      regionUs: '美国 BLS/O*NET',
      regionGlobal: '2026 新兴',
      tiersHeading: '替代程度',
      allTiers: '全部等级',
      provenanceHeading: '数据出处',
      onlyMultiSource: '仅多数据源交叉验证',
      onlyUnverified: '仅暂无实证（待提交）',
      sectorsHeading: '行业（12 类）',
      allSectors: '全部行业',
      barriersHeading: '难以替代的原因',
      resetAll: '重置筛选'
    },
    workbench: {
      ledgerView: '台账',
      matrixView: '行业总览',
      sortLabel: '排序',
      sortScoreDesc: '替代分：高 → 低',
      sortScoreAsc: '替代分：低 → 高（最难替代优先）',
      sortCitationsDesc: '数据源数量优先',
      sortEmploymentDesc: '就业规模优先',
      sortTitleAsc: '名称 A–Z',
      showingPrefix: '当前匹配',
      ofWord: '/',
      occupationsUnit: '个职业',
      liveSyncApiLabel: '当前视图的 API',
      liveSyncRssLabel: '筛选 RSS',
      copy: '复制',
      copied: '已复制',
      subscribeSlice: '订阅这个视图的更新',
      colCode: '编码',
      colOccupation: '职业与细分归类',
      colTierScore: '分级 / 共识分',
      colConsensus: '跨源区间 (0–10)',
      colBarriers: '壁垒标签',
      colSources: '出处',
      colEmployment: '就业规模',
      colCompare: '对比',
      unverifiedBadge: '待提交出处',
      submitGapCta: '去补充',
      emptyTitle: '当前筛选条件下暂无匹配职业',
      emptyBody: '你可以放宽筛选条件，或直接将该细分职业提交至社区可验证队列。',
      emptyReset: '清空全部筛选',
      prevPage: '上一页',
      nextPage: '下一页',
      compareTrayLabel: '已选对比职业',
      compareOpen: '展开对比',
      compareClear: '清空',
      compareLimitHint: '最多同时对比 4 个职业'
    },
    drawer: {
      close: '关闭详情',
      consensusHeading: '多数据源共识评估',
      unverifiedHeading: '暂无权威开源数据集评分',
      unverifiedExplain: 'nextwave 拒绝编造缺失数据。欢迎提交学术论文、政府统计或行业报告链接来填补该职业空白。',
      submitForRole: '为此职业提交可验证证据',
      citationsHeading: '可验证数据出处与原始口径',
      noCitations: '尚未收录任何公开可核验评分来源。',
      rawScore: '原始值',
      normalized: '统一 0–10 折算',
      viewSource: '查看原始出处',
      officialMetricsHeading: '官方就业与实证指标（无数据项显式留空）',
      employmentDirect: '岗位就业人数 (BLS 2024)',
      employmentGroup: '大典中类估算 (七普 2020)',
      medianPay: '年薪中位数 (USD)',
      outlook: '2024–2034 就业展望',
      education: '典型学历门槛',
      empiricalUsage: '真实 AI 适用度 (Microsoft)',
      humanExposure: '专家任务暴露度 (OpenAI β)',
      verifiedLayoffs: '已核验 AI 裁员案例',
      noDataSubmit: '暂无可验证数据 · 补充',
      communityHeading: '社区提交与核验记录',
      noCommunitySubs: '暂无社区补充记录，欢迎提交第一条可查证线索。',
      addCompare: '加入对比',
      removeCompare: '移出对比'
    },
    submit: {
      heading: '提交证据',
      lead: '任何人都可补充新职业、更新替代实证、纠偏评分或提交企业 AI 裁员公告。所有提交必须附带可公开访问的原始出处链接。',
      typeLabel: '提交类型',
      typeNew: '新增未收录职业',
      typeEvidence: '补充实证数据 / 填补空白',
      typeDispute: '评分异议与校准',
      typeLayoff: '企业 AI 裁员官方公告线索',
      slugLabel: '关联职业 Slug（选填，点击具体职业“补充”会自动填入）',
      titleZhLabel: '职业中文名 *',
      titleEnLabel: '职业英文名（选填）',
      regionLabel: '所属区域',
      sectorLabel: '所属行业归类',
      scoreLabel: '建议评分 0–10（无评分数据请留空）',
      scoreHint: '仅当出处包含量化评估时填写；纯新闻/裁员/招聘事实请留空，绝不生硬打分。',
      evidenceKindLabel: '证据来源类型',
      sourceTitleLabel: '出处标题 / 论文或公告名 *',
      sourceUrlLabel: '可验证原始链接 (https://...) *',
      rationaleLabel: '可核验说明与关键摘录（至少 15 字）*',
      handleLabel: '署名 / GitHub ID（选填）',
      submitWorkerCta: '提交至 Cloudflare D1 核验队列',
      submitting: '正在提交校验…',
      openGithubIssueCta: '以 GitHub Issue / PR 模板提交',
      staticNotice: '当前运行在纯静态快照模式（如 GitHub Pages），你可一键生成结构化 GitHub Issue 提交，或在部署 Cloudflare Worker 后启用 D1 实时直写。',
      successTitle: '提交已进入可验证溯源队列',
      successBody: '审核通过后将自动写入职业记录、追加变更日志并触发反向订阅推送。',
      queueHeading: '近期社区提交队列',
      queueEmpty: '当前实时队列暂无记录（静态模式下请在 GitHub Issues 查看最新社区提案）。'
    },
    subscribe: {
      heading: '订阅更新',
      lead: '无需手动反复刷网页：按行业、区域或替代分级生成精准 RSS / Atom / JSON Feed，或注册 Webhook 在每次数据集更新与社区核验通过后自动推送。',
      feedsHeading: '精准过滤 RSS / Atom / JSON Feed',
      feedsLead: '以下订阅地址随你的筛选范围实时联动，可直接放入任意 RSS 阅读器、Follow、Inoreader 或自动化脚本。',
      webhookHeading: 'Webhook 反向推送（Cloudflare Cron + HMAC 签名）',
      webhookLead: '支持飞书、企业微信、Slack、Discord 与自定义 HTTPS 回调；每次推送携带 X-Nextwave-Signature-256 签名防伪造。',
      channelLabel: '推送通道',
      endpointLabel: 'HTTPS 回调地址 *',
      labelField: '订阅备注名（选填）',
      filterScopeLabel: '订阅过滤范围',
      registerCta: '创建 Webhook 反向订阅',
      registering: '正在注册…',
      secretNotice: 'HMAC-SHA256 签名密钥（仅展示一次，请妥善保存）：',
      unsubscribeNotice: '自助退订链接（DELETE）：',
      verifySnippetHeading: 'Webhook 签名验签示例 (Node.js)',
      staticWebhookNote: 'Webhook 实时注册需要连接到已部署的 Cloudflare Worker + D1 后端；RSS / Atom / JSON Feed 静态快照已在 GitHub Pages 立即可用。'
    },
    api: {
      heading: '开放 API 与数据下载',
      lead: '免费、免鉴权、CORS 全开放的公共数据接口，支持 Cloudflare R2 全量快照与 OpenAPI 3.1 规范。',
      baseUrlLabel: '当前 API 基址',
      tryItHeading: '在线试调（真实返回）',
      sendRequest: '发送请求',
      exportsHeading: '全量快照与机器可读协议（零成本 R2 / 静态归档）',
      exportsLead: '所有导出文件均携带上游 SHA-256 校验与出处 URL，适合直接导入 Python、Pandas、DuckDB 或 AI Agent。',
      snippetsHeading: '快速接入代码'
    },
    sources: {
      heading: '出处、方法与更新日志',
      lead: '每一条评分都可追溯到公开仓库、论文、原始文件 SHA-256 校验值及折算公式。',
      policyHeading: '我们的原则：不编造数据',
      policyBody: 'nextwave 仅接入可公开验证的原始数据集与带出处链接的社区实证。对于暂无权威公开数据的职业（如 2026 新兴岗位）或缺失字段（如国内分职业薪资、核验裁员数），界面严格以 null/待提交呈现并保留社区提交入口，绝不伪造百分比。',
      changelogHeading: '版本迭代与同步日志',
      recordsUnit: '条原始记录',
      shaLabel: 'SHA-256 指纹'
    }
  },
  en: {
    intro: {
      headline: 'Which jobs is AI changing — and which remain hard to replace?',
      lede: 'nextwave is a living atlas of occupations. We bring together China’s National Occupational Classification with US BLS and O*NET open datasets and mark, occupation by occupation, how exposed each one is to AI. Every score opens to its source; where no reliable data exists, we leave the space blank and invite you to fill it.',
      latestPrefix: 'This edition',
      latestOccupations: 'occupations',
      latestSources: 'public datasets cross-checked',
      latestVersion: 'dataset version',
      howToRead: 'How to read it: scores run 0–10, higher means more exposed to AI. T5 is core-displaced, T1 is hard to replace, T0 means no reliable data yet. Click any row to see where each score came from.',
      browseCta: 'Start with the ledger below — look up your occupation',
      footerNote: 'nextwave is an open-data project: every score traces to a public source, and missing data is never invented. The data is free via open API and RSS.'
    },
    nav: {
      explorer: 'Ledger',
      submit: 'Submit Evidence',
      subscribe: 'Subscribe',
      api: 'Open API',
      sources: 'Sources',
      searchPlaceholder: 'Search occupation, GB/SOC code, or subcategory… (press /)',
      liveMode: 'Live Worker + D1',
      staticMode: 'Static Verified Snapshot',
      filtersToggle: 'Filters'
    },
    rail: {
      regionLabel: 'Dataset Scope',
      allRegions: 'All',
      regionCn: 'China GB-2022',
      regionUs: 'US BLS / O*NET',
      regionGlobal: '2026 Emerging',
      tiersHeading: 'Exposure level',
      allTiers: 'All Tiers',
      provenanceHeading: 'Provenance Filters',
      onlyMultiSource: 'Multi-source verified only',
      onlyUnverified: 'Unverified gaps only',
      sectorsHeading: 'Unified Sectors (12)',
      allSectors: 'All Sectors',
      barriersHeading: 'Why it resists AI',
      resetAll: 'Reset filters'
    },
    workbench: {
      ledgerView: 'Ledger',
      matrixView: 'By sector',
      sortLabel: 'Sort',
      sortScoreDesc: 'Score: High → Low',
      sortScoreAsc: 'Score: Low → High (Safest first)',
      sortCitationsDesc: 'Most sources first',
      sortEmploymentDesc: 'Employment size',
      sortTitleAsc: 'Title A–Z',
      showingPrefix: 'Matching',
      ofWord: 'of',
      occupationsUnit: 'occupations',
      liveSyncApiLabel: 'Synced API',
      liveSyncRssLabel: 'Filtered RSS',
      copy: 'Copy',
      copied: 'Copied',
      subscribeSlice: 'Webhook this slice',
      colCode: 'Code',
      colOccupation: 'Occupation & Classification',
      colTierScore: 'Tier / Score',
      colConsensus: 'Source Spread (0–10)',
      colBarriers: 'Barriers',
      colSources: 'Sources',
      colEmployment: 'Workforce',
      colCompare: 'Compare',
      unverifiedBadge: 'Unverified gap',
      submitGapCta: 'Submit',
      emptyTitle: 'No occupations match the current filters',
      emptyBody: 'Broaden your filters, or submit a missing occupation directly to the open provenance queue.',
      emptyReset: 'Clear all filters',
      prevPage: 'Previous',
      nextPage: 'Next',
      compareTrayLabel: 'Compare selection',
      compareOpen: 'Compare side by side',
      compareClear: 'Clear',
      compareLimitHint: 'Select up to 4 roles'
    },
    drawer: {
      close: 'Close inspector',
      consensusHeading: 'Multi-Source Consensus',
      unverifiedHeading: 'No verified dataset score yet',
      unverifiedExplain: 'nextwave never fabricates missing scores. Submit a paper, official report, or public filing to close this gap.',
      submitForRole: 'Submit verifiable evidence for this role',
      citationsHeading: 'Verifiable Upstream Citations',
      noCitations: 'No public scoring sources ingested yet.',
      rawScore: 'Raw',
      normalized: 'Normalized 0–10',
      viewSource: 'Open source',
      officialMetricsHeading: 'Official & Empirical Metrics (nulls shown honestly)',
      employmentDirect: 'Direct employment (BLS 2024)',
      employmentGroup: 'Group estimate (CN 2020 Census)',
      medianPay: 'Annual median pay (USD)',
      outlook: '2024–2034 outlook',
      education: 'Entry education',
      empiricalUsage: 'Empirical Copilot applicability (Microsoft)',
      humanExposure: 'Human task exposure (OpenAI β)',
      verifiedLayoffs: 'Verified AI layoff filings',
      noDataSubmit: 'No verified data · Submit',
      communityHeading: 'Community Evidence Queue',
      noCommunitySubs: 'No community entries yet for this role.',
      addCompare: 'Pin to compare',
      removeCompare: 'Remove from compare'
    },
    submit: {
      heading: 'Submit evidence',
      lead: 'Anyone can propose a missing occupation, submit empirical studies, dispute a score, or log a cited corporate AI layoff filing. A public verifiable URL is required.',
      typeLabel: 'Submission Type',
      typeNew: 'Add missing occupation',
      typeEvidence: 'Add empirical evidence / close gap',
      typeDispute: 'Score calibration / dispute',
      typeLayoff: 'Cited corporate AI layoff filing',
      slugLabel: 'Target Occupation Slug (optional — auto-filled from any role)',
      titleZhLabel: 'Chinese Title *',
      titleEnLabel: 'English Title (optional)',
      regionLabel: 'Region',
      sectorLabel: 'Unified Sector',
      scoreLabel: 'Proposed Score 0–10 (leave blank if non-numeric)',
      scoreHint: 'Only enter a numeric score when the cited source provides one; never invent a percentage.',
      evidenceKindLabel: 'Evidence Category',
      sourceTitleLabel: 'Source Title / Paper / Filing Name *',
      sourceUrlLabel: 'Public Verifiable URL (https://...) *',
      rationaleLabel: 'Verifiable rationale & key excerpt (min 15 chars) *',
      handleLabel: 'Credit Handle / GitHub ID (optional)',
      submitWorkerCta: 'Submit to Cloudflare D1 Queue',
      submitting: 'Validating & submitting…',
      openGithubIssueCta: 'Submit via GitHub Issue / PR Template',
      staticNotice: 'Running on a static snapshot host (e.g. GitHub Pages). Submit instantly via the pre-filled GitHub Issue template, or connect a live Cloudflare Worker for direct D1 writes.',
      successTitle: 'Submission logged in provenance queue',
      successBody: 'Once verified, it updates the occupation record, appends to the changelog, and dispatches reverse-subscription webhooks.',
      queueHeading: 'Recent Community Submissions',
      queueEmpty: 'No live D1 queue entries yet (on static hosting, check GitHub Issues for active proposals).'
    },
    subscribe: {
      heading: 'Subscribe to updates',
      lead: 'Never poll manually: generate filtered RSS / Atom / JSON Feeds by sector, region, or tier, or register an HTTPS webhook notified automatically whenever verified data updates.',
      feedsHeading: 'Filtered RSS / Atom / JSON Feeds',
      feedsLead: 'Feed URLs update dynamically with your selected scope and work in any RSS reader, Follow, Inoreader, or automation workflow.',
      webhookHeading: 'Webhook Reverse Push (Cloudflare Cron + HMAC)',
      webhookLead: 'Supports Feishu/Lark, WeCom, Slack, Discord, and generic HTTPS endpoints signed with X-Nextwave-Signature-256.',
      channelLabel: 'Channel',
      endpointLabel: 'HTTPS Webhook URL *',
      labelField: 'Label (optional)',
      filterScopeLabel: 'Notification Scope',
      registerCta: 'Register Webhook Subscription',
      registering: 'Registering…',
      secretNotice: 'HMAC-SHA256 Signing Secret (shown once — store safely):',
      unsubscribeNotice: 'Self-service unsubscribe endpoint (DELETE):',
      verifySnippetHeading: 'HMAC Signature Verification (Node.js)',
      staticWebhookNote: 'Live webhook registration requires a deployed Cloudflare Worker + D1 endpoint; static RSS / Atom / JSON Feeds are already live on GitHub Pages.'
    },
    api: {
      heading: 'Open API & downloads',
      lead: 'Free, unauthenticated, CORS-open REST API backed by Cloudflare Workers, D1, and zero-egress R2 archival snapshots.',
      baseUrlLabel: 'Active API Base',
      tryItHeading: 'Interactive Request Runner',
      sendRequest: 'Run Request',
      exportsHeading: 'Bulk Snapshots & Agent Specs (R2 / Static Archive)',
      exportsLead: 'Every export preserves upstream SHA-256 hashes and citation URLs for direct use in Python, Pandas, DuckDB, or AI agents.',
      snippetsHeading: 'Quickstart Snippets'
    },
    sources: {
      heading: 'Sources, method & changelog',
      lead: 'Every score traces back to an open repository, paper, raw file SHA-256 digest, and explicit normalization rule.',
      policyHeading: 'Our rule: never invent data',
      policyBody: 'nextwave ingests only publicly verifiable datasets and cited community evidence. Unscored emerging roles and unavailable local metrics remain strictly null with an inline submission action—never fabricated.',
      changelogHeading: 'Dataset Sync & Verification Log',
      recordsUnit: 'upstream rows',
      shaLabel: 'SHA-256 Digest'
    }
  }
};
