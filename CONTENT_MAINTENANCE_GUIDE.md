# Content Maintenance Guide

## 1. Keeping Tool Coverage at 100% as Dhiraj.app Evolves

1. Sync or inspect the live catalogue from `dhiraj.app`:
   ```bash
   npm run tools:sync
   ```
2. Whenever `dhiraj.app` adds a new active tool:
   - Add a dedicated `SeedGuide` with `guideKind: "tool"`, `primaryToolSlug: "<new-slug>"`, and verified math/code checks in the matching file under `src/lib/seed-data/tools/`.
   - Add the tool link to its matching category guide in `src/lib/seed-data/category-guides.ts`.
   - Re-run `npm run content:map` to refresh `data/tool-guide-map.json` and assert `0` errors / `0` warnings.
   - Run `npm run db:seed` (idempotent by `slug`) to load newly authored guides into MySQL or local file storage.

## 2. Commands Reference

| Command | Purpose |
| --- | --- |
| `npm run content:check` | Offline check: 85/85 coverage, 9/9 category guides, SEO uniqueness, links, JSON-LD, placeholders, math & code checks |
| `npm run content:map` | Same check + regenerates `data/tool-guide-map.json` for reciprocal `dhiraj.app` integration |
| `npm run db:seed` | Idempotently seeds categories, tools, guides, quality reports, and topic clusters |
| `npm run verify` | Full `typecheck` + `lint` + `test` (incl. `tests/content-ecosystem.test.ts`) + `build` |

## 3. Adding or Updating Programmatic Verifiers

When adding a new calculator guide with worked numeric examples, add a matching assertion in `calculationChecks` (supported engines in `src/lib/verification/calculators.ts`) or `codeChecks` (`json`, `xml`, `base64`, `uuid_v4`, `regex` in `src/lib/verification/code-validator.ts`). Never rely on mental math for worked examples.

## 4. Review Cadence

- **Quarterly:** Re-verify high-impact finance disclaimers, university CGPA notes, and Dhiraj.app tool sync diff (`lastVerifiedAt`).
- **On CI PRs:** `.github/workflows/ci-security.yml` automatically runs `npm run content:check` alongside typecheck, lint, tests, audit, and build.
- **Multilingual Expansion:** Keep localized Marathi (`mr`) and Hindi (`hi`) drafts in `EDITOR_REVIEW` until reviewed by a fluent human editor.
