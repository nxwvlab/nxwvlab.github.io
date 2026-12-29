/**
 * SourcesChangelogView (SRP: displays verifiable upstream SHA-256 source registry,
 * zero-fabrication provenance rules, and dataset sync changelog — fully localized across all 8 languages).
 * Depends on: @nextwave/shared, i18n/dataLocalization.ts, lucide-react, i18n/messages.ts.
 * Excludes: submission forms and table queries.
 */

import { ExternalLink, History, ShieldCheck } from 'lucide-react';
import type { ChangelogEntry, DatasetSummary, Locale, LocaleDataPack } from '@nextwave/shared';
import {
  getLocalizedChangelog,
  getLocalizedSourceMeta
} from '../i18n/dataLocalization.js';
import type { UiMessages } from '../i18n/messages.js';

interface SourcesChangelogViewProps {
  summary: DatasetSummary | null;
  changelog: ChangelogEntry[];
  locale: Locale;
  localePack: LocaleDataPack | null;
  messages: UiMessages;
}

export function SourcesChangelogView({
  summary,
  changelog,
  locale,
  localePack,
  messages
}: SourcesChangelogViewProps) {
  return (
    <div className="mx-auto max-w-[1160px] space-y-6 px-4 pt-9 pb-6 sm:px-6 sm:pt-12">
      <div className="max-w-3xl">
        <h1 className="nw-display text-2xl text-[var(--nw-ink)] sm:text-3xl">
          {messages.sources.heading}
        </h1>
        <p className="mt-2.5 max-w-[68ch] text-[15px] leading-relaxed text-[var(--nw-ink-muted)]">
          {messages.sources.lead}
        </p>
      </div>

      {/* Zero-fabrication provenance commitment */}
      <section className="rounded-2xl border border-[var(--nw-t2-border)] bg-[var(--nw-t2-bg)] p-5 text-sm">
        <div className="flex items-start gap-3">
          <ShieldCheck
            className="mt-0.5 h-5 w-5 shrink-0 text-[var(--nw-t2-ink)]"
            strokeWidth={1.85}
          />
          <div>
            <h2 className="nw-display text-base text-[var(--nw-ink)]">
              {messages.sources.policyHeading}
            </h2>
            <p className="mt-1 max-w-[78ch] text-[13.5px] leading-relaxed text-[var(--nw-ink-secondary)]">
              {messages.sources.policyBody}
            </p>
          </div>
        </div>
      </section>

      {/* Upstream Open Datasets Provenance Registry */}
      <section className="grid gap-4 md:grid-cols-2">
        {(summary?.sources ?? []).map((src) => {
          const loc = getLocalizedSourceMeta(src, locale, localePack);
          return (
            <article key={src.id} className="nw-card flex flex-col justify-between rounded-2xl p-5 text-sm">
              <div>
                <div>
                  <h2 className="nw-display text-lg text-[var(--nw-ink)]">{src.name}</h2>
                  <p className="mt-1 text-xs text-[var(--nw-ink-muted)]">{loc.organization}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    <span className="nw-mono rounded-md bg-[var(--nw-surface-muted)] px-2 py-0.5 text-[11px] font-semibold text-[var(--nw-ink-secondary)]">
                      {src.classificationSystem}
                    </span>
                    <span className="nw-mono text-xs font-semibold text-[var(--nw-ink-muted)]">
                      {src.recordCount.toLocaleString(locale)} {messages.sources.recordsUnit}
                    </span>
                  </div>
                </div>

                <p className="mt-3 text-[13.5px] leading-relaxed text-[var(--nw-ink-secondary)]">
                  {loc.methodology}
                </p>

                <div className="mt-3.5 space-y-1 rounded-xl bg-[var(--nw-surface-muted)]/60 p-3 text-xs text-[var(--nw-ink-muted)]">
                  <div>
                    <strong className="text-[var(--nw-ink)]">{messages.sources.scaleLabel}:</strong>{' '}
                    {loc.scaleDescription}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span>
                      <strong className="text-[var(--nw-ink)]">{messages.sources.licenseLabel}:</strong>{' '}
                      {loc.license}
                    </span>
                    <span className="nw-mono">
                      <strong className="text-[var(--nw-ink)]">{messages.sources.shaLabel}:</strong>{' '}
                      {src.sha256.slice(0, 16)}…
                    </span>
                  </div>
                  <div className="nw-mono text-[11px] text-[var(--nw-ink-subtle)]">
                    {messages.sources.syncedLabel}: {src.fetchedAt.slice(0, 19)}Z
                  </div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={src.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nw-accent)] hover:border-[var(--nw-accent-border)] hover:bg-[var(--nw-accent-soft)]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
                </a>
                <a
                  href={src.rawDataUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
                >
                  <span>{messages.sources.rawFileLink}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
                </a>
                <a
                  href={src.paperOrDocUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg border border-[var(--nw-border)] bg-[var(--nw-surface)] px-2.5 py-1 text-xs font-medium text-[var(--nw-ink-secondary)] hover:border-[var(--nw-border-strong)] hover:text-[var(--nw-ink)]"
                >
                  <span>{messages.sources.paperSiteLink}</span>
                  <ExternalLink className="h-3 w-3" strokeWidth={1.8} />
                </a>
              </div>
            </article>
          );
        })}
      </section>

      {/* Changelog Timeline */}
      <section className="nw-card rounded-2xl p-5 text-sm sm:p-6">
        <div className="flex items-center gap-2">
          <History className="h-4.5 w-4.5 text-[var(--nw-ink)]" strokeWidth={1.8} />
          <h2 className="nw-display text-lg text-[var(--nw-ink)]">
            {messages.sources.changelogHeading}
          </h2>
        </div>
        <div className="mt-4 divide-y divide-[var(--nw-divider)]">
          {changelog.map((entry) => {
            const locLog = getLocalizedChangelog(entry, summary, locale, localePack);
            return (
              <div key={entry.id} className="py-3.5 first:pt-0 last:pb-0">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="nw-mono rounded-md bg-[var(--nw-surface-muted)] px-2 py-0.5 text-xs font-semibold text-[var(--nw-ink-secondary)]">
                      v{entry.version}
                    </span>
                    <span className="font-semibold text-[var(--nw-ink)]">{locLog.title}</span>
                  </div>
                  <span className="nw-mono text-xs text-[var(--nw-ink-subtle)]">
                    {entry.publishedAt.slice(0, 10)}
                  </span>
                </div>
                <p className="mt-1.5 max-w-[78ch] text-xs leading-relaxed text-[var(--nw-ink-muted)]">
                  {locLog.summary}
                </p>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
