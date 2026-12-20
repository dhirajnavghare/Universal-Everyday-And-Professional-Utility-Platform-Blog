import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { evaluateArticleQuality } from "@/lib/quality/checker";
import { getReadyRepository } from "@/lib/repository";
import { newId, nowIso } from "@/lib/utils";

const reviewSchema = z.object({
  decision: z.enum(["approved", "rejected", "changes_requested"]),
  notes: z.string().min(5, "Include concise review notes.").max(1500),
  publishNow: z.boolean().optional().default(false),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("review_articles");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = reviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid review." },
      { status: 400 }
    );
  }

  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  if (parsed.data.publishNow && auth.session.user.role === "reviewer") {
    return NextResponse.json(
      { error: "Reviewers may approve drafts, while editors/owners publish them." },
      { status: 403 }
    );
  }

  const [allArticles, tools] = await Promise.all([repo.listArticles(), repo.listTools()]);
  const report = evaluateArticleQuality({
    article,
    otherArticles: allArticles,
    tools,
    minOriginalityScore: Number((await repo.getSystemSetting("min_originality_score")) || "75"),
    minWordCount: Number((await repo.getSystemSetting("min_word_count")) || "650"),
  });

  const ts = nowIso();
  const nextStatus =
    parsed.data.decision === "approved"
      ? parsed.data.publishNow
        ? "PUBLISHED"
        : "APPROVED"
      : parsed.data.decision === "rejected"
        ? "ARCHIVED"
        : "DRAFT";

  const updated = await repo.updateArticle(article.id, {
    status: nextStatus,
    qualityScore: report.overallScore,
    originalityScore: report.originalityScore,
    qualityReport: report,
    lastVerifiedAt: ts,
    ...(parsed.data.decision === "approved"
      ? {
          approvedById: auth.session.user.id,
          approvedByName: auth.session.user.name,
          approvedAt: ts,
          provenanceType:
            article.provenanceType === "ai_draft"
              ? "ai_assisted_human_reviewed"
              : article.provenanceType,
        }
      : {}),
    ...(nextStatus === "PUBLISHED" ? { publishedAt: article.publishedAt ?? ts } : {}),
    updatedAt: ts,
  });

  await repo.createEditorialReview({
    id: newId("erev"),
    articleId: article.id,
    reviewerId: auth.session.user.id,
    reviewerName: auth.session.user.name,
    decision: parsed.data.decision,
    notes: parsed.data.notes,
    originalityScore: report.originalityScore,
    qualityScore: report.overallScore,
    checksSnapshot: {
      passedGate: report.passedGate,
      linkIssues: report.linkIssues.length,
      mathFailed: report.mathChecks.filter((c) => !c.passed).length,
      codeFailed: report.codeChecks.filter((c) => !c.passed).length,
    },
    createdAt: ts,
  });

  await repo.addContentUpdateHistory({
    id: newId("hist"),
    articleId: article.id,
    action: `review_${parsed.data.decision}`,
    summary: `${auth.session.user.name}: ${parsed.data.notes}`,
    actorId: auth.session.user.id,
    actorName: auth.session.user.name,
    createdAt: ts,
  });

  return NextResponse.json({ ok: true, article: updated, report });
}
