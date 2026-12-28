/**
 * SourcesChangelogView (SRP: displays verifiable upstream source SHA-256 registry, methodology rules, and dataset changelog).
 * Depends on: @nextwave/shared, lucide-react, i18n/messages.ts.
 * Excludes: submission forms and table queries.
 */

import { ExternalLink, History, ShieldCheck } from 'lucide-react';
import type { ChangelogEntry, DatasetSummary, Locale } from '@nextwave/shared';
import type { UiMessages } from '../i18n/messages.js';

interface SourcesChangelogViewProps {
  summary: DatasetSummary | null;
  changelog: ChangelogEntry[];
  locale: Locale;
  messages: UiMessages;
}

export function SourcesChangelogView({
  summary,
  changelog,
  locale,
  messages
}: SourcesChangelogViewProps) {
  return (
    <div className="mx-auto max-w-[1100px] space-y-12 px-4 pt-12 pb-4 sm:px-6">
      <div className="border-b border-[#e2dac7] pb-4">
        <h1 className="nw-serif text-3xl text-[#26211a]">{messages.sources.heading}</h1>
        <p className="mt-3 max-w-[74ch] text-base leading-relaxed text-[#4d463b]">
          {messages.sources.lead}
        </p>
      </div>

      {/* Zero-fabrication provenance policy */}
      <section className="border-l-[3px] border-[#186a60] bg-[#eef8f6] px-5 py-4 text-sm leading-relaxed">
        <div className="flex items-start gap-2.5">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#186a60]" strokeWidth={1.75} />
          <div>
            <h2 className="nw-serif text-xl text-[#26211a]">{messages.sources.policyHeading}</h2>
            <p className="mt-1 max-w-[80ch] leading-relaxed text-[#244c47]">
              {messages.sources.policyBody}
            </p>
          </div>
        </div>
      </section>

      {/* Upstream Open Datasets Provenance Registry */}
      <section className="border-t-2 border-[#26211a] pt-6 text-sm">
        <div className="divide-y divide-[#e2dac7]">
          {(summary?.sources ?? []).map((src) => (
            <div key={src.id} className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="nw-mono text-[13px] font-semibold text-[#655c4e]">
                      {src.classificationSystem}
                    </span>
                    <h2 className="nw-serif text-xl text-[#26211a]">{src.name}</h2>
                    <span className="text-[13px] text-[#655c4e]">
                      <span className="nw-mono font-semibold">{src.recordCount.toLocaleString()}</span>{' '}
                      {messages.sources.recordsUnit}
                    </span>
                  </div>
                  <p className="mt-1 text-[13px] text-[#655c4e]">{src.organization}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={src.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#d0c3a6] bg-[#f6f1e6] px-2.5 py-1 text-[13px] font-medium text-[#1c5c40] hover:border-[#1c5c40]"
                  >
                    <span>GitHub</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                  <a
                    href={src.rawDataUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#d0c3a6] bg-[#f6f1e6] px-2.5 py-1 text-[13px] font-medium text-[#26211a] hover:border-[#26211a]"
                  >
                    <span>Raw File</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                  <a
                    href={src.paperOrDocUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded border border-[#d0c3a6] bg-[#f6f1e6] px-2.5 py-1 text-[13px] font-medium text-[#26211a] hover:border-[#26211a]"
                  >
                    <span>Paper / Site</span>
                    <ExternalLink className="h-3 w-3" strokeWidth={1.75} />
                  </a>
                </div>
              </div>

              <p className="mt-3 max-w-[82ch] leading-relaxed text-[#4d463b]">
                {locale === 'zh-CN' ? src.methodology.zh : src.methodology.en}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[13px] text-[#655c4e]">
                <span>
                  <strong className="text-[#26211a]">Scale:</strong>{' '}
                  {locale === 'zh-CN' ? src.scaleDescription.zh : src.scaleDescription.en}
                </span>
                <span>
                  <strong className="text-[#26211a]">License:</strong> {src.license}
                </span>
                <span className="nw-mono">
                  <strong className="text-[#26211a]">{messages.sources.shaLabel}:</strong>{' '}
                  {src.sha256.slice(0, 16)}…
                </span>
                <span className="nw-mono">Synced: {src.fetchedAt.slice(0, 19)}Z</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Changelog Timeline */}
      <section className="border-t-2 border-[#26211a] pt-6 text-sm">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-[#26211a]" strokeWidth={1.75} />
          <h2 className="nw-serif text-xl text-[#26211a]">{messages.sources.changelogHeading}</h2>
        </div>
        <div className="mt-4 divide-y divide-[#e8e0cd]">
          {changelog.map((entry) => (
            <div key={entry.id} className="py-3.5 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="nw-mono text-[13px] font-semibold text-[#655c4e]">
                    v{entry.version}
                  </span>
                  <span className="font-bold text-[#26211a]">
                    {locale === 'zh-CN' ? entry.titleZh : entry.titleEn}
                  </span>
                </div>
                <span className="nw-mono text-[13px] text-[#756a59]">
                  {entry.publishedAt.slice(0, 10)}
                </span>
              </div>
              <p className="mt-1.5 max-w-[80ch] leading-relaxed text-[#655c4e]">
                {locale === 'zh-CN' ? entry.summaryZh : entry.summaryEn}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
