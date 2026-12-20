# Performance & Scalability Report

## 1. Latest Measured Baseline (102-Guide / 85-Tool Build, `2026-12-20`)

Measured against local production build (`next start -H 127.0.0.1 -p 3094`, Node `v26.13.0`, local file repository with 101 published guides, 85 active tools, 25 topics):

- **Load Test:** `200` requests, concurrency `20` across 10 mixed routes (`/`, `/guides`, `/guides?page=9`, `/tools`, `/categories`, `/technology/hash-generator-explained`, `/finance/small-business-and-freelancers-guide`, `/guides/everyday-calculators-and-utilities-guide`, `/sitemap.xml`, `/llms.txt`)
- **Result:** **`200 / 200` OK (`0` failures)**
- **Throughput:** **`276.1 req/s`**
- **Latency:** **`p50 = 79.99 ms`**, **`p95 = 105.95 ms`**, **`p99 = 112.34 ms`**
- **Build Speed:** `next build --webpack` compiled in **`2.3s`**, TypeScript finished in **`1.3s`**, 24 static pages prerendered in **`195ms`**.
- **Memory Note:** `ps` RSS command in the benchmark script measured the `npx` parent launcher (`84 MB`); prior direct `next-server` child RSS baseline on the 22-guide build was `369.7 MB`. Verify actual Hostinger Node worker RSS after MySQL deployment.

## 2. Optimizations Implemented

- **Precomputed 5-word shingle cache (`src/lib/quality/checker.ts` + `seed-runner.ts`):** Eliminates redundant `O(n²)` Markdown stripping and shingling when running originality screening across 102+ articles.
- **`mtimeMs` + `size`-validated caching:** Applied to both `FileBlogRepository` and `loadToolGuideMap()` (`data/tool-guide-map.json`) to avoid re-parsing JSON per request while staying instantly fresh on updates.
- **Crawler-friendly caching:** Added `Cache-Control: public, max-age=300, stale-while-revalidate=600` to `/feed.xml` and `/llms.txt`.
- **Bounded MySQL pooling (`src/db/mysql.ts`):** `connectionLimit: 5`, `queueLimit: 25`, `connectTimeout: 10_000`, `enableKeepAlive: true` — tuned safely for shared Hostinger Premium MySQL connection caps.
- **Zero heavy client assets:** System font stack (no external Google Fonts requests), no third-party ad/tracking scripts, `compress: true`.
- **Pagination:** `/guides` serves `PAGE_SIZE = 12` (9 pages for 101 published guides) with accessible `Prev`/`Next` navigation.

## 3. Scaling Watchpoints

- Add a composite `(status, updated_at)` index on `articles` via a new Drizzle migration (`0001_*.sql`) once the corpus exceeds ~5,000 rows.
- Switch `/sitemap.xml` to cached/revalidated output or sitemap indexing if article count grows past 10,000.
