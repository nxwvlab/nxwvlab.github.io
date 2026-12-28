/**
 * SubmitEvidenceView (SRP: open community evidence submission form with shared validation, D1 queue submission, and GitHub Issue/PR fallback).
 * Depends on: @nextwave/shared, api/client.ts, i18n/messages.ts.
 * Excludes: explorer table filtering.
 */

import { useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, GitPullRequest, Send } from 'lucide-react';
import {
  SECTORS,
  validateCommunitySubmission,
  type CommunitySubmissionInput,
  type CommunitySubmissionRecord,
  type EvidenceKind,
  type Locale,
  type OccupationRecord,
  type RegionScope,
  type SectorId
} from '@nextwave/shared';
import {
  buildGithubIssueSubmissionUrl,
  type ApiRuntimeMode
} from '../api/client.js';
import { useNextwaveClient } from '../api/ClientContext.js';
import type { UiMessages } from '../i18n/messages.js';

interface SubmitEvidenceViewProps {
  prefillOccupation: OccupationRecord | null;
  runtimeMode: ApiRuntimeMode;
  locale: Locale;
  messages: UiMessages;
}

export function SubmitEvidenceView({
  prefillOccupation,
  runtimeMode,
  locale,
  messages
}: SubmitEvidenceViewProps) {
  const client = useNextwaveClient();
  const [submissionType, setSubmissionType] =
    useState<CommunitySubmissionInput['submissionType']>('evidence_update');
  const [occupationSlug, setOccupationSlug] = useState('');
  const [proposedTitleZh, setProposedTitleZh] = useState('');
  const [proposedTitleEn, setProposedTitleEn] = useState('');
  const [region, setRegion] = useState<RegionScope>('CN');
  const [sectorId, setSectorId] = useState<SectorId>('software-data-ai');
  const [proposedScore, setProposedScore] = useState('');
  const [evidenceKind, setEvidenceKind] = useState<EvidenceKind>('academic_paper');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');
  const [rationale, setRationale] = useState('');
  const [submitterHandle, setSubmitterHandle] = useState('');

  const [errors, setErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState<CommunitySubmissionRecord | null>(null);
  const [queue, setQueue] = useState<CommunitySubmissionRecord[]>([]);

  useEffect(() => {
    if (prefillOccupation) {
      setSubmissionType(
        prefillOccupation.verificationStatus === 'unverified' ? 'evidence_update' : 'score_dispute'
      );
      setOccupationSlug(prefillOccupation.slug);
      setProposedTitleZh(prefillOccupation.titleZh);
      setProposedTitleEn(prefillOccupation.titleEn);
      setRegion(prefillOccupation.region);
      setSectorId(prefillOccupation.sectorId);
    }
  }, [prefillOccupation]);

  useEffect(() => {
    client.listSubmissions().then(setQueue).catch(() => {});
  }, [client, receipt]);

  const buildDraftPayload = (): CommunitySubmissionInput => ({
    submissionType,
    occupationSlug: occupationSlug.trim() || null,
    proposedTitleZh: proposedTitleZh.trim(),
    proposedTitleEn: proposedTitleEn.trim(),
    region,
    sectorId,
    proposedScore: proposedScore.trim() === '' ? null : Number(proposedScore),
    evidenceKind,
    sourceTitle: sourceTitle.trim(),
    sourceUrl: sourceUrl.trim(),
    rationale: rationale.trim(),
    submitterHandle: submitterHandle.trim() || null
  });

  const handleWorkerSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors([]);
    setReceipt(null);

    const validated = validateCommunitySubmission(buildDraftPayload());
    if (!validated.ok) {
      setErrors(validated.errors);
      return;
    }

    setSubmitting(true);
    try {
      const res = await client.createSubmission(validated.data);
      if (!res.ok) {
        setErrors(res.errors);
      } else {
        setReceipt(res.data);
        setSourceTitle('');
        setSourceUrl('');
        setRationale('');
        setProposedScore('');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const githubIssueUrl = buildGithubIssueSubmissionUrl(buildDraftPayload());

  return (
    <div className="mx-auto max-w-[1100px] px-4 pt-12 pb-4 sm:px-6">
      <div className="border-b border-[#e2dac7] pb-4">
        <h1 className="nw-serif text-3xl text-[#26211a]">{messages.submit.heading}</h1>
        <p className="mt-3 max-w-[72ch] text-base leading-relaxed text-[#4d463b]">
          {messages.submit.lead}
        </p>
      </div>

      {runtimeMode === 'static_snapshot' && (
        <div className="mt-6 rounded-md bg-[#f3eee1] px-5 py-4 text-sm leading-relaxed text-[#4d463b]">
          {messages.submit.staticNotice}
        </div>
      )}

      <div className="mt-10 grid gap-12 border-t-2 border-[#26211a] pt-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)]">
        {/* Submission Form */}
        <form
          onSubmit={handleWorkerSubmit}
          className="space-y-5 text-sm"
        >
          {errors.length > 0 && (
            <div className="rounded border border-[#e6b4b2] bg-[#fdf2f2] p-3 text-[#b92b27]">
              <ul className="list-disc space-y-1 pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {receipt && (
            <div className="rounded border border-[#a9d5ce] bg-[#eef8f6] p-3.5 text-[#186a60]">
              <div className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.75} />
                <span>{messages.submit.successTitle}</span>
              </div>
              <p className="mt-1 text-[#244c47]">{messages.submit.successBody}</p>
              <div className="nw-mono mt-1.5 text-[13px] text-[#26211a]">
                Receipt ID: <strong>{receipt.id}</strong> ({receipt.status})
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.typeLabel}</span>
              <select
                value={submissionType}
                onChange={(e) =>
                  setSubmissionType(e.target.value as CommunitySubmissionInput['submissionType'])
                }
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                <option value="evidence_update">{messages.submit.typeEvidence}</option>
                <option value="new_occupation">{messages.submit.typeNew}</option>
                <option value="score_dispute">{messages.submit.typeDispute}</option>
                <option value="layoff_filing">{messages.submit.typeLayoff}</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.evidenceKindLabel}</span>
              <select
                value={evidenceKind}
                onChange={(e) => setEvidenceKind(e.target.value as EvidenceKind)}
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                <option value="academic_paper">Academic Paper / 学术论文 (arXiv / Nature / NBER)</option>
                <option value="open_dataset">Open Dataset / 开源数据集 (GitHub / HuggingFace)</option>
                <option value="government_report">Government / Official Statistics / 政府统计公报</option>
                <option value="corporate_filing">Corporate Filing / 上市公司公告或 WARN 裁员记录</option>
                <option value="verified_news">Verified Investigative Media / 权威媒体核查报道</option>
                <option value="field_report">Industry Field Survey / 行业实测调研报告</option>
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.titleZhLabel}</span>
              <input
                type="text"
                required
                value={proposedTitleZh}
                onChange={(e) => setProposedTitleZh(e.target.value)}
                placeholder="例如：AI Agent 编排工程师"
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.titleEnLabel}</span>
              <input
                type="text"
                value={proposedTitleEn}
                onChange={(e) => setProposedTitleEn(e.target.value)}
                placeholder="e.g. AI Agent Orchestration Engineer"
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.regionLabel}</span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionScope)}
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                <option value="CN">CN (中国)</option>
                <option value="US">US (美国)</option>
                <option value="GLOBAL">GLOBAL (全球/新兴)</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.sectorLabel}</span>
              <select
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value as SectorId)}
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a]"
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} {locale === 'zh-CN' ? s.label.zh : s.label.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.scoreLabel}</span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={proposedScore}
                onChange={(e) => setProposedScore(e.target.value)}
                placeholder="0.0 – 10.0 / N/A"
                className="nw-mono h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
              />
            </label>
          </div>
          <p className="-mt-2 text-[13px] text-[#655c4e]">{messages.submit.scoreHint}</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.sourceTitleLabel}</span>
              <input
                type="text"
                required
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="例如：Anthropic Economic Index 2026 Report"
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.sourceUrlLabel}</span>
              <input
                type="url"
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://arxiv.org/abs/..."
                className="nw-mono h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.rationaleLabel}</span>
            <textarea
              required
              rows={4}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder="摘录论文结论、统计口径、样本量或公告中的具体替代/新增任务数据…"
              className="w-full rounded-md border border-[#bfb193] bg-[#fffdf7] p-3 text-sm leading-relaxed text-[#26211a] placeholder:text-[#756a59]"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.slugLabel}</span>
              <input
                type="text"
                value={occupationSlug}
                onChange={(e) => setOccupationSlug(e.target.value)}
                placeholder="e.g. global-emerging-ai-agent-orchestrator"
                className="nw-mono h-11 w-full rounded-md border border-[#bfb193] bg-[#f6f1e6] px-3 text-sm text-[#4d463b] placeholder:text-[#756a59]"
              />
            </label>
            <label className="block">
              <span className="mb-1 block font-semibold text-[#26211a]">{messages.submit.handleLabel}</span>
              <input
                type="text"
                value={submitterHandle}
                onChange={(e) => setSubmitterHandle(e.target.value)}
                placeholder="@github-handle"
                className="h-11 w-full rounded-md border border-[#bfb193] bg-[#fffdf7] px-3 text-sm text-[#26211a] placeholder:text-[#756a59]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={submitting || runtimeMode !== 'worker_d1'}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#26211a] px-5 py-2.5 text-sm font-semibold text-[#faf7f0] hover:bg-[#3b352b] transition-colors disabled:cursor-not-allowed disabled:opacity-45"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{submitting ? messages.submit.submitting : messages.submit.submitWorkerCta}</span>
            </button>

            <a
              href={githubIssueUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#bfb193] px-5 py-2.5 text-sm font-semibold text-[#26211a] transition-colors hover:border-[#26211a]"
            >
              <GitPullRequest className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{messages.submit.openGithubIssueCta}</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </a>
          </div>
        </form>

        {/* Live Community Provenance Queue — flat hairline partition */}
        <aside className="border-t border-[#e2dac7] pt-8 text-sm lg:border-t-0 lg:pt-0">
          <h2 className="nw-serif text-xl text-[#26211a]">{messages.submit.queueHeading}</h2>
          {queue.length === 0 ? (
            <p className="mt-3 border-t border-dashed border-[#cbd5e1] pt-3 leading-relaxed text-[#655c4e]">
              {messages.submit.queueEmpty}
            </p>
          ) : (
            <div className="mt-3 divide-y divide-[#e8e0cd]">
              {queue.map((item) => (
                <div key={item.id} className="py-3 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-[#26211a]">
                      {item.proposedTitleZh}{' '}
                      <span className="font-normal text-[#756a59]">({item.region})</span>
                    </div>
                    <span
                      className={`nw-mono rounded px-1.5 py-0.5 text-[12px] font-semibold ${
                        item.status === 'verified'
                          ? 'bg-[#eef8f6] text-[#186a60]'
                          : item.status === 'rejected'
                            ? 'bg-[#fdf2f2] text-[#b92b27]'
                            : 'bg-[#fef7ed] text-[#b35309]'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#655c4e]">{item.rationale}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[13px] text-[#756a59]">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-[#1c5c40] hover:underline"
                    >
                      <span className="truncate max-w-[220px]">{item.sourceTitle}</span>
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                    </a>
                    <span className="nw-mono">{item.createdAt.slice(0, 10)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
