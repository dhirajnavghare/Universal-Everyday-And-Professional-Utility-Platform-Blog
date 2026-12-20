import { ALLOWED_ROUTE_PREFIXES, BRAND, DEFAULT_CONTENT_CATEGORIES } from "@/lib/constants";
import type { SeedGuide } from "@/lib/seed-data/types";
import { buildArticleJsonLd, buildFaqJsonLd } from "@/lib/seo/metadata";
import type { ArticleRecord, ToolCategoryRecord, ToolRecord } from "@/lib/types";
import { countWords, getArticleUrlPath, stripMarkdown } from "@/lib/utils";
import { runCalculationChecks } from "@/lib/verification/calculators";
import { runCodeChecks } from "@/lib/verification/code-validator";

export interface ContentIssue {
  severity: "error" | "warning";
  code: string;
  articleSlug?: string;
  toolSlug?: string;
  message: string;
}

export interface ToolGuideMapEntry {
  toolSlug: string;
  toolName: string;
  toolUrl: string;
  categorySlug: string;
  guideSlug: string;
  guideUrl: string;
  guidePath: string;
  guideTitle: string;
  categoryGuideSlug: string | null;
  categoryGuidePath: string | null;
  categoryGuideTitle: string | null;
}

export interface ContentValidationSummary {
  totalActiveTools: number;
  coveredToolsCount: number;
  uncoveredToolSlugs: string[];
  coveragePercent: number;
  totalToolCategories: number;
  coveredCategoriesCount: number;
  missingCategoryGuideSlugs: string[];
  totalGuides: number;
  publishedGuides: number;
  draftGuides: number;
  dedicatedToolGuides: number;
  categoryGuides: number;
  supportingGuides: number;
  mathChecksPassed: number;
  mathChecksTotal: number;
  codeChecksPassed: number;
  codeChecksTotal: number;
  totalWordCount: number;
  issues: ContentIssue[];
  errorCount: number;
  warningCount: number;
  passed: boolean;
  toolGuideMap: ToolGuideMapEntry[];
}

const VALID_PREFIXES = new Set<string>(ALLOWED_ROUTE_PREFIXES);
const VALID_CONTENT_CATS = new Set(DEFAULT_CONTENT_CATEGORIES.map((c) => c.slug));

// Known existing dedicated tool guides from the initial guides-part1.ts / guides-part2.ts corpus.
// Broader conceptual guides (how-emi-works, digital-privacy-basics, pdf-file-format-explained,
// professional-email-writing-basics, digital-technology-basics, hindi-digital-safety-starter)
// are intentionally excluded from tool-specific coverage counts.
export const LEGACY_DEDICATED_TOOL_GUIDE_SLUGS = new Set([
  "compound-interest-explained",
  "how-to-calculate-percentage",
  "how-to-calculate-working-days",
  "date-difference-calculations-explained",
  "what-is-json",
  "json-vs-xml",
  "uuid-explained",
  "base64-explained",
  "regular-expressions-explained",
  "image-compression-explained",
  "image-dimensions-and-aspect-ratio",
  "salary-calculations-explained",
  "budgeting-fundamentals-50-30-20",
  "gpa-cgpa-and-percentage-explained",
  "time-calculations-explained",
  "unit-conversions-explained",
  "simple-interest-explained",
]);

function extractMarkdownLinks(md: string): string[] {
  const links: string[] = [];
  const re = /\[[^\]]+\]\(([^)\s]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null) {
    links.push(m[1]!);
  }
  return links;
}

function hasEmptySection(md: string): string | null {
  const lines = md.split(/\r?\n/);
  let currentHeading: string | null = null;
  let hasContent = false;
  let inCode = false;

  for (const raw of lines) {
    const line = raw.trim();
    if (line.startsWith("```")) {
      inCode = !inCode;
      if (currentHeading) hasContent = true;
      continue;
    }
    if (inCode) {
      if (currentHeading) hasContent = true;
      continue;
    }
    if (/^##\s+/.test(line)) {
      if (currentHeading && !hasContent) return currentHeading;
      currentHeading = line;
      hasContent = false;
    } else if (line.length > 0 && currentHeading) {
      hasContent = true;
    }
  }
  if (currentHeading && !hasContent) return currentHeading;
  return null;
}

export function classifyGuideKind(guide: SeedGuide): "tool" | "category" | "supporting" {
  if (guide.guideKind) return guide.guideKind;
  if (LEGACY_DEDICATED_TOOL_GUIDE_SLUGS.has(guide.slug)) return "tool";
  return "supporting";
}

