import { z } from "zod";
import { BRAND, DEFAULT_CONTENT_CATEGORIES } from "@/lib/constants";
import { isSameOriginUrl } from "@/lib/security";
import type { BlogRepository } from "@/lib/repository/types";
import type { AiGenerationJobRecord, ArticleRecord, InternalLinkRecord } from "@/lib/types";
import {
  countWords,
  estimateReadingTimeMinutes,
  newId,
  nowIso,
  safeJsonParse,
  slugify,
} from "@/lib/utils";
import { generateWithGemini } from "@/lib/ai/gemini";
import { buildDraftGenerationPrompt, buildSectionRegenerationPrompt } from "@/lib/ai/prompts";
import { evaluateArticleQuality } from "@/lib/quality/checker";
import { syncDhirajAppCatalogue } from "@/lib/dhiraj-app/sync";
import { discoverTopicsFromTools } from "@/lib/intelligence/topics";

const generatedDraftSchema = z.object({
  title: z.string().min(8).max(220),
  seoTitle: z.string().min(8).max(180),
  metaDescription: z.string().min(50).max(260),
  excerpt: z.string().min(20).max(400),
  contentMarkdown: z.string().min(300),
  faqs: z.array(z.object({ question: z.string().min(5), answer: z.string().min(10) })).default([]),
  tags: z.array(z.string()).default([]),
});

const regeneratedSectionSchema = z.object({
  sectionHeading: z.string().min(1),
  sectionMarkdown: z.string().min(20),
});

export function extractInternalLinksFromArticle(article: ArticleRecord): InternalLinkRecord[] {
  const links: InternalLinkRecord[] = [];
  const re = /\[([^\]]+)\]\(([^)\s]+)\)/g;
  const ts = nowIso();
  const seen = new Set<string>();
  let m: RegExpExecArray | null;
  while ((m = re.exec(article.contentMarkdown)) !== null) {
    const anchor = m[1]!.trim().slice(0, 190);
    const url = m[2]!.trim();
    const key = `${url}::${anchor}`;
    if (seen.has(key)) continue;
    seen.add(key);

    let targetType: InternalLinkRecord["targetType"] = "external";
    if (
      (isSameOriginUrl(url, BRAND.appUrl) || isSameOriginUrl(url, "https://dhiraj.app")) &&
      new URL(url).pathname.startsWith("/tools/")
    ) {
      targetType = "tool";
    } else if (url.startsWith("/categories/")) {
      targetType = "category";
    } else if (
      (url.startsWith("/") && !url.startsWith("//")) ||
      isSameOriginUrl(url, BRAND.siteUrl)
    ) {
      targetType = "article";
    }

    links.push({
      id: newId("link"),
      sourceArticleId: article.id,
      targetType,
      targetUrl: url.slice(0, 490),
      anchorText: anchor || url,
      status: "unchecked",
      lastCheckedAt: null,
      httpStatus: null,
      notes: null,
      createdAt: ts,
    });
  }
  return links;
}

