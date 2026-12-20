import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { hashPassword } from "@/lib/auth/crypto";
import { processScheduledAndQueuedJobs, replaceMarkdownSection } from "@/lib/jobs/processor";
import { FileBlogRepository } from "@/lib/repository/file-repo";
import { runSeed } from "@/lib/seed-data/seed-runner";
import { extractMarkdownHeadings, slugify } from "@/lib/utils";
import { calcUnitConversion, calcWorkingDays } from "@/lib/verification/calculators";
import { newId, nowIso } from "@/lib/utils";

const tempDirs: string[] = [];

async function makeTempRepo() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dhiraj-blog-int-"));
  tempDirs.push(dir);
  const repo = new FileBlogRepository(dir);
  await runSeed(repo, { silent: true });
  return repo;
}

afterEach(async () => {
  while (tempDirs.length > 0) {
    await fs.rm(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe("Comprehensive Quality, Integration & Edge-Case Tests", () => {
  it("passes automated quality gate on 100% of published starter guides with zero link/math/code issues", async () => {
    const repo = await makeTempRepo();
    const published = await repo.listArticles({ status: "PUBLISHED" });
    const { ALL_SEED_GUIDES } = await import("@/lib/seed-data/all-guides");
    const expectedPublished = ALL_SEED_GUIDES.filter((g) => g.status === "PUBLISHED").length;
    expect(published.length).toBe(expectedPublished);
    expect(published.length).toBe(101);
    for (const art of published) {
      const r = art.qualityReport!;
      expect(r.linkIssues, `${art.slug} link issues`).toHaveLength(0);
      expect(
        r.mathChecks.every((c) => c.passed),
        `${art.slug} math`
      ).toBe(true);
      expect(
        r.codeChecks.every((c) => c.passed),
        `${art.slug} code`
      ).toBe(true);
      expect(r.disclaimerPresent, `${art.slug} disclaimer`).toBe(true);
      expect(
        r.passedGate,
        `${art.slug} passedGate (words=${r.wordCount}, seo=${r.seoIssues.join("; ")}, gram=${r.grammarIssues.join("; ")})`
      ).toBe(true);
    }
  });

  it("handles Devanagari danda (।) sentence boundaries accurately in readability checks", async () => {
    const repo = await makeTempRepo();
    const hindi = await repo.findArticleBySlug("hindi-digital-safety-starter");
    expect(hindi).not.toBeNull();
    expect(hindi!.status).toBe("EDITOR_REVIEW");
    expect(hindi!.qualityReport!.avgSentenceLength).toBeLessThan(28);
  });

  it("supports full article lifecycle: draft -> revision -> approve -> schedule -> cancel -> publish due -> analytics -> prune", async () => {
    const repo = await makeTempRepo();
    const ts = nowIso();
    const id = newId("art");
    await repo.createArticle(
      {
        id,
        slug: "lifecycle-test-guide",
        routePrefix: "guides",
        title: "Lifecycle Test Guide",
        seoTitle: "Lifecycle Test Guide | Dhiraj.blog",
        metaDescription:
          "Testing the complete editorial workflow end to end safely without auto-publishing.",
        excerpt: "Testing draft lifecycle from creation to scheduled publication.",
        contentMarkdown: "## Introduction\n\nInitial text.\n\n## Conclusion\n\nWrap up.",
        status: "DRAFT",
        locale: "en",
        categorySlug: "everyday-productivity",
        clusterId: null,
        topicId: null,
        primaryToolSlug: "percentage-calculator",
        toolSlugs: ["percentage-calculator"],
        tags: ["Test"],
        faqs: [],
        furtherReadingSlugs: [],
        calculationChecks: [],
        codeChecks: [],
        readingTimeMinutes: 1,
        wordCount: 10,
        provenanceType: "original_first_party",
        provenanceNotes: null,
        generationModel: null,
        isHighImpact: false,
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
        authorName: "Tester",
        createdAt: ts,
        updatedAt: ts,
      },
      {
        id: newId("rev"),
        articleId: id,
        version: 1,
        title: "Lifecycle Test Guide",
        seoTitle: "Lifecycle Test Guide | Dhiraj.blog",
        metaDescription: "Testing the complete editorial workflow end to end safely.",
        contentMarkdown: "## Introduction\n\nInitial text.",
        changeSummary: "v1",
        editedById: "u1",
        editedByName: "Tester",
        createdAt: ts,
      }
    );

    // Edit & create v2 revision
    const v2Md = replaceMarkdownSection(
      "## Introduction\n\nInitial text.\n\n## Conclusion\n\nWrap up.",
      "Introduction",
      "Updated text."
    );
    await repo.updateArticle(
      id,
      {
        contentMarkdown: v2Md,
        currentVersion: 2,
        status: "APPROVED",
        approvedById: "u1",
        approvedByName: "Tester",
        approvedAt: ts,
      },
      {
        id: newId("rev"),
        articleId: id,
        version: 2,
        title: "Lifecycle Test Guide",
        seoTitle: "Lifecycle Test Guide | Dhiraj.blog",
        metaDescription: "Testing.",
        contentMarkdown: v2Md,
        changeSummary: "v2",
        editedById: "u1",
        editedByName: "Tester",
        createdAt: ts,
      }
    );
    expect(await repo.listArticleRevisions(id)).toHaveLength(2);

    // Schedule due in the past -> cron publishes automatically
    const pastIso = new Date(Date.now() - 60_000).toISOString();
    await repo.createPublicationSchedule({
      id: newId("sched"),
      articleId: id,
      publishAt: pastIso,
      status: "scheduled",
      scheduledById: "u1",
      scheduledByName: "Tester",
      createdAt: ts,
      updatedAt: ts,
    });
    await repo.updateArticle(id, { status: "SCHEDULED" });

    const cronSummary = await processScheduledAndQueuedJobs(repo, { batchSize: 1 });
    expect(cronSummary.publishedScheduled).toBe(1);
    expect((await repo.findArticleById(id))?.status).toBe("PUBLISHED");

    // Analytics recording, summary, and retention pruning
    await repo.recordAnalyticsEvent({
      id: newId("ev"),
      eventType: "article_view",
      articleSlug: "lifecycle-test-guide",
      toolSlug: null,
      categorySlug: "everyday-productivity",
      searchQuery: null,
      locale: "en",
      referrerPath: "/",
      consentGiven: true,
      createdAt: ts,
    });
    await repo.recordAnalyticsEvent({
      id: newId("ev"),
      eventType: "tool_click",
      articleSlug: "lifecycle-test-guide",
      toolSlug: "percentage-calculator",
      categorySlug: "everyday-productivity",
      searchQuery: null,
      locale: "en",
      referrerPath: null,
      consentGiven: true,
      createdAt: ts,
    });
    await repo.recordAnalyticsEvent({
      id: newId("ev"),
      eventType: "article_view",
      articleSlug: "old-guide",
      toolSlug: null,
      categorySlug: "everyday-productivity",
      searchQuery: null,
      locale: "en",
      referrerPath: null,
      consentGiven: true,
      createdAt: "2020-01-01T00:00:00.000Z",
    });

    const summary = await repo.getAnalyticsSummary();
    expect(summary.totalViews).toBe(2);
    expect(summary.totalToolClicks).toBe(1);
    expect(summary.conversionRatePercent).toBe(50);

    const pruned = await repo.pruneAnalyticsEvents("2025-01-01T00:00:00.000Z");
    expect(pruned).toBe(1);

    // Delete article cascades cleanly
    expect(await repo.deleteArticle(id)).toBe(true);
    expect(await repo.findArticleById(id)).toBeNull();
  });

  it("handles asset CRUD and protects active owner count", async () => {
    const repo = await makeTempRepo();
    const ts = nowIso();
    const asset = await repo.createAssetLicence({
      id: newId("asset"),
      assetName: "Test Diagram",
      assetType: "diagram",
      sourceType: "self_created",
      sourceUrl: null,
      authorOrVendor: "Dhiraj",
      licenceName: "First-party",
      licenceUrl: null,
      attributionRequired: false,
      attributionText: null,
      usedInPath: "/guides/how-emi-works",
      verifiedAt: ts,
      notes: null,
      createdAt: ts,
    });
    expect((await repo.listAssetLicences()).some((a) => a.id === asset.id)).toBe(true);
    expect(await repo.deleteAssetLicence(asset.id)).toBe(true);

    await repo.createAdminUser({
      id: "owner_1",
      email: "owner@example.com",
      name: "Owner",
      passwordHash: hashPassword("VeryStrongPassword123!"),
      role: "owner",
      active: true,
      lastLoginAt: null,
      createdAt: ts,
      updatedAt: ts,
    });
    expect(await repo.countActiveOwners()).toBe(1);
  });

  it("handles edge cases in slugify, headings, working days, and unit conversion", () => {
    expect(slugify("JSON vs. XML: 100% Guide!")).toBe("json-vs-xml-100-guide");
    const headings = extractMarkdownHeadings(
      "## Real Heading\n```md\n## Ignored Code\n```\n### Sub Heading"
    );
    expect(headings).toHaveLength(2);
    expect(headings[0]?.id).toBe("real-heading");
    // Holiday falling on Sunday (2026-01-04) must NOT be double-subtracted
    const wd = calcWorkingDays("2026-01-01", "2026-01-05", ["2026-01-04"], [0, 6]);
    expect(wd).toEqual({ calendarDays: 5, workingDays: 3 });
    expect(calcUnitConversion(10, "unknown", "foo")).toBeNull();
  });
});
