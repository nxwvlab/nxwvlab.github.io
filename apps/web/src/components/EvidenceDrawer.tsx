/**
 * EvidenceDrawer (SRP: progressive-focus provenance inspector detailing multi-source citations, raw metrics, and explicit unverified gaps).
 * Depends on: @nextwave/shared, TierBadge, lucide-react, i18n/messages.ts.
 * Excludes: direct form submission logic.
 */

import { useEffect } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ExternalLink,
  PlusCircle,
  Scale,
  X
} from 'lucide-react';
import {
  BARRIER_MAP,
  SECTOR_MAP,
  type CommunitySubmissionRecord,
  type Locale,
  type OccupationRecord
} from '@nextwave/shared';
import type { UiMessages } from '../i18n/messages.js';
import { ConsensusWhisker, TierBadge } from './TierBadge.js';

interface EvidenceDrawerProps {
  occupation: OccupationRecord | null;
  communitySubmissions: CommunitySubmissionRecord[];
  loading: boolean;
  isCompared: boolean;
  canAddCompare: boolean;
  onClose: () => void;
  onToggleCompare: (occ: OccupationRecord) => void;
  onSubmitForRole: (occ: OccupationRecord) => void;
  locale: Locale;
  messages: UiMessages;
}

export function EvidenceDrawer({
  occupation,
  communitySubmissions,
  loading,
  isCompared,
  canAddCompare,
  onClose,
  onToggleCompare,
  onSubmitForRole,
  locale,
  messages
}: EvidenceDrawerProps) {
  useEffect(() => {
    if (!occupation) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [occupation, onClose]);

  if (!occupation) return null;

  const sector = SECTOR_MAP[occupation.sectorId];
  const m = occupation.metrics;

  const metricRows: Array<{ label: string; value: string | null; note?: string }> = [
    {
      label: messages.drawer.employmentDirect,
      value: m.employmentCount !== null ? m.employmentCount.toLocaleString() : null
    },
    {
      label: messages.drawer.employmentGroup,
      value: m.employmentGroupEstimate !== null ? `~${m.employmentGroupEstimate.toLocaleString()}` : null,
      note: m.employmentGroupLabel ?? undefined
    },
    {
      label: messages.drawer.medianPay,
      value: m.medianPayUsd !== null ? `$${m.medianPayUsd.toLocaleString()}` : null
    },
    {
      label: messages.drawer.outlook,
      value: m.outlookPct !== null ? `${m.outlookPct > 0 ? '+' : ''}${m.outlookPct}%` : null
    },
    {
      label: messages.drawer.education,
      value: m.entryEducation
    },
    {
      label: messages.drawer.empiricalUsage,
      value: m.empiricalApplicability !== null ? `${(m.empiricalApplicability * 100).toFixed(1)}% (${m.empiricalApplicability})` : null
    },
    {
      label: messages.drawer.humanExposure,
      value: m.humanExpertExposure !== null ? `${(m.humanExpertExposure * 100).toFixed(0)}% (β=${m.humanExpertExposure})` : null
    },
    {
      label: messages.drawer.verifiedLayoffs,
      value: m.verifiedLayoffCount !== null ? m.verifiedLayoffCount.toLocaleString() : null
    }
  ];

  const summaryText =
    locale === 'zh-CN'
      ? occupation.summaryZh || occupation.summaryEn
      : occupation.summaryEn || occupation.summaryZh;
  const isDuplicateOfFirstCitation =
    Boolean(summaryText) &&
    Boolean(occupation.citations[0]?.excerpt) &&
    summaryText?.trim() === occupation.citations[0]?.excerpt?.trim();

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true">
      {/* Authored progressive-focus dimming scrim with subtle backdrop blur */}
      <div
        className="nw-drawer-scrim fixed inset-0 bg-[#26211a]/32 backdrop-blur-[2px]"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="nw-drawer-panel relative z-10 flex h-full w-full max-w-[560px] flex-col border-l border-[#bfb193] bg-[#fffdf7] shadow-2xl">
        {/* Drawer Header — heading leads directly (zero kicker/eyebrow above h2) */}
        <div className="flex items-start justify-between gap-3 border-b border-[#e2dac7] px-6 pt-6 pb-5">
          <div className="min-w-0">
            <h2 className="nw-serif text-2xl leading-snug text-[#26211a]">
              {locale === 'zh-CN' ? occupation.titleZh : occupation.titleEn}
            </h2>
            {occupation.titleEn !== occupation.titleZh && (
              <p className="mt-1 text-sm text-[#655c4e]">
                {locale === 'zh-CN' ? occupation.titleEn : occupation.titleZh}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-2 text-[13px]">
              <span className="nw-mono text-[13px] font-semibold text-[#655c4e]">
                {occupation.classificationSystem} · {occupation.code}
              </span>
              <span className="text-[#655c4e]">
                <span className="nw-mono">{sector.code}</span>{' '}
                {locale === 'zh-CN' ? sector.label.zh : sector.label.en}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-[#655c4e] hover:bg-[#f3eee1] hover:text-[#26211a]"
            aria-label={messages.drawer.close}
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>
        </div>

        {/* Drawer Actions Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e2dac7] px-6 py-3 text-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleCompare(occupation)}
              disabled={!isCompared && !canAddCompare}
              className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-medium transition-colors disabled:opacity-45 ${
                isCompared
                  ? 'border-[#26211a] bg-[#26211a] text-[#faf7f0]'
                  : 'border-[#d0c3a6] bg-[#fffdf7] text-[#26211a] hover:bg-[#efe7d6]'
              }`}
            >
              <Scale className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{isCompared ? messages.drawer.removeCompare : messages.drawer.addCompare}</span>
            </button>
            <button
              type="button"
              onClick={() => onSubmitForRole(occupation)}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#1c5c40] px-4 py-1.5 font-medium text-[#1c5c40] hover:bg-[#1c5c40] hover:text-white"
            >
              <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
              <span>{messages.drawer.submitForRole}</span>
            </button>
          </div>
          {occupation.officialUrl && (
            <a
              href={occupation.officialUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 font-medium text-[#1c5c40] hover:underline"
            >
              <span>{messages.drawer.viewSource}</span>
              <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
            </a>
          )}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 space-y-8 overflow-y-auto px-6 py-6 text-sm">
          {/* Consensus or Unverified Gap Banner */}
          {occupation.metrics.consensusScore !== null ? (
            <section className="border-t-2 border-[#26211a] pt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-semibold text-[#26211a]">{messages.drawer.consensusHeading}</h3>
                <TierBadge
                  tierId={occupation.tier}
                  score={occupation.metrics.consensusScore}
                  locale={locale}
                />
              </div>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <ConsensusWhisker
                  consensusScore={occupation.metrics.consensusScore}
                  scoreMin={occupation.metrics.scoreMin}
                  scoreMax={occupation.metrics.scoreMax}
                  tierId={occupation.tier}
                  citationCount={occupation.citations.length}
                />
                <div className="flex flex-wrap gap-x-3 gap-y-1">
                  {occupation.barrierTags.map((id) => (
                    <span
                      key={id}
                      className="text-[13px] text-[#655c4e]"
                    >
                      {locale === 'zh-CN' ? BARRIER_MAP[id].label.zh : BARRIER_MAP[id].label.en}
                    </span>
                  ))}
                </div>
              </div>
              {summaryText && !isDuplicateOfFirstCitation && (
                <p className="mt-3 max-w-[70ch] leading-relaxed text-[#4d463b]">{summaryText}</p>
              )}
            </section>
          ) : (
            <section className="rounded-md border border-dashed border-[#9a8d74] bg-[#f6f1e6] p-5">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#655c4e]" strokeWidth={1.75} />
                <div>
                  <h3 className="font-semibold text-[#26211a]">{messages.drawer.unverifiedHeading}</h3>
                  <p className="mt-1 leading-relaxed text-[#655c4e]">
                    {messages.drawer.unverifiedExplain}
                  </p>
                  {(occupation.summaryZh || occupation.summaryEn) && (
                    <p className="mt-2 leading-relaxed text-[#4d463b]">
                      {locale === 'zh-CN' ? occupation.summaryZh : occupation.summaryEn}
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => onSubmitForRole(occupation)}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#26211a] px-4 py-2 text-sm font-medium text-[#faf7f0] hover:bg-[#3b352b]"
                  >
                    <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.75} />
                    <span>{messages.drawer.submitForRole}</span>
                  </button>
                </div>
              </div>
            </section>
          )}

          {/* Verifiable Upstream Citations */}
          <section>
            <h3 className="mb-2.5 font-semibold text-[#26211a]">
              {messages.drawer.citationsHeading} ({occupation.citations.length})
            </h3>
            {occupation.citations.length === 0 ? (
              <p className="rounded border border-dashed border-[#e2dac7] p-3 text-[#756a59]">
                {messages.drawer.noCitations}
              </p>
            ) : (
              <div className="divide-y divide-[#e8e0cd] border-y border-[#e2dac7]">
                {occupation.citations.map((cite, index) => (
                  <div key={`${cite.sourceId}-${index}`} className="p-3.5">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 font-semibold text-[#26211a]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#186a60]" strokeWidth={1.75} />
                          <span>{cite.sourceName}</span>
                        </div>
                        <div className="mt-0.5 text-[13px] text-[#655c4e]">{cite.metricName}</div>
                      </div>
                      <a
                        href={cite.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 rounded border border-[#e2dac7] bg-[#f6f1e6] px-2 py-0.5 text-[13px] font-medium text-[#1c5c40] hover:border-[#1c5c40]"
                      >
                        <span>{messages.drawer.viewSource}</span>
                        <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                      </a>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-3 text-[13px]">
                      <span className="nw-mono rounded bg-[#f3eee1] px-2 py-0.5 text-[#26211a]">
                        {messages.drawer.rawScore}: <strong>{cite.rawValue}</strong> ({cite.rawScale})
                      </span>
                      <span className="nw-mono rounded bg-[#e6efe7] px-2 py-0.5 text-[#1c5c40]">
                        {messages.drawer.normalized}: <strong>{cite.normalizedScore.toFixed(1)}/10</strong>
                      </span>
                    </div>

                    <p className="mt-1.5 text-[13px] text-[#756a59]">{cite.normalizationNote}</p>
                    {cite.excerpt && (
                      <p className="mt-2 rounded bg-[#f6f1e6] p-2.5 text-[13px] leading-relaxed text-[#4d463b]">
                        {cite.excerpt}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Official & Empirical Metrics — strictly showing null slots with inline Submit action */}
          <section>
            <h3 className="mb-2.5 font-semibold text-[#26211a]">
              {messages.drawer.officialMetricsHeading}
            </h3>
            <dl className="divide-y divide-[#e8e0cd] border-y border-[#e2dac7]">
              {metricRows.map((row) => (
                <div
                  key={row.label}
                  className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5"
                >
                  <dt className="text-[#655c4e]">
                    {row.label}
                    {row.note && <span className="block text-[12px] text-[#756a59]">{row.note}</span>}
                  </dt>
                  <dd>
                    {row.value !== null ? (
                      <span className="nw-mono font-semibold text-[#26211a]">{row.value}</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onSubmitForRole(occupation)}
                        className="text-[13px] font-medium text-[#756a59] underline decoration-dashed hover:text-[#1c5c40]"
                      >
                        {messages.drawer.noDataSubmit}
                      </button>
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          {/* Community Submissions Attached to This Occupation */}
          <section>
            <h3 className="mb-2 font-semibold text-[#26211a]">
              {messages.drawer.communityHeading} ({communitySubmissions.length})
            </h3>
            {loading ? (
              <div className="h-12 rounded bg-[#f3eee1] animate-pulse" />
            ) : communitySubmissions.length === 0 ? (
              <p className="rounded border border-dashed border-[#e2dac7] p-3 text-[#756a59]">
                {messages.drawer.noCommunitySubs}
              </p>
            ) : (
              <div className="space-y-2">
                {communitySubmissions.map((sub) => (
                  <div key={sub.id} className="border-l-2 border-[#d0c3a6] py-1 pl-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#26211a]">{sub.sourceTitle}</span>
                      <span className="nw-mono rounded bg-[#f3eee1] px-1.5 py-0.5 text-[12px] text-[#4d463b]">
                        {sub.status}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#655c4e]">{sub.rationale}</p>
                    <a
                      href={sub.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-[13px] text-[#1c5c40] hover:underline"
                    >
                      <span>{sub.sourceUrl}</span>
                      <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                    </a>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
