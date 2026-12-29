/**
 * scripts/lib/ingestors.mjs (OCP + SRP: pluggable upstream dataset ingestor registry).
 * Adding a new upstream dataset (e.g. Anthropic Economic Index or ILO ISCO-08) requires appending a new ingestor object
 * without modifying the sync-datasets orchestrator.
 * Depends on: @nextwave/shared, scripts/lib/io.mjs, scripts/lib/dictionaries.mjs.
 * Excludes: file writing and feed serialization.
 */

import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  classifyExposureTier,
  computeConsensusFromCitations,
  normalizeMicrosoftApplicability,
  normalizeOpenAiExposure
} from '../../packages/shared/dist/index.js';
import {
  BLS_CATEGORY_TO_SECTOR,
  BLS_CATEGORY_ZH,
  CURATED_US_ZH_TITLES,
  EMERGING_UNVERIFIED_OCCUPATIONS,
  inferBarrierTags,
  mapChinaMiddleToSector,
  SOC_EXACT_TO_SECTOR,
  SOC_PREFIX_TO_SECTOR,
  SOC_PREFIX_ZH
} from './dictionaries.mjs';
import { fetchVerifiedText, parseCsv, parseOptionalNumber, slugify } from './io.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const I18N_DIR = resolve(__dirname, '../../data/i18n');

function loadCachedPack(locale) {
  const p = resolve(I18N_DIR, `${locale}.json`);
  if (!existsSync(p)) return null;
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
}

function computeMissingFields(metrics, officialUrl) {
  const missing = [];
  if (metrics.consensusScore === null) missing.push('consensusScore');
  if (metrics.empiricalApplicability === null) missing.push('empiricalApplicability');
  if (metrics.humanExpertExposure === null) missing.push('humanExpertExposure');
  if (metrics.employmentCount === null) missing.push('employmentCount');
  if (metrics.medianPayUsd === null) missing.push('medianPayUsd');
  if (metrics.verifiedLayoffCount === null) missing.push('verifiedLayoffCount');
  if (!officialUrl) missing.push('officialUrl');
  return missing;
}

/**
 * Ingestor 1: US SOC Cross-Linked Cohort (karpathy/jobs + microsoft/working-with-ai + openai/GPTs-are-GPTs)
 */
