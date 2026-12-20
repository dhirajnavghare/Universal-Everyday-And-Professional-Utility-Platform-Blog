# Dhiraj.blog — Simple Digital Life

**Learn. Understand. Get Things Done.**

Dhiraj.blog is the independent evergreen knowledge and educational companion platform for [Dhiraj.app](https://dhiraj.app) (`Dhiraj.app = Do Something. Dhiraj.blog = Learn Something.`).

## Key Capabilities

- **Verified Dhiraj.app Tool Catalogue (85 active tools, 9 categories):** Extracted from `dhiraj.app` commit `7544556` into `data/dhiraj-app-catalogue.snapshot.json` and synchronised remotely via official `llms.txt` and read-only MCP (`/api/mcp`) endpoints — never HTML scraping, never fabricated tool URLs.
- **102 Verified Guides (101 Published + 1 Hindi Draft) — 85/85 Tools Covered:** Dedicated tool guides for all 85 active `dhiraj.app` tools, 9 category-level knowledge hubs, 2 cross-tool technical/hygiene guides, the original foundational guides (incl. Marathi `/marathi/digital-technology-basics`), and a Hindi draft in `EDITOR_REVIEW`.
- **Note on EMI Calculator:** Inspection of the `dhiraj.app` active tool registry confirmed no live `/tools/emi-calculator` page exists yet. The EMI guide explicitly notes this and links only to verified active tools (`monthly-budget-planner`, `compound-interest-calculator`, `simple-interest-calculator`).
- **Tool-to-Article Intelligence Engine:** Discovers deduplicated evergreen guide opportunities and topic clusters strictly from verified tools.
- **Configurable Gemini API Provider:** Server-side only (`src/lib/ai/gemini.ts`) with daily token budget, per-article limit, manual pause kill-switch, exponential backoff retries, `429` handling, deduplication, and cost logging.
- **Programmatic Verification & Quality Screening:** Verifies worked math calculations and code examples (`JSON`, `XML`, `Base64`, `UUID v4`, `Regex`), checks broken tool/internal links, readability, SEO metadata, financial disclaimers, and similarity against existing first-party articles (clearly labeled as screening, not legal proof).
- **Strict Human-Approval Publishing Gate:** AI drafts always enter `AI_REVIEW` / `EDITOR_REVIEW` and can never publish without explicit human approval notes (`auto_publish_enabled=false` by default).
- **22-Table Drizzle ORM MySQL Schema:** All 21 required tables plus normalized `article_tag_links` (`drizzle/0000_init.sql`), paired with an atomic JSON file fallback for local dev/testing when `MYSQL_*` is unset.
- **16-Section Editorial Dashboard (`/admin`):** Full RBAC (`owner`, `editor`, `reviewer`), `scrypt` password hashing, SHA-256 hashed `HttpOnly` sessions, Origin + CSRF protection, rate limiting, revision diff viewer, publication calendar, asset licence register, internal link audit, AI usage dashboard, and privacy-first cookie-free analytics.
- **Multilingual Ready:** English (`en`) initially, Marathi (`mr` at `/marathi/...`) and Hindi (`hi` at `/hindi/...`) architecture built in.

## Quick Start (Local)

```bash
npm install
cp .env.example .env.local
# Optional local admin bootstrap (creates .local-data/dhiraj-blog-db.json automatically on first run):
ADMIN_BOOTSTRAP_EMAIL=admin@dhiraj.blog \
ADMIN_BOOTSTRAP_PASSWORD='StrongLocalPassword123!' \
npm run db:create-admin

npm run dev   # http://localhost:3000 (Studio at /admin)
```

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run verify      # Runs all four above
npm run db:generate # Regenerate Drizzle MySQL SQL migrations
npm run db:migrate  # Apply MySQL migrations
npm run db:seed     # Idempotent seed
npm run tools:sync  # Official remote sync (or pass "snapshot")
npm run cron:run    # Run finite batch job queue
```

See [docs/HOSTINGER_DEPLOYMENT.md](docs/HOSTINGER_DEPLOYMENT.md) for production Hostinger Premium deployment steps.

## License

This project's source code is licensed under the **GNU Affero General Public License v3.0 (`AGPL-3.0-only`)** — see [LICENSE](LICENSE). Third-party dependencies retain their own respective licenses (see `/admin/assets` and `package.json`). Original editorial guides remain governed by the site Terms of Use (`/terms`).
