/**
 * EvidenceDrawer (SRP: native <dialog> right-anchored provenance inspector detailing
 * fully localized multi-source citations, normalized score gauges, official metrics, and explicit unverified gaps).
 * Depends on: hooks/useTopLayerDialog.ts, @nextwave/shared, i18n/dataLocalization.ts, TierBadge, lucide-react, i18n/messages.ts.
 * Excludes: direct form submission logic.
 */

import { useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ExternalLink,
  Link2,
  PlusCircle,
  Scale,
  X
} from 'lucide-react';
import {
  getBarrierLabel,
  getSectorCopy,
  SECTOR_MAP,
  type CommunitySubmissionRecord,
  type Locale,
  type LocaleDataPack,
  type OccupationRecord
} from '@nextwave/shared';
import { useTopLayerDialog } from '../hooks/useTopLayerDialog.js';
import {
  getLocalizedCitation,
  getLocalizedEducation,
  getLocalizedGroupLabel,
  getLocalizedSecondaryTitle,
  getLocalizedSummary,
  getLocalizedTitle
} from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';
import { ConsensusWhisker, getTierCssVars, TierBadge } from './TierBadge.js';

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
  localePack: LocaleDataPack | null;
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
  localePack,
  messages
}: EvidenceDrawerProps) {
  const { dialogRef, requestAnimatedClose } = useTopLayerDialog(Boolean(occupation), onClose);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleCopyPermalink = async () => {
    if (!occupation || typeof window === 'undefined') return;
    try {
      const url = new URL(window.location.href);
      url.searchParams.set('occupation', occupation.slug);
      await navigator.clipboard.writeText(url.toString());
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      // ignore
    }
  };

  const sector = occupation ? SECTOR_MAP[occupation.sectorId] : null;
  const m = occupation?.metrics;
  const tierTokens = occupation ? getTierCssVars(occupation.tier) : null;

  const localizedCitations = occupation
    ? occupation.citations.map((cite) => ({
        raw: cite,
        loc: getLocalizedCitation(cite, occupation, locale, localePack)
      }))
    : [];

  const metricRows: Array<{ label: string; value: string | null; note?: string }> = m
    ? [
        {
          label: messages.drawer.employmentDirect,
          value: m.employmentCount !== null ? m.employmentCount.toLocaleString(locale) : null
        },
        {
          label: messages.drawer.employmentGroup,
          value:
            m.employmentGroupEstimate !== null
              ? `~${m.employmentGroupEstimate.toLocaleString(locale)}`
              : null,
          note: getLocalizedGroupLabel(m.employmentGroupLabel, locale, localePack)
        },
        {
          label: messages.drawer.medianPay,
          value: m.medianPayUsd !== null ? `$${m.medianPayUsd.toLocaleString(locale)}` : null
        },
        {
          label: messages.drawer.outlook,
          value: m.outlookPct !== null ? `${m.outlookPct > 0 ? '+' : ''}${m.outlookPct}%` : null
        },
        {
          label: messages.drawer.education,
          value: getLocalizedEducation(m.entryEducation, localePack)
        },
        {
          label: messages.drawer.empiricalUsage,
          value:
            m.empiricalApplicability !== null
              ? `${(m.empiricalApplicability * 100).toFixed(1)}% (${m.empiricalApplicability})`
              : null
        },
        {
          label: messages.drawer.humanExposure,
          value:
            m.humanExpertExposure !== null
              ? `${(m.humanExpertExposure * 100).toFixed(0)}% (β=${m.humanExpertExposure})`
              : null
        },
        {
          label: messages.drawer.verifiedLayoffs,
          value: m.verifiedLayoffCount !== null ? m.verifiedLayoffCount.toLocaleString(locale) : null
        }
      ]
    : [];

  const summaryText = occupation ? getLocalizedSummary(occupation, locale, localePack) : null;
  const firstCitationExcerpt = localizedCitations[0]?.loc.excerpt;
  const isDuplicateOfFirstCitation =
    Boolean(summaryText) &&
    Boolean(firstCitationExcerpt) &&
    summaryText?.trim() === firstCitationExcerpt?.trim();

  const statusLabel = (status: CommunitySubmissionRecord['status']): string => {
    if (status === 'verified') return messages.drawer.statusVerified;
    if (status === 'rejected') return messages.drawer.statusRejected;
    return messages.drawer.statusPending;
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby="nw-evidence-title"
      className="nw-dialog-drawer"
    >
      {occupation && sector && tierTokens && (
        <>
          {/* Header */}
          <div className="flex items-start justify-between gap-3 border-b border-[var(--nw-border)] px-6 pt-5 pb-4">
            <div className="min-w-0">
              <h1
                id="nw-evidence-title"
                className="nw-display text-xl leading-snug text-[var(--nw-ink)] sm:text-2xl"
              >
                {getLocalizedTitle(occupation, locale, localePack)}
              </h1>
              {getLocalizedSecondaryTitle(occupation, locale, localePack) && (
                <p className="mt-1 text-sm text-[var(--nw-ink-muted)]">
                  {getLocalizedSecondaryTitle(occupation, locale, localePack)}
                </p>
              )}
              <div className="mt-2.5 flex flex-wrap items-center gap-1.5 text-xs">
                <span className="nw-mono rounded-md bg-[var(--nw-surface-muted)] px-2 py-0.5 font-semibold text-[var(--nw-ink-secondary)]">
                  {occupation.classificationSystem} · {occupation.code}
                </span>
                <span className="rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2 py-0.5 text-[var(--nw-ink-muted)]">
                  <span className="nw-mono font-medium">{sector.code}</span>{' '}
                  {getSectorCopy(occupation.sectorId, locale).label}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void requestAnimatedClose()}
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] text-[var(--nw-ink-muted)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
              aria-label={messages.drawer.close}
            >
              <X className="h-4.5 w-4.5" strokeWidth={1.8} />
            </button>
          </div>

          {/* Action Toolbar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/45 px-6 py-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleCompare(occupation)}
                disabled={!isCompared && !canAddCompare}
                className={`inline-flex h-8 items-center gap-1.5 rounded-xl border px-3 font-semibold transition-colors disabled:opacity-45 ${
                  isCompared
                    ? 'border-[var(--nw-accent-solid)] bg-[var(--nw-accent-solid)] text-white'
                    : 'border-[var(--nw-border-strong)] bg-[var(--nw-surface)] text-[var(--nw-ink)] hover:bg-[var(--nw-surface-hover)]'
                }`}
              >
                <Scale className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>{isCompared ? messages.drawer.removeCompare : messages.drawer.addCompare}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  void requestAnimatedClose();
                  onSubmitForRole(occupation);
                }}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[var(--nw-accent-border)] bg-[var(--nw-accent-soft)] px-3 font-semibold text-[var(--nw-accent)] transition-opacity hover:opacity-85"
              >
                <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>{messages.drawer.submitEvidenceShort}</span>
              </button>

              <button
                type="button"
                onClick={handleCopyPermalink}
                className="inline-flex h-8 items-center gap-1.5 rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 font-medium text-[var(--nw-ink-secondary)] transition-colors hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
              >
                {copiedLink ? (
                  <Check className="h-3.5 w-3.5 text-[var(--nw-t2-ink)]" strokeWidth={2} />
                ) : (
                  <Link2 className="h-3.5 w-3.5" strokeWidth={1.75} />
                )}
                <span>{copiedLink ? messages.workbench.copied : messages.drawer.shareLink}</span>
              </button>
            </div>

            {occupation.officialUrl && (
              <a
                href={occupation.officialUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 font-semibold text-[var(--nw-accent)] hover:underline"
              >
                <span>{messages.drawer.viewSource}</span>
                <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
              </a>
            )}
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 text-sm">
            {/* Consensus Summary or Honest Unverified Banner */}
            {occupation.metrics.consensusScore !== null ? (
              <section className="rounded-2xl border border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/45 p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-sm font-bold text-[var(--nw-ink)]">
                    {messages.drawer.consensusHeading}
                  </h2>
                  <TierBadge
                    tierId={occupation.tier}
                    score={occupation.metrics.consensusScore}
                    locale={locale}
                  />
                </div>

                {/* Calibrated visual meter */}
                <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                  <ConsensusWhisker
                    consensusScore={occupation.metrics.consensusScore}
                    scoreMin={occupation.metrics.scoreMin}
                    scoreMax={occupation.metrics.scoreMax}
                    tierId={occupation.tier}
                    citationCount={occupation.citations.length}
                    messages={messages}
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {occupation.barrierTags.map((id) => (
                      <span
                        key={id}
                        className="rounded-md border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2 py-0.5 text-xs text-[var(--nw-ink-secondary)]"
                      >
                        {getBarrierLabel(id, locale)}
                      </span>
                    ))}
                  </div>
                </div>

                {summaryText && !isDuplicateOfFirstCitation && (
                  <p className="mt-3 max-w-[66ch] text-[13.5px] leading-relaxed text-[var(--nw-ink-secondary)]">
                    {summaryText}
                  </p>
                )}
              </section>
            ) : (
              <section className="rounded-2xl border border-dashed border-[var(--nw-t0-border)] bg-[var(--nw-t0-bg)] p-4">
                <div className="flex items-start gap-3">
                  <AlertCircle
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[var(--nw-t0-ink)]"
                    strokeWidth={1.8}
                  />
                  <div>
                    <h2 className="font-bold text-[var(--nw-ink)]">
                      {messages.drawer.unverifiedHeading}
                    </h2>
                    <p className="mt-1 text-[13.5px] leading-relaxed text-[var(--nw-ink-secondary)]">
                      {messages.drawer.unverifiedExplain}
                    </p>
                    {summaryText && (
                      <p className="mt-2 text-[13.5px] leading-relaxed text-[var(--nw-ink-muted)]">
                        {summaryText}
                      </p>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        void requestAnimatedClose();
                        onSubmitForRole(occupation);
                      }}
                      className="mt-3.5 inline-flex items-center gap-1.5 rounded-xl bg-[var(--nw-accent-solid)] px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--nw-accent-solid-hover)]"
                    >
                      <PlusCircle className="h-3.5 w-3.5" strokeWidth={1.8} />
                      <span>{messages.drawer.submitForRole}</span>
                    </button>
                  </div>
                </div>
              </section>
            )}

            {/* Upstream Citations */}
            <section>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--nw-ink)]">
                  {messages.drawer.citationsHeading}
                </h2>
                <span className="nw-mono rounded-full bg-[var(--nw-surface-muted)] px-2 py-0.5 text-xs font-semibold text-[var(--nw-ink-muted)]">
                  {localizedCitations.length}
                </span>
              </div>

              {localizedCitations.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--nw-border-strong)] p-4 text-xs text-[var(--nw-ink-muted)]">
                  {messages.drawer.noCitations}
                </p>
              ) : (
                <div className="space-y-3">
                  {localizedCitations.map(({ raw: cite, loc }, index) => (
                    <div
                      key={`${cite.sourceId}-${index}`}
                      className="rounded-2xl border border-[var(--nw-border)] bg-[var(--nw-surface)] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 font-semibold text-[var(--nw-ink)]">
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-[var(--nw-t2-ink)]"
                              strokeWidth={1.85}
                            />
                            <span>{loc.sourceName}</span>
                          </div>
                          <div className="mt-0.5 text-xs text-[var(--nw-ink-muted)]">
                            {loc.metricName}
                          </div>
                        </div>
                        <a
                          href={cite.sourceUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface-muted)] px-2.5 py-1 text-xs font-medium text-[var(--nw-accent)] transition-colors hover:border-[var(--nw-accent-border)] hover:bg-[var(--nw-accent-soft)]"
                        >
                          <span>{messages.drawer.viewSource}</span>
                          <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
                        </a>
                      </div>

                      {/* Normalized score bar */}
                      <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                        <span className="nw-mono rounded-lg bg-[var(--nw-surface-muted)] px-2 py-1 text-[var(--nw-ink-secondary)]">
                          {messages.drawer.rawScore}: <strong>{cite.rawValue}</strong> ({loc.rawScale})
                        </span>
                        <span
                          className="nw-mono rounded-lg px-2 py-1 font-semibold"
                          style={{ backgroundColor: tierTokens.bg, color: tierTokens.ink }}
                        >
                          {messages.drawer.normalized}: {cite.normalizedScore.toFixed(1)}/10
                        </span>
                      </div>

                      <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[var(--nw-surface-muted)]">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.max(4, Math.min(100, cite.normalizedScore * 10))}%`,
                            backgroundColor: tierTokens.bar
                          }}
                        />
                      </div>

                      <p className="mt-2 text-xs text-[var(--nw-ink-subtle)]">
                        {loc.normalizationNote}
                      </p>

                      {loc.excerpt && (
                        <p className="mt-2.5 rounded-xl bg-[var(--nw-surface-muted)]/75 p-3 text-xs leading-relaxed text-[var(--nw-ink-secondary)]">
                          {loc.excerpt}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Official & Empirical Metrics — 2-column bento grid with honest null states */}
            <section>
              <h2 className="mb-3 text-sm font-bold text-[var(--nw-ink)]">
                {messages.drawer.officialMetricsHeading}
              </h2>
              <dl className="grid gap-2 sm:grid-cols-2">
                {metricRows.map((row) => (
                  <div
                    key={row.label}
                    className={`rounded-xl border px-3.5 py-2.5 ${
                      row.value !== null
                        ? 'border-[var(--nw-border)] bg-[var(--nw-surface)]'
                        : 'border-dashed border-[var(--nw-border)] bg-[var(--nw-surface-muted)]/35'
                    }`}
                  >
                    <dt className="text-xs text-[var(--nw-ink-muted)]">
                      {row.label}
                      {row.note && (
                        <span className="block text-[11px] text-[var(--nw-ink-subtle)]">{row.note}</span>
                      )}
                    </dt>
                    <dd className="mt-1">
                      {row.value !== null ? (
                        <span className="nw-mono text-sm font-semibold text-[var(--nw-ink)]">
                          {row.value}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            void requestAnimatedClose();
                            onSubmitForRole(occupation);
                          }}
                          className="text-xs font-medium text-[var(--nw-ink-subtle)] underline decoration-dashed hover:text-[var(--nw-accent)]"
                        >
                          {messages.drawer.noDataSubmit}
                        </button>
                      )}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Community Submissions */}
            <section className="pb-2">
              <div className="mb-2.5 flex items-center justify-between">
                <h2 className="text-sm font-bold text-[var(--nw-ink)]">
                  {messages.drawer.communityHeading}
                </h2>
                <span className="nw-mono rounded-full bg-[var(--nw-surface-muted)] px-2 py-0.5 text-xs font-semibold text-[var(--nw-ink-muted)]">
                  {communitySubmissions.length}
                </span>
              </div>
              {loading ? (
                <div className="h-14 rounded-xl bg-[var(--nw-surface-muted)] animate-pulse" />
              ) : communitySubmissions.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[var(--nw-border)] p-3.5 text-xs text-[var(--nw-ink-muted)]">
                  {messages.drawer.noCommunitySubs}
                </p>
              ) : (
                <div className="space-y-2.5">
                  {communitySubmissions.map((sub) => (
                    <div
                      key={sub.id}
                      className="rounded-xl border border-[var(--nw-border)] bg-[var(--nw-surface)] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-[var(--nw-ink)]">{sub.sourceTitle}</span>
                        <span className="nw-mono rounded-md bg-[var(--nw-surface-muted)] px-2 py-0.5 text-[11px] font-medium text-[var(--nw-ink-secondary)]">
                          {statusLabel(sub.status)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--nw-ink-muted)]">
                        {sub.rationale}
                      </p>
                      <a
                        href={sub.sourceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium text-[var(--nw-accent)] hover:underline"
                      >
                        <span className="max-w-[360px] truncate">{sub.sourceUrl}</span>
                        <ExternalLink className="h-3 w-3 shrink-0" strokeWidth={1.75} />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </dialog>
  );
}
