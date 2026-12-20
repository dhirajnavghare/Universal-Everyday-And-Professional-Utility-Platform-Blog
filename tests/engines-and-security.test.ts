import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "@/lib/auth/crypto";
import { hasPermission } from "@/lib/auth/rbac";
import { checkRateLimit, clearRateLimitsForTests } from "@/lib/auth/rate-limit";
import { FileBlogRepository } from "@/lib/repository/file-repo";
import { runSeed } from "@/lib/seed-data/seed-runner";
import { discoverTopicsFromTools } from "@/lib/intelligence/topics";
import { generateWithGemini } from "@/lib/ai/gemini";
import { evaluateArticleQuality } from "@/lib/quality/checker";
import { processScheduledAndQueuedJobs } from "@/lib/jobs/processor";
import { newId, nowIso } from "@/lib/utils";

const tempDirs: string[] = [];

async function makeTempRepo() {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dhiraj-blog-test-"));
  tempDirs.push(dir);
  const repo = new FileBlogRepository(dir);
  await runSeed(repo, { silent: true });
  return repo;
}

afterEach(async () => {
  clearRateLimitsForTests();
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()!;
    await fs.rm(dir, { recursive: true, force: true });
  }
});

describe("Security, AI Cost Guardrails, Quality & Workflow Engines", () => {
  it("hashes passwords securely with scrypt and timing-safe verification", () => {
    const hash = hashPassword("SuperSecret!2026");
    expect(hash.startsWith("scrypt$")).toBe(true);
    expect(verifyPassword("SuperSecret!2026", hash)).toBe(true);
    expect(verifyPassword("WrongPassword", hash)).toBe(false);
  });

  it("enforces RBAC permissions strictly across owner/editor/reviewer roles", () => {
    expect(hasPermission("owner", "manage_settings")).toBe(true);
    expect(hasPermission("editor", "manage_settings")).toBe(false);
    expect(hasPermission("editor", "approve_publish")).toBe(true);
    expect(hasPermission("reviewer", "review_articles")).toBe(true);
    expect(hasPermission("reviewer", "approve_publish")).toBe(false);
  });

  it("applies sliding-window rate limits cleanly", () => {
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit("login:test", 2, 60_000).allowed).toBe(false);
  });

  it("deduplicates discovered topics and rejects repeat discovery bursts", async () => {
    const repo = await makeTempRepo();
    const firstCount = (await repo.listTopics()).length;
    expect(firstCount).toBeGreaterThan(0);

    const run2 = await discoverTopicsFromTools(repo, { limit: 10 });
    expect(run2.duplicatesSkipped).toBeGreaterThan(0);
  });

  it("enforces Gemini pause kill-switch and daily token budget without calling network", async () => {
    const repo = await makeTempRepo();
    const origKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "test-secret-key-value";
    try {
      await repo.upsertSystemSetting({
        key: "ai_paused",
        value: "true",
        description: "",
        updatedBy: "test",
        updatedAt: nowIso(),
      });
      let called = false;
      const pausedRes = await generateWithGemini(repo, {
        prompt: "hi",
        purpose: "test",
        fetchImpl: (async () => {
          called = true;
          throw new Error("should not call fetch");
        }) as unknown as typeof fetch,
      });
      expect(pausedRes.status).toBe("paused");
      expect(called).toBe(false);

      await repo.upsertSystemSetting({
        key: "ai_paused",
        value: "false",
        description: "",
        updatedBy: "test",
        updatedAt: nowIso(),
      });
      await repo.upsertSystemSetting({
        key: "daily_token_budget",
        value: "100",
        description: "",
        updatedBy: "test",
        updatedAt: nowIso(),
      });
      await repo.createAiLog({
        id: newId("log"),
        jobId: null,
        articleId: null,
        provider: "gemini",
        model: "gemini-3.5-flash-lite",
        purpose: "test",
        promptTokens: 60,
        completionTokens: 60,
        totalTokens: 120,
        estimatedCostUsd: 0.001,
        status: "success",
        errorMessage: null,
        durationMs: 100,
        createdAt: nowIso(),
      });
      const budgetRes = await generateWithGemini(repo, { prompt: "hi", purpose: "test" });
      expect(budgetRes.status).toBe("budget_blocked");
    } finally {
      process.env.GEMINI_API_KEY = origKey;
    }
  });

  it("processes queued AI draft jobs via mock Gemini and routes to review (NEVER auto-publishes)", async () => {
    const repo = await makeTempRepo();
    const origKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "mock-key-abc";
    try {
      const topic = (await repo.listTopics())[0]!;
      const ts = nowIso();
      await repo.createAiJob({
        id: newId("job"),
        jobType: "generate_draft",
        status: "pending",
        topicId: topic.id,
        articleId: null,
        sectionHeading: null,
        payload: {},
        dedupeKey: "unique-job-test-1",
        attempts: 0,
        maxAttempts: 2,
        priority: 80,
        scheduledFor: ts,
        lockedBy: null,
        lockedUntil: null,
        lastError: null,
        resultSummary: null,
        createdAt: ts,
        updatedAt: ts,
      });

      const fakeArticleJson = JSON.stringify({
        title: "Original Practical Walkthrough for Verification",
        seoTitle: "Original Practical Walkthrough | Dhiraj.blog",
        metaDescription:
          "An original, human-reviewed walkthrough demonstrating safe draft generation routed to editorial review instead of auto-publishing.",
        excerpt:
          "An original educational guide queued through the Gemini provider and routed for human review.",
        contentMarkdown:
          "## Introduction\n\n" +
          Array.from(
            { length: 100 },
            (_, i) => `Unique educational sentence number ${i} explaining clear steps cleanly.`
          ).join(" ") +
          "\n\n## Common Mistakes\n\nAlways verify inputs carefully. Educational note: This is not financial, investment, tax, or legal advice.",
        faqs: [
          { question: "Does this auto-publish?", answer: "No, never without human approval." },
        ],
        tags: ["Test"],
      });

      const summary = await processScheduledAndQueuedJobs(repo, {
        batchSize: 2,
        fetchImpl: (async () =>
          new Response(
            JSON.stringify({
              candidates: [{ content: { parts: [{ text: fakeArticleJson }] } }],
              usageMetadata: {
                promptTokenCount: 150,
                candidatesTokenCount: 300,
                totalTokenCount: 450,
              },
            }),
            { status: 200, headers: { "Content-Type": "application/json" } }
          )) as unknown as typeof fetch,
      });

      expect(summary.completedJobs).toBe(1);
      const created = await repo.findArticleBySlug(
        "original-practical-walkthrough-for-verification"
      );
      expect(created).not.toBeNull();
      expect(["AI_REVIEW", "EDITOR_REVIEW"]).toContain(created!.status);
      expect(created!.status).not.toBe("PUBLISHED");
      expect(created!.requiresHumanReview).toBe(true);
    } finally {
      process.env.GEMINI_API_KEY = origKey;
    }
  });

  it("flags unverified tool links and missing financial disclaimers during quality check", async () => {
    const repo = await makeTempRepo();
    const tools = await repo.listTools();
    const others = await repo.listArticles();
    const bad = {
      ...others[0]!,
      id: "art_bad",
      slug: "bad-finance-guide",
      categorySlug: "money-mathematics",
      isHighImpact: true,
      primaryToolSlug: "nonexistent-emi-tool",
      toolSlugs: ["nonexistent-emi-tool"],
      contentMarkdown:
        "## Intro\n\nCheck [Fake Tool](https://dhiraj.app/tools/nonexistent-emi-tool).",
    };
    const report = evaluateArticleQuality({ article: bad, otherArticles: others, tools });
    expect(report.passedGate).toBe(false);
    expect(report.linkIssues.length).toBeGreaterThan(0);
    expect(report.disclaimerPresent).toBe(false);
  });
});