const usSocCrosslinkedIngestor = {
  id: 'us-soc-cohort',
  async ingest(nowIso) {
    const urls = {
      karpathyOcc: 'https://raw.githubusercontent.com/karpathy/jobs/master/occupations.csv',
      karpathyScores: 'https://raw.githubusercontent.com/karpathy/jobs/master/scores.json',
      msScores: 'https://raw.githubusercontent.com/microsoft/working-with-ai/main/ai_applicability_scores.csv',
      openaiOcc: 'https://raw.githubusercontent.com/openai/GPTs-are-GPTs/main/data/occ_level.csv'
    };

    const [kOccFile, kScoresFile, msFile, oaFile] = await Promise.all([
      fetchVerifiedText(urls.karpathyOcc),
      fetchVerifiedText(urls.karpathyScores),
      fetchVerifiedText(urls.msScores),
      fetchVerifiedText(urls.openaiOcc)
    ]);

    const kOccRows = parseCsv(kOccFile.text);
    const kScoreBySlug = new Map(JSON.parse(kScoresFile.text).map((item) => [item.slug, item]));
    const msRows = parseCsv(msFile.text);
    const oaRows = parseCsv(oaFile.text);

    const bySoc = new Map();

    for (const row of kOccRows) {
      const soc = (row.soc_code || '').trim();
      const key = soc || `bls-${row.slug}`;
      const scoreEntry = kScoreBySlug.get(row.slug);
      const citations = [];
      if (scoreEntry && Number.isFinite(Number(scoreEntry.exposure))) {
        citations.push({
          sourceId: 'karpathy-jobs',
          sourceName: 'karpathy/jobs (US BLS OOH)',
          metricName: 'AI Exposure Score',
          rawValue: Number(scoreEntry.exposure),
          rawScale: '0–10',
          normalizedScore: Number(scoreEntry.exposure),
          normalizationNote: 'Direct 0–10 scale from BLS OOH task rubric',
          sourceUrl: row.url || 'https://github.com/karpathy/jobs',
          excerpt: scoreEntry.rationale || null,
          publishedAt: '2025-03-01T00:00:00Z'
        });
      }
      bySoc.set(key, {
        slug: `us-${slugify(soc || row.slug)}-${slugify(row.slug)}`,
        code: soc || row.slug,
        classificationSystem: 'US-BLS',
        titleZh: CURATED_US_ZH_TITLES[soc] || CURATED_US_ZH_TITLES[row.slug] || row.title,
        titleEn: row.title,
        sectorId: SOC_EXACT_TO_SECTOR[soc] || BLS_CATEGORY_TO_SECTOR[row.category] || 'finance-business-admin',
        subCategoryZh: BLS_CATEGORY_ZH[row.category] || row.category,
        subCategoryEn: row.category.replace(/-/g, ' '),
        summaryEn: scoreEntry?.rationale || null,
        officialUrl: row.url || null,
        employmentCount: parseOptionalNumber(row.num_jobs_2024),
        medianPayUsd: parseOptionalNumber(row.median_pay_annual),
        outlookPct: parseOptionalNumber(row.outlook_pct),
        entryEducation: row.entry_education || null,
        empiricalApplicability: null,
        humanExpertExposure: null,
        citations
      });
    }

    for (const row of msRows) {
      const soc = (row['SOC Code'] || '').trim();
      const rawVal = parseOptionalNumber(row.ai_applicability_score);
      if (!soc || rawVal === null) continue;
      const citation = {
        sourceId: 'microsoft-working-with-ai',
        sourceName: 'microsoft/working-with-ai (NeurIPS)',
        metricName: 'Empirical AI Applicability (Bing Copilot)',
        rawValue: Math.round(rawVal * 10000) / 10000,
        rawScale: '0.00–0.50 observed empirical index',
        normalizedScore: normalizeMicrosoftApplicability(rawVal),
        normalizationNote: 'Normalized via min(10, raw / 0.50 × 10); max observed is 0.4922',
        sourceUrl: 'https://github.com/microsoft/working-with-ai/blob/main/ai_applicability_scores.csv',
        excerpt: `Empirical real-world usage applicability across 200k anonymized Copilot tasks: ${(rawVal * 100).toFixed(1)}% index.`,
        publishedAt: '2025-07-10T00:00:00Z'
      };
      const existing = bySoc.get(soc);
      if (existing) {
        existing.empiricalApplicability = Math.round(rawVal * 10000) / 10000;
        existing.citations.push(citation);
      } else {
        const prefix = soc.slice(0, 2);
        bySoc.set(soc, {
          slug: `us-${slugify(soc)}-${slugify(row.title)}`,
          code: soc,
          classificationSystem: 'US-ONET',
          titleZh: CURATED_US_ZH_TITLES[soc] || row.title,
          titleEn: row.title,
          sectorId: SOC_EXACT_TO_SECTOR[soc] || SOC_PREFIX_TO_SECTOR[prefix] || 'finance-business-admin',
          subCategoryZh: SOC_PREFIX_ZH[prefix] || `O*NET SOC ${prefix}`,
          subCategoryEn: `O*NET SOC ${prefix}`,
          summaryEn: null,
          officialUrl: `https://www.onetonline.org/link/summary/${soc}.00`,
          employmentCount: null,
          medianPayUsd: null,
          outlookPct: null,
          entryEducation: null,
          empiricalApplicability: Math.round(rawVal * 10000) / 10000,
          humanExpertExposure: null,
          citations: [citation]
        });
      }
    }

    const oaGrouped = new Map();
    for (const row of oaRows) {
      const fullCode = (row['O*NET-SOC Code'] || '').trim();
      const soc = fullCode.split('.')[0];
      const humanBeta = parseOptionalNumber(row.human_rating_beta);
      const gptBeta = parseOptionalNumber(row.dv_rating_beta);
      if (!soc || (humanBeta === null && gptBeta === null)) continue;
      const bucket = oaGrouped.get(soc) || { title: row.Title, humanBetas: [], gptBetas: [], fullCode };
      if (humanBeta !== null) bucket.humanBetas.push(humanBeta);
      if (gptBeta !== null) bucket.gptBetas.push(gptBeta);
      oaGrouped.set(soc, bucket);
    }

    for (const [soc, bucket] of oaGrouped.entries()) {
      const avgHuman = bucket.humanBetas.length
        ? bucket.humanBetas.reduce((a, b) => a + b, 0) / bucket.humanBetas.length
        : null;
      const avgGpt = bucket.gptBetas.length
        ? bucket.gptBetas.reduce((a, b) => a + b, 0) / bucket.gptBetas.length
        : null;
      const primaryBeta = avgHuman ?? avgGpt;
      if (primaryBeta === null) continue;
      const citation = {
        sourceId: 'openai-gpts-are-gpts',
        sourceName: 'openai/GPTs-are-GPTs (OpenAI & UPenn)',
        metricName: avgHuman !== null ? 'Human Annotator Exposure (β = E1 + 0.5·E2)' : 'GPT-4 Exposure (β)',
        rawValue: Math.round(primaryBeta * 1000) / 1000,
        rawScale: '0.00–1.00 task share',
        normalizedScore: normalizeOpenAiExposure(primaryBeta),
        normalizationNote: 'Direct linear scaling raw β × 10 to 0–10 scale',
        sourceUrl: 'https://github.com/openai/GPTs-are-GPTs/blob/main/data/occ_level.csv',
        excerpt: `Human β=${avgHuman !== null ? avgHuman.toFixed(2) : 'N/A'}, GPT-4 β=${avgGpt !== null ? avgGpt.toFixed(2) : 'N/A'} across O*NET tasks.`,
        publishedAt: '2023-03-27T00:00:00Z'
      };
      const existing = bySoc.get(soc);
      if (existing) {
        existing.humanExpertExposure = avgHuman !== null ? Math.round(avgHuman * 1000) / 1000 : null;
        existing.citations.push(citation);
      } else {
        const prefix = soc.slice(0, 2);
        bySoc.set(soc, {
          slug: `us-${slugify(soc)}-${slugify(bucket.title)}`,
          code: soc,
          classificationSystem: 'US-ONET',
          titleZh: CURATED_US_ZH_TITLES[soc] || bucket.title,
          titleEn: bucket.title,
          sectorId: SOC_EXACT_TO_SECTOR[soc] || SOC_PREFIX_TO_SECTOR[prefix] || 'finance-business-admin',
          subCategoryZh: SOC_PREFIX_ZH[prefix] || `O*NET SOC ${prefix}`,
          subCategoryEn: `O*NET SOC ${prefix}`,
          summaryEn: null,
          officialUrl: `https://www.onetonline.org/link/summary/${bucket.fullCode}`,
          employmentCount: null,
          medianPayUsd: null,
          outlookPct: null,
          entryEducation: null,
          empiricalApplicability: null,
          humanExpertExposure: avgHuman !== null ? Math.round(avgHuman * 1000) / 1000 : null,
          citations: [citation]
        });
      }
    }

    const zhPack = loadCachedPack('zh-CN');
    const occupations = Array.from(bySoc.values()).map((item) => {
      const { consensusScore, scoreMin, scoreMax } = computeConsensusFromCitations(item.citations);
      const metrics = {
        consensusScore,
        scoreMin,
        scoreMax,
        empiricalApplicability: item.empiricalApplicability,
        humanExpertExposure: item.humanExpertExposure,
        employmentCount: item.employmentCount,
        employmentGroupEstimate: null,
        employmentGroupLabel: null,
        medianPayUsd: item.medianPayUsd,
        outlookPct: item.outlookPct,
        entryEducation: item.entryEducation,
        verifiedLayoffCount: null
      };
      return {
        slug: item.slug,
        code: item.code,
        classificationSystem: item.classificationSystem,
        region: 'US',
        titleZh: zhPack?.titles?.[item.slug] || item.titleZh,
        titleEn: item.titleEn,
        sectorId: item.sectorId,
        subCategoryZh: zhPack?.usSubCategories?.[item.subCategoryEn] || item.subCategoryZh,
        subCategoryEn: item.subCategoryEn,
        tier: classifyExposureTier(consensusScore),
        verificationStatus: consensusScore !== null ? 'verified' : 'unverified',
        barrierTags: inferBarrierTags({
          sectorId: item.sectorId,
          consensusScore,
          empiricalApplicability: item.empiricalApplicability,
          isEmerging: false
        }),
        summaryZh: item.summaryEn ? zhPack?.summariesBySlug?.[item.slug] || null : null,
        summaryEn: item.summaryEn,
        officialUrl: item.officialUrl,
        metrics,
        citations: item.citations,
        missingFields: computeMissingFields(metrics, item.officialUrl),
        updatedAt: nowIso
      };
    });

    const sources = [
      {
        id: 'karpathy-jobs',
        name: 'karpathy/jobs',
        organization: 'Andrej Karpathy · US Bureau of Labor Statistics (BLS OOH)',
        region: 'US',
        classificationSystem: 'US-BLS',
        repoUrl: 'https://github.com/karpathy/jobs',
        rawDataUrl: urls.karpathyScores,
        paperOrDocUrl: 'https://karpathy.ai/jobs/',
        license: 'MIT',
        methodology: {
          zh: '基于美国劳工统计局《职业展望手册》（BLS OOH）342 个职业官方描述、2024 就业人数、2034 预测与薪资中位数，按数字任务暴露度给出 0–10 评分及逐条理由。',
          en: 'Scores 342 US BLS Occupational Outlook Handbook roles (0–10) with explicit rationales alongside official 2024 employment, 2034 projections, and median pay.'
        },
        scaleDescription: {
          zh: '原始分 0–10（附逐岗位文字理由与 BLS 官方链接）',
          en: 'Native 0–10 exposure score with per-role rationale and BLS OOH URL'
        },
        recordCount: kOccRows.length,
        sha256: kScoresFile.sha256,
        fetchedAt: nowIso
      },
      {
        id: 'microsoft-working-with-ai',
        name: 'microsoft/working-with-ai',
        organization: 'Microsoft Research (NeurIPS Paper)',
        region: 'US',
        classificationSystem: 'US-ONET',
        repoUrl: 'https://github.com/microsoft/working-with-ai',
        rawDataUrl: urls.msScores,
        paperOrDocUrl: 'https://arxiv.org/abs/2507.07935',
        license: 'MIT / Research Open Data',
        methodology: {
          zh: '基于 20 万条真实匿名 Bing Copilot 对话映射到 785 个 O*NET 职业任务，测算真实使用中的 AI 适用度（排除物理操作任务）。',
          en: 'Maps 200,000 real anonymized Bing Copilot conversations onto 785 O*NET occupations to measure empirical non-physical AI applicability.'
        },
        scaleDescription: {
          zh: '原始适用度 0.00–0.4922；跨源对比按 raw / 0.50 × 10 透明换算并保留原始值',
          en: 'Raw empirical score 0.00–0.4922; normalized linearly via raw / 0.50 × 10 while retaining raw value'
        },
        recordCount: msRows.length,
        sha256: msFile.sha256,
        fetchedAt: nowIso
      },
      {
        id: 'openai-gpts-are-gpts',
        name: 'openai/GPTs-are-GPTs',
        organization: 'OpenAI · University of Pennsylvania',
        region: 'US',
        classificationSystem: 'US-ONET',
        repoUrl: 'https://github.com/openai/GPTs-are-GPTs',
        rawDataUrl: urls.openaiOcc,
        paperOrDocUrl: 'https://arxiv.org/abs/2303.10130',
        license: 'Open Research Data (GitHub)',
        methodology: {
          zh: '由人类专家与 GPT-4 分别按 O*NET 任务标注 LLM 直接加速（E1）与结合外部软件加速（E2）比例，形成 β = E1 + 0.5·E2 职业暴露度。',
          en: 'Human annotators and GPT-4 score O*NET tasks for direct LLM acceleration (E1) and LLM-powered tooling (E2), yielding occupation exposure β = E1 + 0.5·E2.'
        },
        scaleDescription: {
          zh: '原始比例 0.00–1.00（β 指数）；按 β × 10 线性映射至 0–10 对比轴',
          en: 'Raw task share 0.00–1.00 (β index); scaled linearly by β × 10 onto 0–10 comparison axis'
        },
        recordCount: oaRows.length,
        sha256: oaFile.sha256,
        fetchedAt: nowIso
      }
    ];

    return { occupations, sources };
  }
};

