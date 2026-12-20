import type { ArticleRecord, QualityReport, ToolRecord } from "@/lib/types";
import {
  countWords,
  estimateReadingTimeMinutes,
  nowIso,
  roundTo,
  stripMarkdown,
} from "@/lib/utils";
import { runCalculationChecks } from "@/lib/verification/calculators";
import { runCodeChecks } from "@/lib/verification/code-validator";
import { titleTokenJaccard } from "@/lib/intelligence/topics";

export function buildShingles(text: string, n = 5): Set<string> {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const shingles = new Set<string>();
  if (words.length < n) {
    if (words.length > 0) shingles.add(words.join(" "));
    return shingles;
  }
  for (let i = 0; i <= words.length - n; i++) {
    shingles.add(words.slice(i, i + n).join(" "));
  }
  return shingles;
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (a.size === 0 || b.size === 0) return 0;
  let inter = 0;
  for (const item of a) {
    if (b.has(item)) inter++;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

function countSyllables(word: string): number {
  const clean = word.toLowerCase().replace(/[^a-z]/g, "");
  if (clean.length <= 3) return 1;
  const trimmed = clean.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const matches = trimmed.match(/[aeiouy]{1,2}/g);
  return matches ? Math.max(1, matches.length) : 1;
}

function extractMarkdownLinks(md: string): string[] {
  const links: string[] = [];
  const re = /\[[^\]]+\]\(([^)\s]+)\)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(md)) !== null) {
    links.push(m[1]!);
  }
  return links;
}

