/**
 * SubmitEvidenceView (SRP: open community evidence submission form with shared validation,
 * D1 queue submission, and pre-filled GitHub Issue/PR template targeting nxwvlab/nextwave).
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

const INPUT_CLS =
  'h-11 w-full rounded-xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] px-3.5 text-sm text-[var(--nw-ink)] placeholder:text-[var(--nw-ink-subtle)] transition-colors focus:border-[var(--nw-accent)] focus:ring-3 focus:ring-[var(--nw-accent-soft)] focus:outline-none';
const SELECT_CLS = `nw-select ${INPUT_CLS}`;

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
  const zh = locale === 'zh-CN';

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
    <div className="mx-auto max-w-[1160px] px-4 pt-9 pb-6 sm:px-6 sm:pt-12">
      <div className="max-w-3xl">
        <h1 className="nw-display text-2xl text-[var(--nw-ink)] sm:text-3xl">
          {messages.submit.heading}
        </h1>
        <p className="mt-2.5 max-w-[68ch] text-[15px] leading-relaxed text-[var(--nw-ink-muted)]">
          {messages.submit.lead}
        </p>
      </div>

      {runtimeMode === 'static_snapshot' && (
        <div className="mt-5 rounded-2xl border border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] px-4 py-3.5 text-sm leading-relaxed text-[var(--nw-ink-secondary)]">
          {messages.submit.staticNotice}
        </div>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-start">
        {/* Submission Form */}
        <form
          onSubmit={handleWorkerSubmit}
          className="nw-card space-y-5 rounded-2xl p-5 text-sm sm:p-6"
        >
          {errors.length > 0 && (
            <div className="rounded-xl border border-[var(--nw-t5-border)] bg-[var(--nw-t5-bg)] p-3.5 text-[var(--nw-t5-ink)]">
              <ul className="list-disc space-y-1 pl-4">
                {errors.map((err) => (
                  <li key={err}>{err}</li>
                ))}
              </ul>
            </div>
          )}

          {receipt && (
            <div className="rounded-xl border border-[var(--nw-t2-border)] bg-[var(--nw-t2-bg)] p-4 text-[var(--nw-t2-ink)]">
              <div className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 className="h-4 w-4" strokeWidth={1.85} />
                <span>{messages.submit.successTitle}</span>
              </div>
              <p className="mt-1 text-[var(--nw-ink-secondary)]">{messages.submit.successBody}</p>
              <div className="nw-mono mt-1.5 text-xs text-[var(--nw-ink)]">
                Receipt ID: <strong>{receipt.id}</strong> ({receipt.status})
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.typeLabel}
              </span>
              <select
                value={submissionType}
                onChange={(e) =>
                  setSubmissionType(e.target.value as CommunitySubmissionInput['submissionType'])
                }
                className={SELECT_CLS}
              >
                <option value="evidence_update">{messages.submit.typeEvidence}</option>
                <option value="new_occupation">{messages.submit.typeNew}</option>
                <option value="score_dispute">{messages.submit.typeDispute}</option>
                <option value="layoff_filing">{messages.submit.typeLayoff}</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.evidenceKindLabel}
              </span>
              <select
                value={evidenceKind}
                onChange={(e) => setEvidenceKind(e.target.value as EvidenceKind)}
                className={SELECT_CLS}
              >
                <option value="academic_paper">
                  {zh ? '学术论文 (arXiv / Nature / NBER)' : 'Academic paper (arXiv / NBER)'}
                </option>
                <option value="open_dataset">
                  {zh ? '开源数据集 (GitHub / HuggingFace)' : 'Open dataset (GitHub / HF)'}
                </option>
                <option value="government_report">
                  {zh ? '政府与官方统计公报' : 'Official government statistics'}
                </option>
                <option value="corporate_filing">
                  {zh ? '上市公司公告 / WARN 裁员记录' : 'Corporate filing / WARN notice'}
                </option>
                <option value="verified_news">
                  {zh ? '权威媒体核查报道' : 'Verified investigative report'}
                </option>
                <option value="field_report">
                  {zh ? '行业实测调研报告' : 'Industry field survey'}
                </option>
              </select>
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.titleZhLabel}
              </span>
              <input
                type="text"
                required
                value={proposedTitleZh}
                onChange={(e) => setProposedTitleZh(e.target.value)}
                placeholder={zh ? '例如：AI Agent 编排工程师' : 'e.g. AI Agent Orchestrator (ZH)'}
                className={INPUT_CLS}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.titleEnLabel}
              </span>
              <input
                type="text"
                value={proposedTitleEn}
                onChange={(e) => setProposedTitleEn(e.target.value)}
                placeholder="e.g. AI Agent Orchestration Engineer"
                className={INPUT_CLS}
              />
            </label>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.regionLabel}
              </span>
              <select
                value={region}
                onChange={(e) => setRegion(e.target.value as RegionScope)}
                className={SELECT_CLS}
              >
                <option value="CN">{zh ? 'CN（中国）' : 'CN (China)'}</option>
                <option value="US">{zh ? 'US（美国）' : 'US (United States)'}</option>
                <option value="GLOBAL">{zh ? 'GLOBAL（全球 / 新兴）' : 'GLOBAL (Emerging)'}</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.sectorLabel}
              </span>
              <select
                value={sectorId}
                onChange={(e) => setSectorId(e.target.value as SectorId)}
                className={SELECT_CLS}
              >
                {SECTORS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} {locale === 'zh-CN' ? s.label.zh : s.label.en}
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.scoreLabel}
              </span>
              <input
                type="number"
                step="0.1"
                min="0"
                max="10"
                value={proposedScore}
                onChange={(e) => setProposedScore(e.target.value)}
                placeholder="0.0 – 10.0 / N/A"
                className={`nw-mono ${INPUT_CLS}`}
              />
            </label>
          </div>
          <p className="-mt-2 text-xs text-[var(--nw-ink-muted)]">{messages.submit.scoreHint}</p>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.sourceTitleLabel}
              </span>
              <input
                type="text"
                required
                value={sourceTitle}
                onChange={(e) => setSourceTitle(e.target.value)}
                placeholder="e.g. Anthropic Economic Index 2026 Report"
                className={INPUT_CLS}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.sourceUrlLabel}
              </span>
              <input
                type="url"
                required
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://arxiv.org/abs/..."
                className={`nw-mono ${INPUT_CLS}`}
              />
            </label>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
              {messages.submit.rationaleLabel}
            </span>
            <textarea
              required
              rows={4}
              value={rationale}
              onChange={(e) => setRationale(e.target.value)}
              placeholder={
                zh
                  ? '摘录论文结论、统计口径、样本量或公告中的具体数据…'
                  : 'Quote methodology, sample size, or official filing numbers…'
              }
              className="w-full rounded-xl border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] p-3.5 text-sm leading-relaxed text-[var(--nw-ink)] placeholder:text-[var(--nw-ink-subtle)] transition-colors focus:border-[var(--nw-accent)] focus:ring-3 focus:ring-[var(--nw-accent-soft)] focus:outline-none"
            />
          </label>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.slugLabel}
              </span>
              <input
                type="text"
                value={occupationSlug}
                onChange={(e) => setOccupationSlug(e.target.value)}
                placeholder="e.g. ai-agent-orchestrator"
                className={`nw-mono ${INPUT_CLS} bg-[var(--nw-surface-muted)]`}
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-[var(--nw-ink-secondary)]">
                {messages.submit.handleLabel}
              </span>
              <input
                type="text"
                value={submitterHandle}
                onChange={(e) => setSubmitterHandle(e.target.value)}
                placeholder="@github-handle"
                className={INPUT_CLS}
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <a
              href={githubIssueUrl}
              target="_blank"
              rel="noreferrer"
              className={`inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition-colors ${
                runtimeMode === 'static_snapshot'
                  ? 'bg-[var(--nw-accent-solid)] text-white hover:bg-[var(--nw-accent-solid-hover)]'
                  : 'border border-[var(--nw-border-strong)] bg-[var(--nw-surface)] text-[var(--nw-ink)] hover:bg-[var(--nw-surface-hover)]'
              }`}
            >
              <GitPullRequest className="h-4 w-4" strokeWidth={1.8} />
              <span>{messages.submit.openGithubIssueCta}</span>
              <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.8} />
            </a>

            <button
              type="submit"
              disabled={submitting || runtimeMode !== 'worker_d1'}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--nw-ink)] px-4 text-sm font-semibold text-[var(--nw-bg)] transition-colors hover:opacity-90 disabled:cursor-not-allowed disabled:border disabled:border-[var(--nw-border)] disabled:bg-[var(--nw-surface-muted)] disabled:text-[var(--nw-ink-muted)] disabled:opacity-100"
            >
              <Send className="h-3.5 w-3.5" strokeWidth={1.8} />
              <span>{submitting ? messages.submit.submitting : messages.submit.submitWorkerCta}</span>
            </button>
          </div>
        </form>

        {/* Community Queue Panel */}
        <aside className="nw-card rounded-2xl p-5 text-sm sm:p-6">
          <h2 className="nw-display text-lg text-[var(--nw-ink)]">{messages.submit.queueHeading}</h2>
          {queue.length === 0 ? (
            <p className="mt-3 rounded-xl border border-dashed border-[var(--nw-border)] p-4 text-xs leading-relaxed text-[var(--nw-ink-muted)]">
              {messages.submit.queueEmpty}
            </p>
          ) : (
            <div className="mt-4 divide-y divide-[var(--nw-divider)]">
              {queue.map((item) => (
                <div key={item.id} className="py-3.5 first:pt-0">
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-semibold text-[var(--nw-ink)]">
                      {item.proposedTitleZh}{' '}
                      <span className="font-normal text-[var(--nw-ink-muted)]">({item.region})</span>
                    </div>
                    <span
                      className="nw-mono rounded-md px-2 py-0.5 text-[11px] font-semibold"
                      style={{
                        backgroundColor:
                          item.status === 'verified'
                            ? 'var(--nw-t2-bg)'
                            : item.status === 'rejected'
                              ? 'var(--nw-t5-bg)'
                              : 'var(--nw-t4-bg)',
                        color:
                          item.status === 'verified'
                            ? 'var(--nw-t2-ink)'
                            : item.status === 'rejected'
                              ? 'var(--nw-t5-ink)'
                              : 'var(--nw-t4-ink)'
                      }}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[var(--nw-ink-muted)]">
                    {item.rationale}
                  </p>
                  <div className="mt-2 flex items-center justify-between text-xs text-[var(--nw-ink-subtle)]">
                    <a
                      href={item.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[var(--nw-accent)] hover:underline"
                    >
                      <span className="truncate max-w-[200px]">{item.sourceTitle}</span>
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