export function replaceMarkdownSection(
  markdown: string,
  sectionHeading: string,
  newBody: string
): string {
  const escaped = sectionHeading.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(##\\s+${escaped}\\s*\\r?\\n)([\\s\\S]*?)(?=\\r?\\n##\\s+|$)`, "i");
  if (!re.test(markdown)) {
    return `${markdown.trim()}\n\n## ${sectionHeading}\n\n${newBody.trim()}\n`;
  }
  return markdown.replace(re, `$1\n${newBody.trim()}\n`);
}

function stripJsonCodeFence(raw: string): string {
  return raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export interface CronRunSummary {
  workerId: string;
  claimedJobs: number;
  completedJobs: number;
  failedJobs: number;
  pausedJobs: number;
  publishedScheduled: number;
  prunedAnalytics: number;
  details: string[];
}

export async function processScheduledAndQueuedJobs(
  repo: BlogRepository,
  options?: { batchSize?: number; fetchImpl?: typeof fetch; workerId?: string }
): Promise<CronRunSummary> {
  const batchSize = Math.min(Math.max(1, options?.batchSize ?? 3), 10);
  const workerId = options?.workerId || `cron_${newId().slice(0, 8)}`;
  const now = nowIso();
  const lockUntil = new Date(Date.now() + 5 * 60 * 1000).toISOString();

  const summary: CronRunSummary = {
    workerId,
    claimedJobs: 0,
    completedJobs: 0,
    failedJobs: 0,
    pausedJobs: 0,
    publishedScheduled: 0,
    prunedAnalytics: 0,
    details: [],
  };

  // 1. Publish due scheduled articles (only APPROVED -> SCHEDULED articles ever get scheduled)
  const scheduled = await repo.listPublicationSchedules("scheduled");
  for (const sched of scheduled) {
    if (sched.publishAt <= now) {
      const article = await repo.findArticleById(sched.articleId);
      if (article && article.status === "SCHEDULED") {
        await repo.updateArticle(article.id, {
          status: "PUBLISHED",
          publishedAt: now,
          updatedAt: now,
        });
        await repo.updatePublicationSchedule(sched.id, { status: "published", updatedAt: now });
        await repo.addContentUpdateHistory({
          id: newId("hist"),
          articleId: article.id,
          action: "scheduled_publish",
          summary: `Published automatically per approved schedule (${sched.publishAt}).`,
          actorId: sched.scheduledById,
          actorName: sched.scheduledByName,
          createdAt: now,
        });
        summary.publishedScheduled++;
        summary.details.push(`Published scheduled article: ${article.slug}`);
      }
    }
  }

  // 2. Claim finite batch of queued jobs with lock
  const jobs = await repo.claimNextPendingJobs(workerId, batchSize, now, lockUntil);
  summary.claimedJobs = jobs.length;

  const minOriginality = Number((await repo.getSystemSetting("min_originality_score")) || "75");
  const minWords = Number((await repo.getSystemSetting("min_word_count")) || "650");

  for (const job of jobs) {
    try {
      await executeJob(repo, job, {
        fetchImpl: options?.fetchImpl,
        minOriginality,
        minWords,
        summary,
      });
    } catch (err) {
      const message = (err as Error).message;
      const shouldRetry = job.attempts < job.maxAttempts;
      const retryAt = new Date(Date.now() + Math.pow(2, job.attempts) * 60_000).toISOString();
      await repo.updateAiJob(job.id, {
        status: shouldRetry ? "pending" : "failed",
        lastError: message.slice(0, 500),
        lockedBy: null,
        lockedUntil: null,
        scheduledFor: shouldRetry ? retryAt : job.scheduledFor,
        updatedAt: nowIso(),
      });
      summary.failedJobs++;
      summary.details.push(`Job ${job.id} (${job.jobType}) failed: ${message}`);
    }
  }

  // 3. Enforce analytics retention policy
  const retentionDays = Number((await repo.getSystemSetting("analytics_retention_days")) || "180");
  if (Number.isFinite(retentionDays) && retentionDays >= 30) {
    const cutoff = new Date(Date.now() - retentionDays * 86_400_000).toISOString();
    summary.prunedAnalytics = await repo.pruneAnalyticsEvents(cutoff);
  }

  return summary;
}

async function executeJob(
  repo: BlogRepository,
  job: AiGenerationJobRecord,
  ctx: {
    fetchImpl?: typeof fetch;
    minOriginality: number;
    minWords: number;
    summary: CronRunSummary;
  }
) {
  const ts = nowIso();

  if (job.jobType === "sync_tools") {
    const diff = await syncDhirajAppCatalogue(repo, { mode: "remote" });
    await repo.updateAiJob(job.id, {
      status: "completed",
      lockedBy: null,
      lockedUntil: null,
      resultSummary: `Synced ${diff.totalFetched} tools (+${diff.addedSlugs.length}, ~${diff.updatedSlugs.length}, -${diff.unavailableSlugs.length}).`,
      updatedAt: ts,
    });
    ctx.summary.completedJobs++;
    ctx.summary.details.push(`Synced Dhiraj.app tools (${diff.totalFetched}).`);
    return;
  }

  if (job.jobType === "discover_topics") {
    const limit = Number(job.payload.limit ?? 15);
    const res = await discoverTopicsFromTools(repo, { limit });
    await repo.updateAiJob(job.id, {
      status: "completed",
      lockedBy: null,
      lockedUntil: null,
      resultSummary: `Created ${res.topicsCreated} topics and ${res.clustersCreated} clusters (${res.duplicatesSkipped} duplicates skipped).`,
      updatedAt: ts,
    });
    ctx.summary.completedJobs++;
    ctx.summary.details.push(`Discovered ${res.topicsCreated} topics.`);
    return;
  }

  if (job.jobType === "quality_check" && job.articleId) {
    const article = await repo.findArticleById(job.articleId);
    if (!article) throw new Error("Article not found for quality check.");
    const [others, tools] = await Promise.all([repo.listArticles(), repo.listTools()]);
    const report = evaluateArticleQuality({
      article,
      otherArticles: others,
      tools,
      minOriginalityScore: ctx.minOriginality,
      minWordCount: ctx.minWords,
    });
    await repo.updateArticle(article.id, {
      qualityScore: report.overallScore,
      originalityScore: report.originalityScore,
      qualityReport: report,
      wordCount: report.wordCount,
      readingTimeMinutes: report.readingTimeMinutes,
      updatedAt: ts,
    });
    await repo.updateAiJob(job.id, {
      status: "completed",
      lockedBy: null,
      lockedUntil: null,
      resultSummary: `Quality score ${report.overallScore}/100, originality ${report.originalityScore}%, gate=${report.passedGate ? "PASS" : "REVIEW"}.`,
      updatedAt: ts,
    });
    ctx.summary.completedJobs++;
    return;
  }

  if (job.jobType === "generate_draft" && job.topicId) {
    const topic = await repo.findTopicById(job.topicId);
    if (!topic) throw new Error("Topic not found for draft generation.");

    const [allTools, allArticles] = await Promise.all([repo.listTools(), repo.listArticles()]);
    const verifiedTools = allTools.filter(
      (t) => topic.toolSlugs.includes(t.slug) && t.availabilityStatus === "active"
    );

    const prompt = buildDraftGenerationPrompt({
      topic,
      verifiedTools,
      adminNotes: typeof job.payload.adminNotes === "string" ? job.payload.adminNotes : null,
      relatedArticleTitles: allArticles.map((a) => a.title),
    });

    const aiRes = await generateWithGemini(repo, {
      prompt,
      purpose: "draft_generation",
      jobId: job.id,
      responseJson: true,
      fetchImpl: ctx.fetchImpl,
    });

    if (!aiRes.ok) {
      if (
        aiRes.status === "paused" ||
        aiRes.status === "budget_blocked" ||
        aiRes.status === "dry_run"
      ) {
        await repo.updateAiJob(job.id, {
          status: "paused",
          lockedBy: null,
          lockedUntil: null,
          lastError: aiRes.errorMessage ?? aiRes.status,
          updatedAt: ts,
        });
        ctx.summary.pausedJobs++;
        ctx.summary.details.push(`Job ${job.id} paused: ${aiRes.errorMessage}`);
        return;
      }
      throw new Error(aiRes.errorMessage || "Gemini draft generation failed.");
    }

    const parsedJson = safeJsonParse<unknown>(stripJsonCodeFence(aiRes.text), null);
    const parsed = generatedDraftSchema.safeParse(parsedJson);
    if (!parsed.success) {
      throw new Error(
        `Invalid draft JSON from AI: ${parsed.error.issues[0]?.message ?? "schema error"}`
      );
    }

    const draft = parsed.data;
    const baseSlug = slugify(draft.title) || topic.slug;
    const existingSlug = await repo.findArticleBySlug(baseSlug);
    const finalSlug = existingSlug ? `${baseSlug}-${newId().slice(0, 5)}` : baseSlug;
    const catMeta = DEFAULT_CONTENT_CATEGORIES.find((c) => c.slug === topic.categorySlug);
    const routePrefix =
      topic.locale === "mr"
        ? "marathi"
        : topic.locale === "hi"
          ? "hindi"
          : (catMeta?.routePrefix ?? "guides");
    const wc = countWords(draft.contentMarkdown);

    // STRICT DEFAULT RULE: AI-generated drafts ALWAYS require human approval; never auto-publish.
    const article: ArticleRecord = {
      id: newId("art"),
      slug: finalSlug,
      routePrefix,
      title: draft.title,
      seoTitle: draft.seoTitle.slice(0, 120),
      metaDescription: draft.metaDescription.slice(0, 260),
      excerpt: draft.excerpt,
      contentMarkdown: draft.contentMarkdown,
      status: "AI_REVIEW",
      locale: topic.locale,
      categorySlug: topic.categorySlug,
      clusterId: topic.clusterId,
      topicId: topic.id,
      primaryToolSlug: verifiedTools[0]?.slug ?? null,
      toolSlugs: verifiedTools.map((t) => t.slug),
      tags: draft.tags,
      faqs: draft.faqs,
      furtherReadingSlugs: [],
      calculationChecks: [],
      codeChecks: [],
      readingTimeMinutes: estimateReadingTimeMinutes(wc),
      wordCount: wc,
      provenanceType: "ai_draft",
      provenanceNotes: `Generated via ${aiRes.model} using verified first-party Dhiraj.app tool data (${verifiedTools.map((t) => t.slug).join(", ") || "none"}). Mandatory human editorial review required before publication.`,
      generationModel: aiRes.model,
      isHighImpact: topic.isHighImpact,
      qualityScore: null,
      qualityReport: null,
      originalityScore: null,
      requiresHumanReview: true,
      approvedById: null,
      approvedByName: null,
      approvedAt: null,
      publishedAt: null,
      lastVerifiedAt: null,
      currentVersion: 1,
      authorName: BRAND.authorName,
      createdAt: ts,
      updatedAt: ts,
    };

    const report = evaluateArticleQuality({
      article,
      otherArticles: allArticles,
      tools: allTools,
      minOriginalityScore: ctx.minOriginality,
      minWordCount: ctx.minWords,
    });
    article.qualityScore = report.overallScore;
    article.originalityScore = report.originalityScore;
    article.qualityReport = report;
    article.status = report.passedGate ? "EDITOR_REVIEW" : "AI_REVIEW";

    await repo.createArticle(article, {
      id: newId("rev"),
      articleId: article.id,
      version: 1,
      title: article.title,
      seoTitle: article.seoTitle,
      metaDescription: article.metaDescription,
      contentMarkdown: article.contentMarkdown,
      changeSummary: `Initial AI draft generated with ${aiRes.model}.`,
      editedById: null,
      editedByName: `AI Draft (${aiRes.model})`,
      createdAt: ts,
    });

    await repo.replaceArticleInternalLinks(article.id, extractInternalLinksFromArticle(article));
    await repo.updateTopic(topic.id, { status: "drafted", updatedAt: ts });
    await repo.createEditorialReview({
      id: newId("erev"),
      articleId: article.id,
      reviewerId: null,
      reviewerName: "Automated Quality Engine",
      decision: report.passedGate ? "ai_passed" : "ai_flagged",
      notes: report.passedGate
        ? "Passed automated screening gate. Routed to human editorial review (never auto-published)."
        : `Flagged for revision before human approval. Issues: ${[...report.seoIssues, ...report.linkIssues, ...report.grammarIssues, ...report.duplicateTopicWarnings].join(" | ") || "See full report."}`,
      originalityScore: report.originalityScore,
      qualityScore: report.overallScore,
      checksSnapshot: { passedGate: report.passedGate, wordCount: report.wordCount },
      createdAt: ts,
    });

    await repo.updateAiJob(job.id, {
      status: "completed",
      articleId: article.id,
      lockedBy: null,
      lockedUntil: null,
      resultSummary: `Draft "${article.title}" created in ${article.status} (${report.overallScore}/100).`,
      updatedAt: ts,
    });
    ctx.summary.completedJobs++;
    ctx.summary.details.push(`Generated draft ${article.slug} -> ${article.status}`);
    return;
  }

  if (job.jobType === "regenerate_section" && job.articleId && job.sectionHeading) {
    const article = await repo.findArticleById(job.articleId);
    if (!article) throw new Error("Article not found for section regeneration.");
    const prompt = buildSectionRegenerationPrompt({
      articleTitle: article.title,
      sectionHeading: job.sectionHeading,
      currentMarkdown: article.contentMarkdown,
      instructions:
        typeof job.payload.instructions === "string" ? job.payload.instructions : undefined,
    });
    const aiRes = await generateWithGemini(repo, {
      prompt,
      purpose: "section_regeneration",
      jobId: job.id,
      articleId: article.id,
      responseJson: true,
      fetchImpl: ctx.fetchImpl,
    });
    if (!aiRes.ok) {
      if (
        aiRes.status === "paused" ||
        aiRes.status === "budget_blocked" ||
        aiRes.status === "dry_run"
      ) {
        await repo.updateAiJob(job.id, {
          status: "paused",
          lockedBy: null,
          lockedUntil: null,
          lastError: aiRes.errorMessage ?? aiRes.status,
          updatedAt: ts,
        });
        ctx.summary.pausedJobs++;
        return;
      }
      throw new Error(aiRes.errorMessage || "Section regeneration failed.");
    }
    const parsedJson = safeJsonParse<unknown>(stripJsonCodeFence(aiRes.text), null);
    const parsed = regeneratedSectionSchema.safeParse(parsedJson);
    if (!parsed.success) throw new Error("Invalid section regeneration JSON from AI.");

    const updatedMd = replaceMarkdownSection(
      article.contentMarkdown,
      job.sectionHeading,
      parsed.data.sectionMarkdown
    );
    const nextVersion = article.currentVersion + 1;
    await repo.updateArticle(
      article.id,
      {
        contentMarkdown: updatedMd,
        wordCount: countWords(updatedMd),
        readingTimeMinutes: estimateReadingTimeMinutes(countWords(updatedMd)),
        currentVersion: nextVersion,
        status: "EDITOR_REVIEW",
        updatedAt: ts,
      },
      {
        id: newId("rev"),
        articleId: article.id,
        version: nextVersion,
        title: article.title,
        seoTitle: article.seoTitle,
        metaDescription: article.metaDescription,
        contentMarkdown: updatedMd,
        changeSummary: `Regenerated section "## ${job.sectionHeading}" via ${aiRes.model}.`,
        editedById: null,
        editedByName: `AI Assist (${aiRes.model})`,
        createdAt: ts,
      }
    );
    await repo.updateAiJob(job.id, {
      status: "completed",
      lockedBy: null,
      lockedUntil: null,
      resultSummary: `Regenerated section "${job.sectionHeading}" (v${nextVersion}).`,
      updatedAt: ts,
    });
    ctx.summary.completedJobs++;
    return;
  }

  throw new Error(`Unsupported job configuration: ${job.jobType}`);
}