export function evaluateArticleQuality(input: {
  article: ArticleRecord;
  otherArticles: ArticleRecord[];
  tools: ToolRecord[];
  minOriginalityScore?: number;
  minWordCount?: number;
  shingleCache?: Map<string, Set<string>>;
}): QualityReport {
  const { article, otherArticles, tools, shingleCache } = input;
  const minOriginality = input.minOriginalityScore ?? 75;
  const minWords = input.minWordCount ?? 650;

  const getShingles = (a: ArticleRecord): Set<string> => {
    const cached = shingleCache?.get(a.slug);
    if (cached) return cached;
    const computed = buildShingles(stripMarkdown(a.contentMarkdown), 5);
    shingleCache?.set(a.slug, computed);
    return computed;
  };

  const plain = stripMarkdown(article.contentMarkdown);
  const wordCount = countWords(article.contentMarkdown);
  const readingTimeMinutes = estimateReadingTimeMinutes(wordCount);

  // Originality screening against first-party articles (5-word shingle Jaccard)
  const myShingles = getShingles(article);
  let maxSimilarity = 0;
  let mostSimilarSlug: string | null = null;
  const duplicateTopicWarnings: string[] = [];

  for (const other of otherArticles) {
    if (other.id === article.id || other.slug === article.slug) continue;
    const otherShingles = getShingles(other);
    const sim = jaccardSimilarity(myShingles, otherShingles);
    if (sim > maxSimilarity) {
      maxSimilarity = sim;
      mostSimilarSlug = other.slug;
    }
    const titleSim = titleTokenJaccard(article.title, other.title);
    if (titleSim >= 0.72) {
      duplicateTopicWarnings.push(
        `Title closely overlaps existing article "${other.title}" (${Math.round(titleSim * 100)}%).`
      );
    }
  }
  const originalityScore = roundTo(Math.max(0, (1 - maxSimilarity) * 100), 1);

  // Readability (handles English ., !, ? plus Devanagari danda । and structured line breaks in tables/lists)
  const structuredText = article.contentMarkdown
    .replace(/```[\s\S]*?```/g, "\n")
    .replace(/^#{1,6}\s+/gm, "\n")
    .replace(/^\s*[-*]\s+/gm, "\n")
    .replace(/\|/g, "\n");
  const sentences = structuredText
    .split(/[.!?।\n]+/)
    .map((s) => s.replace(/[`*_]/g, "").trim())
    .filter((s) => s.split(/\s+/).length >= 3);
  const sentenceCount = Math.max(1, sentences.length);
  const wordsArr = plain.split(/\s+/).filter(Boolean);
  const avgSentenceLength = roundTo(wordsArr.length / sentenceCount, 1);
  const syllables = wordsArr.reduce((acc, w) => acc + countSyllables(w), 0);
  const readabilityGrade = roundTo(
    Math.max(
      1,
      Math.min(
        18,
        0.39 * (wordsArr.length / sentenceCount) +
          11.8 * (syllables / Math.max(1, wordsArr.length)) -
          15.59
      )
    ),
    1
  );

  // SEO metadata & structure checks
  const seoIssues: string[] = [];
  if (!article.seoTitle.trim()) seoIssues.push("Missing SEO title.");
  else if (article.seoTitle.length > 68)
    seoIssues.push(`SEO title is long (${article.seoTitle.length} chars; aim <= 65).`);
  if (!article.metaDescription.trim()) seoIssues.push("Missing meta description.");
  else if (article.metaDescription.length < 100 || article.metaDescription.length > 170) {
    seoIssues.push(
      `Meta description length is ${article.metaDescription.length} chars (aim 110–160).`
    );
  }
  if (wordCount < minWords) {
    seoIssues.push(`Word count (${wordCount}) is below thin-content guardrail (${minWords}).`);
  }
  if (!/^##\s+/m.test(article.contentMarkdown)) {
    seoIssues.push("Article lacks ## section headings.");
  }
  if (article.faqs.length === 0) {
    seoIssues.push("No FAQ items configured.");
  }

  // Link verification against verified Dhiraj.app tools & existing Dhiraj.blog articles
  const linkIssues: string[] = [];
  const toolBySlug = new Map(tools.map((t) => [t.slug, t]));
  const articleSlugs = new Set([article.slug, ...otherArticles.map((o) => o.slug)]);
  const foundLinks = extractMarkdownLinks(article.contentMarkdown);

  if (article.primaryToolSlug) {
    const pt = toolBySlug.get(article.primaryToolSlug);
    if (!pt) {
      linkIssues.push(
        `Primary tool "${article.primaryToolSlug}" is not in the verified Dhiraj.app catalogue.`
      );
    } else if (pt.availabilityStatus !== "active") {
      linkIssues.push(`Primary tool "${pt.slug}" is marked ${pt.availabilityStatus}.`);
    }
  }

  for (const ts of article.toolSlugs) {
    const t = toolBySlug.get(ts);
    if (!t) {
      linkIssues.push(`Linked tool "${ts}" does not exist in the verified Dhiraj.app catalogue.`);
    } else if (t.availabilityStatus !== "active") {
      linkIssues.push(`Linked tool "${ts}" is marked ${t.availabilityStatus}.`);
    }
  }

  for (const href of foundLinks) {
    if (
      href.startsWith("https://dhiraj.app/tools/") ||
      href.startsWith("http://dhiraj.app/tools/")
    ) {
      const slug = href.split("/tools/")[1]?.split(/[?#]/)[0];
      const tool = slug ? toolBySlug.get(slug) : undefined;
      if (!tool || tool.availabilityStatus !== "active") {
        linkIssues.push(`Unverified or unavailable Dhiraj.app tool link in content: ${href}`);
      }
    } else if (href.startsWith("/") && !href.startsWith("//")) {
      const parts = href.split(/[?#]/)[0]!.split("/").filter(Boolean);
      if (parts.length === 2 && !["tools", "categories"].includes(parts[0]!)) {
        if (!articleSlugs.has(parts[1]!)) {
          linkIssues.push(`Internal guide link may be broken: ${href}`);
        }
      }
    }
  }

  // Grammar / editorial hygiene checks
  const grammarIssues: string[] = [];
  if (/\b(\w+)\s+\1\b/i.test(plain.replace(/\b(that|had)\s+\1\b/gi, ""))) {
    grammarIssues.push("Possible repeated adjacent word detected.");
  }
  if (/\b(TODO|TBD|FIXME|\[insert|\[placeholder)/i.test(article.contentMarkdown)) {
    grammarIssues.push("Draft contains placeholder text (TODO/TBD/[insert]).");
  }
  if (avgSentenceLength > 28) {
    grammarIssues.push(
      `Long average sentence length (${avgSentenceLength} words). Aim for <= 24 for clarity.`
    );
  }
  if (/guarantee(s|d)?\s+(#1|first\s+page|rankings|returns|profit)/i.test(plain)) {
    grammarIssues.push("Contains prohibited guarantee wording (rankings/financial returns).");
  }

  // Programmatic math & code checks
  const mathChecks = runCalculationChecks(article.calculationChecks);
  const codeChecks = runCodeChecks(article.codeChecks);
  const failedVerifications = [
    ...mathChecks.filter((m) => !m.passed),
    ...codeChecks.filter((c) => !c.passed),
  ];

  // Disclaimer requirement for high-impact / money-mathematics content
  const disclaimerRequired = article.isHighImpact || article.categorySlug === "money-mathematics";
  const disclaimerPresent =
    !disclaimerRequired ||
    /not\s+(constitute\s+)?(financial|investment|tax|legal)\s+advice|educational\s+(purpose|note)/i.test(
      plain
    );

  // Score calculation (0–100)
  let score = 100;
  score -= seoIssues.length * 6;
  score -= linkIssues.length * 14;
  score -= grammarIssues.length * 5;
  score -= duplicateTopicWarnings.length * 15;
  score -= failedVerifications.length * 20;
  if (!disclaimerPresent) score -= 15;
  if (originalityScore < minOriginality)
    score -= Math.round((minOriginality - originalityScore) * 0.8);
  const overallScore = Math.max(0, Math.min(100, Math.round(score)));

  const passedGate =
    originalityScore >= minOriginality &&
    linkIssues.length === 0 &&
    failedVerifications.length === 0 &&
    disclaimerPresent &&
    wordCount >= minWords &&
    duplicateTopicWarnings.length === 0;

  return {
    overallScore,
    originalityScore,
    maxSimilarity: roundTo(maxSimilarity, 4),
    mostSimilarSlug,
    readabilityGrade,
    avgSentenceLength,
    wordCount,
    readingTimeMinutes,
    seoIssues,
    linkIssues,
    grammarIssues,
    duplicateTopicWarnings,
    mathChecks,
    codeChecks,
    disclaimerRequired,
    disclaimerPresent,
    passedGate,
    checkedAt: nowIso(),
    notice:
      "Automated originality screening measures similarity only against existing first-party Dhiraj.blog articles. It is NOT proof of legal copyright compliance.",
  };
}