/**
 * Ingestor 2: China 2022 Official Occupational Classification (Optima-Chat/china-jobs)
 */
const china2022Ingestor = {
  id: 'optima-china-jobs',
  async ingest(nowIso) {
    const urls = {
      scores: 'https://raw.githubusercontent.com/Optima-Chat/china-jobs/main/data/scores.json',
      raw: 'https://raw.githubusercontent.com/Optima-Chat/china-jobs/main/data/occupations_raw.json',
      emp: 'https://raw.githubusercontent.com/Optima-Chat/china-jobs/main/data/employment_by_occupation.json'
    };

    const [scoresFile, rawFile, empFile] = await Promise.all([
      fetchVerifiedText(urls.scores),
      fetchVerifiedText(urls.raw),
      fetchVerifiedText(urls.emp)
    ]);

    const scoresPayload = JSON.parse(scoresFile.text);
    const rawPayload = JSON.parse(rawFile.text);
    const empPayload = JSON.parse(empFile.text);

    const empByMiddleName = new Map();
    for (const row of empPayload.categories ?? []) {
      if (row.middle_category && Number.isFinite(Number(row.employment_estimated))) {
        empByMiddleName.set(row.middle_category.replace(/\s+/g, ''), Number(row.employment_estimated));
      }
    }

    const majorMap = rawPayload.major_categories || {};
    const middleMap = rawPayload.middle_categories || {};
    const minorMap = rawPayload.minor_categories || {};
    const rubric = scoresPayload.metadata?.rubric || {};
    const officialUrl = 'https://github.com/Optima-Chat/china-jobs/blob/main/data/occupations_raw.json';

    const enPack = loadCachedPack('en');
    const occupations = (scoresPayload.scores || []).map((entry) => {
      const score = parseOptionalNumber(entry.score);
      const majorName = majorMap[entry.major] || `大类 ${entry.major}`;
      const middleName = (middleMap[entry.middle] || `中类 ${entry.middle}`).replace(/\s+/g, '');
      const minorName = (minorMap[entry.minor] || '')
        .replace(/\s+/g, '')
        .replace(/\d+-\d+-\d+-\d+.*$/, '')
        .trim();
      const sectorId = mapChinaMiddleToSector(entry.major, entry.middle, entry.minor, entry.name);
      const empGroup = empByMiddleName.get(middleName) ?? null;

      const rubricText =
        score === null
          ? null
          : score <= 1
            ? rubric['0-1']
            : score <= 3
              ? rubric['2-3']
              : score <= 5
                ? rubric['4-5']
                : score <= 7
                  ? rubric['6-7']
                  : score <= 9
                    ? rubric['8-9']
                    : rubric['10'];

      const citations =
        score !== null
          ? [
              {
                sourceId: 'optima-china-jobs',
                sourceName: 'Optima-Chat/china-jobs (国家职业分类大典 2022)',
                metricName: 'AI 替代可能性评分',
                rawValue: score,
                rawScale: '0–10',
                normalizedScore: score,
                normalizationNote: 'Direct 0–10 rubric score mapped to GB 2022 occupational catalog',
                sourceUrl: 'https://github.com/Optima-Chat/china-jobs/blob/main/data/scores.json',
                excerpt: rubricText || `${majorName} · ${middleName}`,
                publishedAt: '2025-03-15T00:00:00Z'
              }
            ]
          : [];

      const { consensusScore, scoreMin, scoreMax } = computeConsensusFromCitations(citations);
      const metrics = {
        consensusScore,
        scoreMin,
        scoreMax,
        empiricalApplicability: null,
        humanExpertExposure: null,
        employmentCount: null,
        employmentGroupEstimate: empGroup,
        employmentGroupLabel: empGroup !== null ? `七普中类估算：${middleName}` : null,
        medianPayUsd: null,
        outlookPct: null,
        entryEducation: null,
        verifiedLayoffCount: null
      };

      const slug = `cn-${entry.code.toLowerCase()}`;
      const subCategoryZh =
        minorName && minorName !== middleName ? `${middleName} / ${minorName}` : middleName;
      const majorEn = enPack?.cnParts?.[majorName] || majorName;
      const middleEn = enPack?.cnParts?.[middleName] || middleName;
      const minorEn = minorName ? enPack?.cnParts?.[minorName] || minorName : '';
      const subCategoryEn =
        enPack?.cnParts?.[middleName]
          ? minorEn && minorEn !== middleEn
            ? `${middleEn} / ${minorEn}`
            : middleEn
          : `GB ${entry.middle} (${middleName})`;
      const rubricEn = rubricText ? enPack?.cnRubrics?.[rubricText] || null : null;
      const summaryEn =
        enPack?.cnParts?.[majorName] || rubricEn
          ? rubricEn
            ? `${majorEn} · ${middleEn}. ${rubricEn}`
            : `${majorEn} · ${middleEn}`
          : null;

      return {
        slug,
        code: entry.code,
        classificationSystem: 'CN-2022',
        region: 'CN',
        titleZh: entry.name,
        titleEn: enPack?.titles?.[slug] || `CN-2022 ${entry.code} · ${entry.name}`,
        sectorId,
        subCategoryZh,
        subCategoryEn,
        tier: classifyExposureTier(consensusScore),
        verificationStatus: consensusScore !== null ? 'verified' : 'unverified',
        barrierTags: inferBarrierTags({
          sectorId,
          consensusScore,
          empiricalApplicability: null,
          isEmerging: false
        }),
        summaryZh: rubricText ? `${majorName} · ${middleName}。${rubricText}` : `${majorName} · ${middleName}`,
        summaryEn,
        officialUrl,
        metrics,
        citations,
        missingFields: computeMissingFields(metrics, officialUrl),
        updatedAt: nowIso
      };
    });

    const sources = [
      {
        id: 'optima-china-jobs',
        name: 'Optima-Chat/china-jobs',
        organization: 'Optima-Chat (基于人社部《国家职业分类大典 2022》与国家统计局七普表 4-6)',
        region: 'CN',
        classificationSystem: 'CN-2022',
        repoUrl: 'https://github.com/Optima-Chat/china-jobs',
        rawDataUrl: urls.scores,
        paperOrDocUrl: 'https://optima-chat.github.io/china-jobs/',
        license: 'Open Source (GitHub)',
        methodology: {
          zh: '覆盖中国 2022 版《职业分类大典》全部 1,639 个职业，按中类基线与逐职业覆写给出 0–10 替代可能性评分，并结合第七次全国人口普查表 4-6 估算中类就业规模。',
          en: 'Covers all 1,639 roles in China’s 2022 National Occupational Classification on a 0–10 rubric paired with 2020 7th National Census middle-category employment estimates.'
        },
        scaleDescription: {
          zh: '原始分 0–10（0–1 几乎不可替代，8–10 高度可替代）',
          en: 'Native 0–10 scale (0–1 near-irreplaceable, 8–10 highly automatable)'
        },
        recordCount: occupations.length,
        sha256: scoresFile.sha256,
        fetchedAt: nowIso
      }
    ];

    return { occupations, sources };
  }
};