export function validateContentEcosystem(input: {
  guides: SeedGuide[];
  tools: ToolRecord[];
  toolCategories: ToolCategoryRecord[];
  minWordCount?: number;
}): ContentValidationSummary {
  const { guides, tools, toolCategories } = input;
  const minWordCount = input.minWordCount ?? 300;
  const issues: ContentIssue[] = [];

  const activeTools = tools.filter((t) => t.availabilityStatus === "active");
  const toolBySlug = new Map(activeTools.map((t) => [t.slug, t]));

  const slugSeen = new Map<string, number>();
  const seoTitleSeen = new Map<string, string>();
  const metaDescSeen = new Map<string, string>();
  const guideBySlug = new Map<string, SeedGuide>();
  const guidePathSet = new Set<string>();

  for (const g of guides) {
    slugSeen.set(g.slug, (slugSeen.get(g.slug) ?? 0) + 1);
    if (!guideBySlug.has(g.slug)) guideBySlug.set(g.slug, g);
    guidePathSet.add(getArticleUrlPath(g.routePrefix, g.slug));
  }

  // Dedicated tool guides (strictly excluding category & conceptual supporting guides)
  const dedicatedGuideByTool = new Map<string, SeedGuide>();
  const categoryGuideBySlug = new Map<string, SeedGuide>();

  let publishedGuides = 0;
  let draftGuides = 0;
  let dedicatedToolGuides = 0;
  let categoryGuides = 0;
  let supportingGuides = 0;
  let mathChecksTotal = 0;
  let mathChecksPassed = 0;
  let codeChecksTotal = 0;
  let codeChecksPassed = 0;
  let totalWordCount = 0;

  for (const g of guides) {
    const kind = classifyGuideKind(g);
    const isPub = g.status === "PUBLISHED";
    if (isPub) publishedGuides++;
    else draftGuides++;

    if (kind === "tool") {
      dedicatedToolGuides++;
      if (isPub && g.primaryToolSlug) {
        if (!dedicatedGuideByTool.has(g.primaryToolSlug)) {
          dedicatedGuideByTool.set(g.primaryToolSlug, g);
        } else {
          issues.push({
            severity: "warning",
            code: "DUPLICATE_PRIMARY_TOOL",
            articleSlug: g.slug,
            toolSlug: g.primaryToolSlug,
            message: `Multiple dedicated tool guides claim primaryToolSlug "${g.primaryToolSlug}".`,
          });
        }
      }
    } else if (kind === "category") {
      categoryGuides++;
      if (isPub && g.coveredCategorySlug) {
        categoryGuideBySlug.set(g.coveredCategorySlug, g);
      }
    } else {
      supportingGuides++;
    }

    // Duplicate slug
    if ((slugSeen.get(g.slug) ?? 0) > 1) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_SLUG",
        articleSlug: g.slug,
        message: `Duplicate guide slug: "${g.slug}".`,
      });
    }

    // Duplicate SEO title & meta description (across published English/all guides)
    const seoKey = g.seoTitle.trim().toLowerCase();
    if (!seoKey) {
      issues.push({
        severity: "error",
        code: "MISSING_SEO_TITLE",
        articleSlug: g.slug,
        message: "Missing seoTitle.",
      });
    } else if (seoTitleSeen.has(seoKey)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_SEO_TITLE",
        articleSlug: g.slug,
        message: `Duplicate seoTitle also used by "${seoTitleSeen.get(seoKey)}".`,
      });
    } else {
      seoTitleSeen.set(seoKey, g.slug);
    }
    if (g.seoTitle.length > 70) {
      issues.push({
        severity: "warning",
        code: "LONG_SEO_TITLE",
        articleSlug: g.slug,
        message: `seoTitle is ${g.seoTitle.length} chars (aim <= 65).`,
      });
    }

    const descKey = g.metaDescription.trim().toLowerCase();
    if (!descKey) {
      issues.push({
        severity: "error",
        code: "MISSING_META_DESC",
        articleSlug: g.slug,
        message: "Missing metaDescription.",
      });
    } else if (metaDescSeen.has(descKey)) {
      issues.push({
        severity: "error",
        code: "DUPLICATE_META_DESC",
        articleSlug: g.slug,
        message: `Duplicate metaDescription also used by "${metaDescSeen.get(descKey)}".`,
      });
    } else {
      metaDescSeen.set(descKey, g.slug);
    }
    if (g.metaDescription.length < 100 || g.metaDescription.length > 170) {
      issues.push({
        severity: "warning",
        code: "META_DESC_LENGTH",
        articleSlug: g.slug,
        message: `metaDescription is ${g.metaDescription.length} chars (aim 110–160).`,
      });
    }

    // Category & routePrefix
    if (!VALID_CONTENT_CATS.has(g.categorySlug)) {
      issues.push({
        severity: "error",
        code: "INVALID_CATEGORY",
        articleSlug: g.slug,
        message: `Unknown content categorySlug "${g.categorySlug}".`,
      });
    }
    if (!VALID_PREFIXES.has(g.routePrefix)) {
      issues.push({
        severity: "error",
        code: "INVALID_ROUTE_PREFIX",
        articleSlug: g.slug,
        message: `Invalid routePrefix "${g.routePrefix}".`,
      });
    }

    // Word count & empty sections & placeholders
    const wc = countWords(g.contentMarkdown);
    totalWordCount += wc;
    if (isPub && wc < minWordCount) {
      issues.push({
        severity: "error",
        code: "THIN_CONTENT",
        articleSlug: g.slug,
        message: `Word count (${wc}) is below minimum (${minWordCount}).`,
      });
    }
    if (!/^##\s+/m.test(g.contentMarkdown)) {
      issues.push({
        severity: "error",
        code: "MISSING_HEADINGS",
        articleSlug: g.slug,
        message: "Article lacks ## section headings.",
      });
    }
    const emptyHeading = hasEmptySection(g.contentMarkdown);
    if (emptyHeading) {
      issues.push({
        severity: "error",
        code: "EMPTY_SECTION",
        articleSlug: g.slug,
        message: `Empty section detected: "${emptyHeading}".`,
      });
    }
    if (/\b(TODO|TBD|FIXME|\[insert|\[placeholder|lorem ipsum)/i.test(g.contentMarkdown)) {
      issues.push({
        severity: "error",
        code: "PLACEHOLDER_TEXT",
        articleSlug: g.slug,
        message: "Contains placeholder text (TODO/TBD/FIXME/[insert]/[placeholder]).",
      });
    }
    if (g.faqs.length === 0) {
      issues.push({
        severity: "error",
        code: "MISSING_FAQS",
        articleSlug: g.slug,
        message: "No FAQs provided.",
      });
    }

    // Outdated / fabricated claim guardrails
    if (/dhiraj\.app\/tools\/emi-calculator/i.test(g.contentMarkdown)) {
      issues.push({
        severity: "error",
        code: "FABRICATED_TOOL_URL",
        articleSlug: g.slug,
        message: "References non-existent https://dhiraj.app/tools/emi-calculator.",
      });
    }
    if (
      g.primaryToolSlug === "hash-generator" &&
      kind === "tool" &&
      /supports\s+MD5|generates\s+MD5|select\s+MD5/i.test(g.contentMarkdown)
    ) {
      issues.push({
        severity: "error",
        code: "OUTDATED_TOOL_CLAIM",
        articleSlug: g.slug,
        message: "Incorrectly claims Web Crypto Hash Generator supports MD5.",
      });
    }

    // Finance / high-impact disclaimer check
    const plain = stripMarkdown(g.contentMarkdown);
    if (
      (g.isHighImpact || g.categorySlug === "money-mathematics") &&
      !/not\s+(constitute\s+)?(financial|investment|tax|legal)\s+advice|educational\s+(purpose|note)/i.test(
        plain
      )
    ) {
      issues.push({
        severity: "error",
        code: "MISSING_DISCLAIMER",
        articleSlug: g.slug,
        message: "High-impact / money-mathematics guide lacks non-advice educational disclaimer.",
      });
    }

    // Tool reference validation
    if (g.primaryToolSlug && !toolBySlug.has(g.primaryToolSlug)) {
      issues.push({
        severity: "error",
        code: "INVALID_PRIMARY_TOOL",
        articleSlug: g.slug,
        toolSlug: g.primaryToolSlug,
        message: `primaryToolSlug "${g.primaryToolSlug}" is not an active verified tool.`,
      });
    }
    if (kind === "tool" && !g.primaryToolSlug) {
      issues.push({
        severity: "error",
        code: "TOOL_GUIDE_NO_PRIMARY",
        articleSlug: g.slug,
        message: "Dedicated tool guide is missing primaryToolSlug.",
      });
    }
    for (const ts of g.toolSlugs) {
      if (!toolBySlug.has(ts)) {
        issues.push({
          severity: "error",
          code: "INVALID_RELATED_TOOL",
          articleSlug: g.slug,
          toolSlug: ts,
          message: `Related tool "${ts}" is not an active verified tool.`,
        });
      }
    }
    if (g.toolSlugs.length === 0) {
      issues.push({
        severity: "error",
        code: "MISSING_RELATED_TOOLS",
        articleSlug: g.slug,
        message: "Guide has no linked tools in toolSlugs.",
      });
    }

    // Markdown link validation (internal guide paths + dhiraj.app tool URLs)
    const links = extractMarkdownLinks(g.contentMarkdown);
    let linksToPrimary = false;
    for (const href of links) {
      if (
        href.startsWith("https://dhiraj.app/tools/") ||
        href.startsWith("http://dhiraj.app/tools/")
      ) {
        const slug = href.split("/tools/")[1]?.split(/[?#]/)[0];
        if (!slug || !toolBySlug.has(slug)) {
          issues.push({
            severity: "error",
            code: "BROKEN_TOOL_LINK",
            articleSlug: g.slug,
            message: `Broken or unverified Dhiraj.app tool link: ${href}`,
          });
        } else if (slug === g.primaryToolSlug) {
          linksToPrimary = true;
        }
      } else if (href.startsWith("/") && !href.startsWith("//")) {
        const cleanPath = href.split(/[?#]/)[0]!;
        if (
          cleanPath !== "/" &&
          cleanPath !== "/tools" &&
          cleanPath !== "/guides" &&
          cleanPath !== "/categories" &&
          cleanPath !== "/search" &&
          cleanPath !== "/about" &&
          cleanPath !== "/saved" &&
          !cleanPath.startsWith("/categories/") &&
          !guidePathSet.has(cleanPath)
        ) {
          issues.push({
            severity: "error",
            code: "BROKEN_INTERNAL_LINK",
            articleSlug: g.slug,
            message: `Broken internal link: ${href}`,
          });
        }
      }
    }
    if (kind === "tool" && g.primaryToolSlug && !linksToPrimary) {
      issues.push({
        severity: "error",
        code: "MISSING_BODY_TOOL_LINK",
        articleSlug: g.slug,
        toolSlug: g.primaryToolSlug,
        message: `Dedicated tool guide does not link directly to https://dhiraj.app/tools/${g.primaryToolSlug} in its body.`,
      });
    }

    // Further reading slugs validation
    for (const fr of g.furtherReadingSlugs) {
      if (!guideBySlug.has(fr)) {
        issues.push({
          severity: "error",
          code: "INVALID_FURTHER_READING",
          articleSlug: g.slug,
          message: `furtherReadingSlug "${fr}" does not exist.`,
        });
      }
    }

    // Canonical URL + JSON-LD validation
    const canonical = `${BRAND.siteUrl}${getArticleUrlPath(g.routePrefix, g.slug)}`;
    try {
      const parsed = new URL(canonical);
      if (parsed.protocol !== "https:" || parsed.pathname.includes("//")) {
        issues.push({
          severity: "error",
          code: "INVALID_CANONICAL",
          articleSlug: g.slug,
          message: `Invalid canonical URL: ${canonical}`,
        });
      }
    } catch {
      issues.push({
        severity: "error",
        code: "INVALID_CANONICAL",
        articleSlug: g.slug,
        message: `Malformed canonical URL: ${canonical}`,
      });
    }

    const fakeRecord: ArticleRecord = {
      id: g.slug,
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
      readingTimeMinutes: 1,
      wordCount: wc,
      provenanceType: "original_first_party",
      provenanceNotes: null,
      generationModel: null,
      isHighImpact: g.isHighImpact,
      qualityScore: null,
      qualityReport: null,
      originalityScore: null,
      requiresHumanReview: false,
      approvedById: null,
      approvedByName: null,
      approvedAt: null,
      publishedAt: "2026-01-01T00:00:00.000Z",
      lastVerifiedAt: "2026-01-01T00:00:00.000Z",
      currentVersion: 1,
      authorName: BRAND.authorName,
      createdAt: "2026-01-01T00:00:00.000Z",
      updatedAt: "2026-01-01T00:00:00.000Z",
    };
    const articleLd = buildArticleJsonLd(fakeRecord, g.categorySlug);
    const faqLd = buildFaqJsonLd(g.faqs);
    if (
      articleLd["@type"] !== "Article" ||
      !articleLd.headline ||
      !articleLd.mainEntityOfPage["@id"].startsWith("https://") ||
      faqLd["@type"] !== "FAQPage" ||
      faqLd.mainEntity.some((q) => !q.name.trim() || !q.acceptedAnswer.text.trim())
    ) {
      issues.push({
        severity: "error",
        code: "INVALID_STRUCTURED_DATA",
        articleSlug: g.slug,
        message: "JSON-LD Article or FAQPage structured data is incomplete or invalid.",
      });
    }

    // Programmatic calculation & code checks
    const calcRes = runCalculationChecks(g.calculationChecks);
    for (const r of calcRes) {
      mathChecksTotal++;
      if (r.passed) mathChecksPassed++;
      else {
        issues.push({
          severity: "error",
          code: "MATH_CHECK_FAILED",
          articleSlug: g.slug,
          message: `Math check failed [${r.label}]: ${r.details}`,
        });
      }
    }
    const codeRes = runCodeChecks(g.codeChecks);
    for (const r of codeRes) {
      codeChecksTotal++;
      if (r.passed) codeChecksPassed++;
      else {
        issues.push({
          severity: "error",
          code: "CODE_CHECK_FAILED",
          articleSlug: g.slug,
          message: `Code check failed [${r.label}]: ${r.details}`,
        });
      }
    }
  }

  // Coverage calculations (STRICT: only dedicated tool guides count!)
  const uncoveredToolSlugs: string[] = [];
  const toolGuideMap: ToolGuideMapEntry[] = [];
  for (const t of activeTools) {
    const dedicated = dedicatedGuideByTool.get(t.slug);
    if (!dedicated) {
      uncoveredToolSlugs.push(t.slug);
      issues.push({
        severity: "error",
        code: "UNCOVERED_TOOL",
        toolSlug: t.slug,
        message: `Active tool "${t.slug}" (${t.name}) lacks a dedicated PUBLISHED tool guide.`,
      });
      continue;
    }
    const catGuide = categoryGuideBySlug.get(t.categorySlug) ?? null;
    const guidePath = getArticleUrlPath(dedicated.routePrefix, dedicated.slug);
    const catPath = catGuide ? getArticleUrlPath(catGuide.routePrefix, catGuide.slug) : null;
    toolGuideMap.push({
      toolSlug: t.slug,
      toolName: t.name,
      toolUrl: t.url,
      categorySlug: t.categorySlug,
      guideSlug: dedicated.slug,
      guidePath,
      guideUrl: `${BRAND.siteUrl}${guidePath}`,
      guideTitle: dedicated.title,
      categoryGuideSlug: catGuide?.slug ?? null,
      categoryGuidePath: catPath,
      categoryGuideTitle: catGuide?.title ?? null,
    });
  }

  const missingCategoryGuideSlugs: string[] = [];
  for (const cat of toolCategories) {
    if (!categoryGuideBySlug.has(cat.slug)) {
      missingCategoryGuideSlugs.push(cat.slug);
      issues.push({
        severity: "error",
        code: "MISSING_CATEGORY_GUIDE",
        message: `Tool category "${cat.slug}" (${cat.name}) lacks a PUBLISHED category knowledge guide.`,
      });
    }
  }

  const coveredToolsCount = activeTools.length - uncoveredToolSlugs.length;
  const coveragePercent =
    activeTools.length > 0 ? Math.round((coveredToolsCount / activeTools.length) * 10000) / 100 : 0;

  const errorCount = issues.filter((i) => i.severity === "error").length;
  const warningCount = issues.filter((i) => i.severity === "warning").length;

  return {
    totalActiveTools: activeTools.length,
    coveredToolsCount,
    uncoveredToolSlugs,
    coveragePercent,
    totalToolCategories: toolCategories.length,
    coveredCategoriesCount: toolCategories.length - missingCategoryGuideSlugs.length,
    missingCategoryGuideSlugs,
    totalGuides: guides.length,
    publishedGuides,
    draftGuides,
    dedicatedToolGuides,
    categoryGuides,
    supportingGuides,
    mathChecksPassed,
    mathChecksTotal,
    codeChecksPassed,
    codeChecksTotal,
    totalWordCount,
    issues,
    errorCount,
    warningCount,
    passed: errorCount === 0,
    toolGuideMap: toolGuideMap.sort((a, b) => a.toolSlug.localeCompare(b.toolSlug)),
  };
}
