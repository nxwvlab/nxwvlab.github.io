# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

React 19 + Vite + TypeScript + Tailwind CSS v4 (frontend deployable to both GitHub Pages and Cloudflare Workers Static Assets) + Hono on Cloudflare Workers (Open REST API, community submissions, reverse subscriptions & scheduled cron dispatch) + Cloudflare D1 (SQLite structured registry, evidence submissions, subscriptions, changelog snapshots) + Cloudflare R2 (free-tier versioned dataset exports & archival snapshots) + GitHub Actions (automated upstream dataset sync, schema verification, static site build & deployment).

## Users

1. **Career planners, students, and workers (Chinese & international):** checking where their occupation sits on the AI automation-to-irreplaceability spectrum, understanding which specific tasks are exposed versus protected, and tracking shifts over time.
2. **Researchers, journalists, and policy analysts:** querying multi-source verifiable occupational AI exposure data with direct upstream provenance links, downloadable snapshots, and structured Open API access.
3. **Developers and automation builders:** consuming the public JSON REST API, OpenAPI 3.1 schema, RSS/Atom/JSON feeds, and signed webhook reverse-subscriptions to integrate occupational risk telemetry into their own tools, bots, or newsletters.
4. **Community contributors (everyone):** submitting missing occupations, updated empirical evidence, corporate AI-displacement filings, or methodology corrections with verifiable source URLs.

## Product Purpose

`nextwave` is an open, bilingual (Chinese & English), continuously updated observatory that maps which occupations are largely automated by AI, which are undergoing augmentation/restructuring, which remain untouched, and which are effectively irreplaceable—backed strictly by verifiable, traceable evidence.

Success means:
- A visitor can locate any covered occupation within seconds, immediately see its verified displacement/exposure band across multiple authoritative sources, inspect the exact upstream citations, and compare roles side by side.
- Missing or unverified metrics are never fabricated; they visibly invite anyone to submit a verifiable source.
- Anyone can subscribe programmatically (RSS/Atom, JSON Feed, Webhook push) to specific sectors, occupations, or score changes, and query all data via a free, documented Open API.
- The entire stack runs sustainably within GitHub Pages + Cloudflare Workers/D1/R2 free tiers and supports automated long-term dataset updates.

## Positioning

Unlike static one-off visualization snapshots or opaque "AI job risk calculators" that invent black-box percentages without citations, `nextwave` treats occupational AI impact as a **verifiable, versioned public ledger**:
- Every single number is linked to an inspectable upstream dataset, paper, or filing (with dataset version, methodology, and source URL).
- Unverified dimensions stay explicitly null/unverified rather than hallucinated, pairing every gap with a zero-friction community submission action.
- Built-in reverse subscription (filtered RSS/Atom/JSON Feed + signed Webhooks) and an Open API turn a passive chart into live, composable public infrastructure.

## Operating Context

- Bilingual primary workflow (Simplified Chinese `zh-CN` and English `en`), merging China's National Occupational Classification (`国家职业分类大典 2022`) with US BLS / O*NET and empirical AI usage studies.
- Dual deployment topology: works seamlessly with live Cloudflare Workers + D1 + R2 backend AND degrades gracefully on static GitHub Pages (serving verified static JSON datasets, prebuilt RSS/Atom/JSON feeds, OpenAPI spec, and GitHub Issue/PR pre-filled submission links when no live API base is attached).
- Repository targets: `https://github.com/nxwvlab/nextwave` (open-source repository & community issues) and `https://github.com/nxwvlab/nxwvlab.github.io` (root domain `https://nxwvlab.github.io/`).

## Capabilities and Constraints

- **Verifiable Data Only:** Core seed data must be ingested directly from authentic public open datasets (`karpathy/jobs` BLS exposure, `Optima-Chat/china-jobs` 1,639 China occupations, `microsoft/working-with-ai` 785 O*NET Bing Copilot applicability scores, `openai/GPTs-are-GPTs` O*NET exposure scores). Zero fabricated layoff numbers, salaries, or scores.
- **Fine-Grained Classification:** Multi-axis taxonomy spanning 5 verified exposure tiers (`core-displaced`, `high-restructure`, `hybrid-augmented`, `low-exposure`, `irreplaceable`) plus `unverified`, alongside unified sector hierarchies, region/classification system (`CN-2022`, `US-BLS`, `US-ONET`), and task barrier tags (physical dexterity, regulatory liability, interpersonal care, digital/symbolic).
- **Open Community Submissions:** Anyone can submit a new occupation or evidence update via Cloudflare Worker + D1 (stored with `pending_review` / `verified` provenance states, URL validation, rate limiting) and optionally export a pre-formatted GitHub Issue/PR payload.
- **Reverse Subscriptions:** Dynamic & static filtered RSS 2.0, Atom 1.0, and JSON Feed 1.1 endpoints, plus Cloudflare D1 + Cron-backed Webhook subscriptions (Generic HMAC-SHA256 JSON, Slack, Discord, Feishu/Lark, WeCom) triggered on verified updates or threshold crossings.
- **Public Open API:** CORS-enabled REST JSON API (`/api/v1/*`), OpenAPI 3.1 specification (`/api/v1/openapi.json`), R2 versioned snapshot downloads (JSON/CSV), and `llms.txt`.
- **Free-Tier Budget:** Must stay strictly inside Cloudflare Free Plan (Workers 100k req/day, D1 5M reads/day & 100k writes/day, R2 10GB storage & 0 egress) and GitHub Free/Pages limits.

## Brand Commitments

- **Project Name:** `nextwave` — strictly all-lowercase everywhere in branding, wordmark, UI, docs, and package naming (never CamelCase or PascalCase like `NextWave`).
- **Tone:** Evidence-first, calm, precise, non-alarmist, ergonomic, and transparent about uncertainty.

## Evidence on Hand

- Live verified upstream open repositories accessible for ingestion during build:
  - `karpathy/jobs` (342 US BLS occupations, 0–10 AI exposure scores + rationales + employment/outlook data)
  - `Optima-Chat/china-jobs` (1,639 China 2022 National Occupational Classification roles, 0–10 scores + 7th Census employment figures)
  - `microsoft/working-with-ai` (785 O*NET occupations, empirical Bing Copilot AI applicability scores + physical task distinctions)
  - `openai/GPTs-are-GPTs` (O*NET occupation-level GPT-4 & human-annotated E1/E2 exposure scores)
- Absent evidence that must NOT be fabricated: real-time company layoff counts per occupation (unless pulled from a cited source or submitted by users with verifiable URLs), proprietary salary surveys, or unverified 2026 forecast percentages.

## Product Principles

1. **Provenance Before Polish:** Every score, tier, and claim must trace to a clickable source, methodology, and timestamp; honesty about missing data beats synthetic completeness.
2. **Ergonomic Scanability:** Users scan thousands of occupations—filtering, sorting, comparing, and inspecting evidence must feel instantaneous, keyboard-friendly, and free of visual noise.
3. **Open by Default:** Every view on screen has a corresponding Open API route, feed URL, and contribution action.
4. **Zero-Cost Longevity:** Architecture favors static-first caching, edge compute, SQLite/D1, R2 snapshots, and automated GitHub Actions so the project stays alive indefinitely at $0/month.

## Accessibility & Inclusion

- WCAG AA contrast (≥4.5:1 body text, ≥3:1 large text and UI controls) across all risk-tier badges and data visualizations.
- Risk tiers must never rely on color alone: pair every tier with concise text label, numeric range, and distinct geometric/pattern indicator for color-vision deficiency accessibility.
- Full keyboard navigation across search, filter pills, sortable ledger table, detail drawer, and submission form.