/**
 * Ingestor 3: Intentionally Unscored Emerging Roles (explicitly invites community evidence)
 */
const emergingUnverifiedIngestor = {
  id: 'emerging-unverified',
  async ingest(nowIso) {
    const occupations = EMERGING_UNVERIFIED_OCCUPATIONS.map((emg) => {
      const metrics = {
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
      };
      return {
        slug: emg.slug,
        code: emg.code,
        classificationSystem: 'GLOBAL-EMERGING',
        region: 'GLOBAL',
        titleZh: emg.titleZh,
        titleEn: emg.titleEn,
        sectorId: emg.sectorId,
        subCategoryZh: emg.subCategoryZh,
        subCategoryEn: emg.subCategoryEn,
        tier: 'unverified',
        verificationStatus: 'unverified',
        barrierTags: ['emerging-2026'],
        summaryZh: emg.summaryZh,
        summaryEn: emg.summaryEn,
        officialUrl: null,
        metrics,
        citations: [],
        missingFields: computeMissingFields(metrics, null),
        updatedAt: nowIso
      };
    });
    return { occupations, sources: [] };
  }
};

export const UPSTREAM_INGESTORS = [
  china2022Ingestor,
  usSocCrosslinkedIngestor,
  emergingUnverifiedIngestor
];
