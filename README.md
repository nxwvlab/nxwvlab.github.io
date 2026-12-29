<p align="left">
  <img src="brand/logo.svg" width="56" height="56" alt="nxwvlab nextwave logo" />
</p>

# nextwave

> Live root site: **https://nxwvlab.github.io/** · Source repository: **https://github.com/nxwvlab/nextwave** · Organization: **https://github.com/nxwvlab**

**nextwave** is an open, bilingual (`zh-CN` / `en`), continuously updated observatory mapping which occupations are largely automated by AI, which are undergoing augmentation/restructuring, which remain low-exposure, which are effectively irreplaceable, and which lack verified data yet — backed strictly by publicly verifiable, SHA-256-checksummed upstream sources.

**nextwave** 是一个开源、中英文双语、可持续迭代的职业 AI 替代溯源图谱与开放数据平台：清晰呈现“高度替代 / 深度重构 / 人机协同 / 低暴露 / 几乎不可替代 / 暂无实证待提交”六级光谱，拒绝编造任何缺失数据，并内置开放社区提交、反向订阅（RSS/Atom/JSON Feed/Webhook）与公共 Open API。

---

## Core Features / 核心特性

- **Verifiable Multi-Source Data Only / 严格可验证多源数据**：
  - Ingests real open datasets with upstream URLs & SHA-256 checksums:
    - `Optima-Chat/china-jobs` — 1,639 roles from China's 2022 National Occupational Classification (`国家职业分类大典 2022`) + 2020 7th National Census middle-category employment estimates.
    - `karpathy/jobs` — 342 US BLS Occupational Outlook Handbook roles with 0–10 exposure scores, rationales, 2024 headcount, 2034 outlook, median pay, and official `bls.gov` URLs.
    - `microsoft/working-with-ai` — 785 O*NET roles measured on 200,000 real Bing Copilot conversations (NeurIPS paper).
    - `openai/GPTs-are-GPTs` — 923 O*NET roles with human annotator & GPT-4 task exposure (`β = E1 + 0.5·E2`).
  - **779 multi-source reconciled occupations** displaying exact cross-study consensus whiskers (`min–max` spread) rather than hiding methodological disagreement.
  - **Zero fabrication**: 2026 emerging roles and unavailable local metrics remain strictly `null` / `unverified` with inline community submission prompts.
- **Fine-Grained Classification / 精细多维归类**：
  - 6 accessible exposure tiers (`T5`..`T0`) encoded with color + code + geometric swatch patterns.
  - 12 unified cross-region sectors (`S01`..`S12`) preserving official GB/BLS/O*NET subcategories underneath.
  - 5 task-barrier tags (`digital-symbolic`, `physical-field`, `human-care`, `regulated-liability`, `emerging-2026`).
  - Side-by-side comparison drawer for up to 4 roles.
- **Open Community Submissions / 开放社区提交**：
  - Anyone can submit a new occupation, empirical citation, score calibration, or official AI layoff filing via Cloudflare Worker + D1 (`POST /api/v1/submissions`) or 1-click pre-filled GitHub Issue/PR templates.
- **Reverse Subscriptions / 反向订阅推送**：
  - Dynamic & static filtered **RSS 2.0**, **Atom 1.0**, and **JSON Feed 1.1** synchronized in real time with your active explorer filters.
  - **Cloudflare D1 + Cron Webhook Push** supporting Generic JSON (`x-nextwave-signature-256` HMAC-SHA256 signed), Feishu/飞书, WeCom/企业微信, Slack, and Discord.
- **Public Open API & R2 Snapshots / 开放 API 与全量导出**：
  - CORS-open REST API (`/api/v1/*`), OpenAPI 3.1.0 spec (`/api/v1/openapi.json`), `llms.txt`, and Cloudflare R2 / static JSON & CSV snapshots.
- **Zero-Cost Cloud Architecture / 零成本免费云栈**：
  - Frontend deploys simultaneously to **GitHub Pages** (static mirror with full snapshot & static feeds) and **Cloudflare Workers Static Assets**.
  - Backend runs entirely within Cloudflare Free Tier (**Workers** 100k req/day, **D1** SQLite 5M reads/day, **R2** 10GB storage / $0 egress, **Cron Triggers**) + **GitHub Actions** weekly automated upstream dataset sync PRs.

