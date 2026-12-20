import { BRAND, DEFAULT_CONTENT_CATEGORIES, DEFAULT_SYSTEM_SETTINGS } from "@/lib/constants";
import { loadVerifiedSnapshot } from "@/lib/dhiraj-app/snapshot";
import { discoverTopicsFromTools } from "@/lib/intelligence/topics";
import { extractInternalLinksFromArticle } from "@/lib/jobs/processor";
import { evaluateArticleQuality } from "@/lib/quality/checker";
import type { BlogRepository } from "@/lib/repository/types";
import type { ArticleRecord, AssetLicenceRecord } from "@/lib/types";
import { countWords, estimateReadingTimeMinutes, newId, nowIso } from "@/lib/utils";
import { ALL_SEED_GUIDES } from "./all-guides";

export async function runSeed(
  repo: BlogRepository,
  options?: { silent?: boolean }
): Promise<{
  categoriesSeeded: number;
  toolsSeeded: number;
  guidesSeeded: number;
  topicsDiscovered: number;
  assetsSeeded: number;
}> {
  const batchable = repo as BlogRepository & {
    withBatch?: <T>(fn: () => Promise<T>) => Promise<T>;
  };
  if (typeof batchable.withBatch === "function") {
    return batchable.withBatch(() => runSeedInternal(repo, options));
  }
  return runSeedInternal(repo, options);
}

