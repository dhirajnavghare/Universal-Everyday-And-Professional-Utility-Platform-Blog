# Functionality Improvements — Dhiraj.blog

**Date:** 2026-12-20

## Public Reader Experience
- **Copyable Code & Formula Blocks:** Added [CodeBlock.tsx](src/components/CodeBlock.tsx) inside `MarkdownArticle` so readers can copy JSON, XML, Regex, EMI, and compounding formulas in one click with visual confirmation (`Copied`).
- **Multilingual Filtering:** Exposed `All / English / मराठी / हिन्दी` filter pills directly on `/guides`, preserving active category filters across links.
- **Accurate Tool Counts:** `/tools` now shows `All (85)` and exact per-category counts even while viewing a filtered category.
- **Search-to-Tool Bridge:** `/search` now offers a direct link to `/tools?q=<query>` both alongside guide results and inside empty states so readers always find the companion tool.
- **Loading & Error Resilience:** Added editorial skeleton `loading.tsx` and safe route boundary `error.tsx` (plus `global-error.tsx`).
- **Richer Evergreen Guides:** Enriched 14 concise starter guides with original checklists, reverse-formula examples, aspect-ratio upload guides, and Indian/global unit-conversion checks.

## Editorial Studio (`/admin`)
- **Drafts Manager (Section 6):** Added search, status filter chips, "+ New Manual Draft" creation form, and guarded delete (non-published only).
- **Draft Editor:** Added live **Write / Preview** toggle rendering exact public prose typography, editable `primaryToolSlug` & `tags` fields, "View Live" link on published guides, Delete button, and full untruncated scrollable revision diffs.
- **Topic Discovery (Section 3):** Added status filter pills plus per-row **Queue AI Draft**, **Dismiss**, and **Restore** buttons.
- **Editorial Review (Section 7):** Added automated gate badge (`PASS` / `CHECK ISSUES`) and itemized SEO/link/grammar/math/code/disclaimer findings directly on each review card.
- **Publication Calendar (Section 8):** Added **Publish Due** manual trigger and per-row **Cancel** buttons returning scheduled guides safely to `APPROVED`.
- **Asset Licence Register (Section 13):** Added per-row Delete with confirmation.
- **Analytics (Section 15):** Added accessible inline bar chart comparing guide views vs Dhiraj.app companion tool clicks (zero extra chart bundle weight).
- **Users & Settings (Section 16):** Added live Role selector and Activate/Deactivate controls protecting the last active `owner`.