---

## Architecture / 工程架构

```text
nextwave/
├── packages/shared/       # Single source of truth: types, taxonomy, scoring, validators, RSS/Atom/JSON Feed, OpenAPI, CSV
├── scripts/
│   ├── sync-datasets.mjs  # Fetch upstream open datasets, verify SHA-256, cross-link SOC/GB, emit snapshots & static feeds
│   └── seed-d1.mjs        # Compile idempotent Cloudflare D1 SQL seed batches
├── apps/worker/           # Cloudflare Workers + Hono + D1 + R2 + Cron (Clean ports/adapters/services DIP layering)
├── apps/web/              # React 19 + Vite + TypeScript + Tailwind CSS v4 (Civic Timetable & Wayfinding workbench)
├── data/generated/        # Verified normalized snapshots (occupations.json, summary.json, changelog.json, occupations.csv)
└── .github/workflows/     # Automated GitHub Pages deploy, Cloudflare Worker deploy, and weekly upstream sync PRs
```

---

## Local Development / 本地开发

```bash
pnpm install
pnpm --filter @nextwave/shared build
pnpm run sync:data          # Fetch & SHA-256 verify upstream open datasets
pnpm run seed:sql           # Generate D1 SQL seed batches
pnpm run build              # Build shared + web + typecheck worker
pnpm run test               # Run shared + worker integration tests
pnpm run dev:web            # Start frontend at http://localhost:5173
```

### Run Cloudflare Worker + Local D1

```bash
pnpm --filter @nextwave/worker run d1:migrate:local
for f in apps/worker/seed/*.sql; do
  pnpm --filter @nextwave/worker exec wrangler d1 execute nextwave-db --local --file="$f"
done
pnpm run dev:worker         # Start Worker API at http://127.0.0.1:8787
```

---

## Free-Tier Deployment / 免费托管部署

### 1. Cloudflare Workers + D1 + R2 (Live Full-Stack)

```bash
# Authenticate locally with your CLOUDFLARE_API_TOKEN (never commit tokens to git!)
export CLOUDFLARE_API_TOKEN="<your-token>"

# Create D1 & R2 once
pnpm --filter @nextwave/worker exec wrangler d1 create nextwave-db
pnpm --filter @nextwave/worker exec wrangler r2 bucket create nextwave-snapshots

# Update database_id in apps/worker/wrangler.toml, then apply migrations & seed
pnpm --filter @nextwave/worker run d1:migrate:remote
for f in apps/worker/seed/*.sql; do
  pnpm --filter @nextwave/worker exec wrangler d1 execute nextwave-db --remote --file="$f"
done

# Upload R2 snapshots & deploy Worker + Static Assets
pnpm --filter @nextwave/worker exec wrangler r2 object put nextwave-snapshots/snapshots/latest/occupations.json --file data/generated/occupations.json --content-type "application/json; charset=utf-8" --remote
pnpm --filter @nextwave/worker exec wrangler r2 object put nextwave-snapshots/snapshots/latest/occupations.csv --file data/generated/occupations.csv --content-type "text/csv; charset=utf-8" --remote
pnpm --filter @nextwave/worker exec wrangler secret put ADMIN_TOKEN
pnpm --filter @nextwave/worker exec wrangler deploy
```

### 2. GitHub Pages Mirror + Automated Weekly Sync

1. Push to `https://github.com/nxwvlab/nxwvlab.github.io` (serves directly at `https://nxwvlab.github.io/` with zero subpath).
2. Enable **Settings → Pages → Source: GitHub Actions**.
3. Optional repository variables/secrets:
   - Variable `NEXTWAVE_API_BASE_URL`: your deployed Worker origin (so GitHub Pages seamlessly upgrades to live D1 submissions & Webhooks!).
   - Secrets `CLOUDFLARE_API_TOKEN` & `CLOUDFLARE_ACCOUNT_ID`: enables automatic Worker + D1 + R2 deployments via `.github/workflows/deploy-worker.yml`.

---

## License

MIT — Upstream datasets retain their respective open licenses as cited in `data/generated/summary.json` and the in-app **Sources & Log** view.