async function runSeedInternal(
  repo: BlogRepository,
  options?: { silent?: boolean }
): Promise<{
  categoriesSeeded: number;
  toolsSeeded: number;
  guidesSeeded: number;
  topicsDiscovered: number;
  assetsSeeded: number;
}> {
  const log = (msg: string) => {
    if (!options?.silent) console.log(msg);
  };
  const ts = nowIso();

  // 1. Default system settings (strict defaults: auto_publish_enabled = false)
  for (const s of DEFAULT_SYSTEM_SETTINGS) {
    const existing = await repo.getSystemSetting(s.key);
    if (existing === null) {
      await repo.upsertSystemSetting({
        key: s.key,
        value: s.value,
        description: s.description,
        updatedBy: "system_seed",
        updatedAt: ts,
      });
    }
  }

  // 2. Content categories (6 categories incl. Marathi & Hindi)
  await repo.upsertContentCategories(
    DEFAULT_CONTENT_CATEGORIES.map((c) => ({
      id: newId("cat"),
      ...c,
      createdAt: ts,
    }))
  );

  // 3. Verified Dhiraj.app 85-tool catalogue snapshot
  const snap = loadVerifiedSnapshot();
  await repo.upsertToolCategories(snap.categories);
  const existingTools = await repo.listTools();
  const existingToolBySlug = new Map(existingTools.map((t) => [t.slug, t]));
  await repo.upsertTools(
    snap.tools.map((t) => ({
      ...t,
      id: existingToolBySlug.get(t.slug)?.id ?? t.id,
    }))
  );
  const allTools = await repo.listTools();

  // 4. Verified starter asset licence register (first-party & permissive OSS assets only)
  const existingAssets = await repo.listAssetLicences();
  let assetsSeeded = 0;
  if (existingAssets.length === 0) {
    const seedAssets: Omit<AssetLicenceRecord, "id" | "createdAt">[] = [
      {
        assetName: "Dhiraj.blog Inline Editorial SVG Brand Mark",
        assetType: "icon",
        sourceType: "self_created",
        sourceUrl: null,
        authorOrVendor: "Dhiraj Navghare",
        licenceName: "First-party owned (Dhiraj.blog)",
        licenceUrl: null,
        attributionRequired: false,
        attributionText: null,
        usedInPath: "src/components/SiteHeader.tsx",
        verifiedAt: ts,
        notes: "Original minimal geometric logo created in-house.",
      },
      {
        assetName: "Lucide Icons",
        assetType: "icon",
        sourceType: "open_source",
        sourceUrl: "https://lucide.dev/",
        authorOrVendor: "Lucide Contributors",
        licenceName: "ISC License",
        licenceUrl: "https://github.com/lucide-icons/lucide/blob/main/LICENSE",
        attributionRequired: false,
        attributionText: "Lucide icons used under ISC License.",
        usedInPath: "src/components/**",
        verifiedAt: ts,
        notes: "Installed via npm package lucide-react.",
      },
      {
        assetName: "System UI Serif / Sans / Mono Typography Stack",
        assetType: "font",
        sourceType: "open_source",
        sourceUrl: null,
        authorOrVendor: "OS / Browser Provided Fonts",
        licenceName: "Pre-installed OS system fonts (no third-party font files bundled)",
        licenceUrl: null,
        attributionRequired: false,
        attributionText: null,
        usedInPath: "src/app/globals.css",
        verifiedAt: ts,
        notes: "Zero external Google Fonts CDN calls; preserves privacy and instant load.",
      },
    ];
    for (const a of seedAssets) {
      await repo.createAssetLicence({ id: newId("asset"), ...a, createdAt: ts });
      assetsSeeded++;
    }
  }

  // 5. Seed the complete 102-guide ecosystem (85 dedicated tool guides, 9 category guides, supporting & localized guides)
  const allSeedGuides = ALL_SEED_GUIDES;
  let guidesSeeded = 0;

  // Create records first so cross-article link checks know all seeded slugs
  const createdIds: string[] = [];
  for (const g of allSeedGuides) {
    const existing = await repo.findArticleBySlug(g.slug);
    if (existing) continue;

    const wc = countWords(g.contentMarkdown);
    const isPublished = g.status === "PUBLISHED";
    const article: ArticleRecord = {
      id: newId("art"),
      slug: g.slug,
      routePrefix: g.routePrefix,
      title: g.title,
      seoTitle: g.seoTitle,
      metaDescription: g.metaDescription,
      excerpt: g.excerpt,
      contentMarkdown: g.contentMarkdown,
      status: g.status,
      locale: g.locale,
      categorySlug: g.categorySlug,
      clusterId: null,
      topicId: null,
      primaryToolSlug: g.primaryToolSlug,
      toolSlugs: g.toolSlugs,
      tags: g.tags,
      faqs: g.faqs,
      furtherReadingSlugs: g.furtherReadingSlugs,
      calculationChecks: g.calculationChecks,
      codeChecks: g.codeChecks,
      readingTimeMinutes: estimateReadingTimeMinutes(wc),
      wordCount: wc,
      provenanceType: "original_first_party",
      provenanceNotes:
        "Original first-party starter guide authored from verified Dhiraj.app catalogue metadata and mathematically tested examples.",
      generationModel: null,
      isHighImpact: g.isHighImpact,
      qualityScore: null,
      qualityReport: null,
      originalityScore: null,
      requiresHumanReview: g.isHighImpact || g.status !== "PUBLISHED",
      approvedById: isPublished ? "seed_owner" : null,
      approvedByName: isPublished ? BRAND.authorName : null,
      approvedAt: isPublished ? ts : null,
      publishedAt: isPublished ? ts : null,
      lastVerifiedAt: ts,
      currentVersion: 1,
      authorName: BRAND.authorName,
      createdAt: ts,
      updatedAt: ts,
    };

    await repo.createArticle(article, {
      id: newId("rev"),
      articleId: article.id,
      version: 1,
      title: article.title,
      seoTitle: article.seoTitle,
      metaDescription: article.metaDescription,
      contentMarkdown: article.contentMarkdown,
      changeSummary: "Initial verified first-party starter guide.",
      editedById: isPublished ? "seed_owner" : null,
      editedByName: BRAND.authorName,
      createdAt: ts,
    });
    createdIds.push(article.id);
    guidesSeeded++;
  }

  // Run quality checks (with precomputed shingle cache to stay fast) & populate internal links
  const allArticles = await repo.listArticles();
  const shingleCache = new Map<string, Set<string>>();
  for (const id of createdIds) {
    const art = allArticles.find((a) => a.id === id);
    if (!art) continue;
    const report = evaluateArticleQuality({
      article: art,
      otherArticles: allArticles,
      tools: allTools,
      minOriginalityScore: 75,
      minWordCount: 300, // allow concise localized/overview starter guides cleanly
      shingleCache,
    });
    await repo.updateArticle(art.id, {
      qualityScore: report.overallScore,
      originalityScore: report.originalityScore,
      qualityReport: report,
      wordCount: report.wordCount,
      readingTimeMinutes: report.readingTimeMinutes,
    });
    const links = extractInternalLinksFromArticle(art).map((l) => ({
      ...l,
      status: (l.targetType === "tool"
        ? allTools.some(
            (t) => l.targetUrl.endsWith(`/tools/${t.slug}`) && t.availabilityStatus === "active"
          )
          ? "valid"
          : "broken"
        : "valid") as "valid" | "broken",
      lastCheckedAt: ts,
    }));
    await repo.replaceArticleInternalLinks(art.id, links);
    if (art.status === "PUBLISHED") {
      await repo.createEditorialReview({
        id: newId("erev"),
        articleId: art.id,
        reviewerId: "seed_owner",
        reviewerName: BRAND.authorName,
        decision: "approved",
        notes: "Initial verified first-party guide approved during platform seed.",
        originalityScore: report.originalityScore,
        qualityScore: report.overallScore,
        checksSnapshot: {
          passedGate: report.passedGate,
          mathChecks: report.mathChecks.length,
          codeChecks: report.codeChecks.length,
        },
        createdAt: ts,
      });
    }
  }

  // 6. Run Tool-to-Article Intelligence Engine to seed clusters & initial ideas
  const existingTopics = await repo.listTopics();
  let topicsDiscovered = 0;
  if (existingTopics.length === 0) {
    const disc = await discoverTopicsFromTools(repo, { limit: 25 });
    topicsDiscovered = disc.topicsCreated;
  }

  log(
    `Seed complete: ${DEFAULT_CONTENT_CATEGORIES.length} categories, ${allTools.length} verified tools, ${guidesSeeded} new guides, ${topicsDiscovered} discovered topics, ${assetsSeeded} asset licences.`
  );

  return {
    categoriesSeeded: DEFAULT_CONTENT_CATEGORIES.length,
    toolsSeeded: allTools.length,
    guidesSeeded,
    topicsDiscovered,
    assetsSeeded,
  };
}
