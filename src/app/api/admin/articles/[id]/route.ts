import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { extractInternalLinksFromArticle } from "@/lib/jobs/processor";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";
import { countWords, estimateReadingTimeMinutes, newId, nowIso } from "@/lib/utils";

const patchArticleSchema = z.object({
  title: z.string().min(6).max(240).optional(),
  seoTitle: z.string().min(6).max(240).optional(),
  metaDescription: z.string().min(10).max(320).optional(),
  excerpt: z.string().min(10).max(500).optional(),
  contentMarkdown: z.string().min(20).optional(),
  status: z
    .enum([
      "IDEA",
      "DRAFT",
      "AI_REVIEW",
      "EDITOR_REVIEW",
      "APPROVED",
      "SCHEDULED",
      "PUBLISHED",
      "NEEDS_UPDATE",
      "ARCHIVED",
    ])
    .optional(),
  primaryToolSlug: z.string().nullable().optional(),
  toolSlugs: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  changeSummary: z.string().max(250).optional(),
});

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("view_dashboard");
  if ("error" in auth) return auth.error;
  const { id } = await params;
  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  const [revisions, reviews, history] = await Promise.all([
    repo.listArticleRevisions(id),
    repo.listEditorialReviews(id),
    repo.listContentUpdateHistory(id),
  ]);
  return NextResponse.json({ article, revisions, reviews, history });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("edit_drafts");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const bounded = await readBoundedJson(req, 256 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = patchArticleSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid update." },
      { status: 400 }
    );
  }

  const repo = await getReadyRepository();
  const existing = await repo.findArticleById(id);
  if (!existing) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  const d = parsed.data;

  // Enforce strict human approval & scheduling workflow gates (prevent BFLA/workflow bypass via PATCH).
  if (
    d.status === "APPROVED" &&
    existing.status !== "APPROVED" &&
    existing.status !== "PUBLISHED" &&
    existing.status !== "SCHEDULED"
  ) {
    return NextResponse.json(
      {
        error:
          "Use POST /api/admin/articles/:id/review with mandatory review notes to approve articles.",
      },
      { status: 409 }
    );
  }
  if (d.status === "SCHEDULED" && existing.status !== "SCHEDULED") {
    return NextResponse.json(
      { error: "Use POST /api/admin/articles/:id/schedule to schedule approved articles." },
      { status: 409 }
    );
  }
  if (
    d.status === "PUBLISHED" &&
    existing.status !== "APPROVED" &&
    existing.status !== "SCHEDULED" &&
    existing.status !== "PUBLISHED"
  ) {
    return NextResponse.json(
      { error: "Articles must pass Editorial Review and be APPROVED before publishing." },
      { status: 409 }
    );
  }

  const ts = nowIso();
  const contentChanged =
    (d.contentMarkdown !== undefined && d.contentMarkdown !== existing.contentMarkdown) ||
    (d.title !== undefined && d.title !== existing.title);
  const nextVersion = contentChanged ? existing.currentVersion + 1 : existing.currentVersion;
  const md = d.contentMarkdown ?? existing.contentMarkdown;
  const wc = countWords(md);

  const updated = await repo.updateArticle(
    id,
    {
      ...(d.title !== undefined ? { title: d.title } : {}),
      ...(d.seoTitle !== undefined ? { seoTitle: d.seoTitle } : {}),
      ...(d.metaDescription !== undefined ? { metaDescription: d.metaDescription } : {}),
      ...(d.excerpt !== undefined ? { excerpt: d.excerpt } : {}),
      ...(d.contentMarkdown !== undefined ? { contentMarkdown: d.contentMarkdown } : {}),
      ...(d.status !== undefined ? { status: d.status } : {}),
      ...(d.status === "PUBLISHED" && !existing.publishedAt ? { publishedAt: ts } : {}),
      ...(d.primaryToolSlug !== undefined ? { primaryToolSlug: d.primaryToolSlug } : {}),
      ...(d.toolSlugs !== undefined ? { toolSlugs: d.toolSlugs } : {}),
      ...(d.tags !== undefined ? { tags: d.tags } : {}),
      wordCount: wc,
      readingTimeMinutes: estimateReadingTimeMinutes(wc),
      currentVersion: nextVersion,
      updatedAt: ts,
    },
    contentChanged
      ? {
          id: newId("rev"),
          articleId: id,
          version: nextVersion,
          title: d.title ?? existing.title,
          seoTitle: d.seoTitle ?? existing.seoTitle,
          metaDescription: d.metaDescription ?? existing.metaDescription,
          contentMarkdown: md,
          changeSummary: d.changeSummary || `Edited by ${auth.session.user.name}.`,
          editedById: auth.session.user.id,
          editedByName: auth.session.user.name,
          createdAt: ts,
        }
      : undefined
  );

  if (updated) {
    if (d.contentMarkdown !== undefined) {
      await repo.replaceArticleInternalLinks(updated.id, extractInternalLinksFromArticle(updated));
    }
    await repo.addContentUpdateHistory({
      id: newId("hist"),
      articleId: updated.id,
      action: d.status ? `status_${d.status.toLowerCase()}` : "edit",
      summary: d.changeSummary || `Updated article (v${nextVersion}).`,
      actorId: auth.session.user.id,
      actorName: auth.session.user.name,
      createdAt: ts,
    });
  }

  return NextResponse.json({ ok: true, article: updated });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("edit_drafts");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const repo = await getReadyRepository();
  const existing = await repo.findArticleById(id);
  if (!existing) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  if (existing.status === "PUBLISHED") {
    return NextResponse.json(
      { error: "Unpublish (archive or move to DRAFT) before deleting a published article." },
      { status: 409 }
    );
  }
  const ok = await repo.deleteArticle(id);
  return NextResponse.json({ ok });
}
