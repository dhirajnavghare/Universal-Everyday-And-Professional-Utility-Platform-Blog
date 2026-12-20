import { NextResponse } from "next/server";
import { z } from "zod";
import { BRAND, DEFAULT_CONTENT_CATEGORIES } from "@/lib/constants";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { extractInternalLinksFromArticle } from "@/lib/jobs/processor";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";
import { countWords, estimateReadingTimeMinutes, newId, nowIso, slugify } from "@/lib/utils";

const createArticleSchema = z.object({
  title: z.string().min(6).max(220),
  slug: z.string().max(140).optional(),
  categorySlug: z.string().min(2).max(80),
  locale: z.enum(["en", "mr", "hi"]).default("en"),
  excerpt: z.string().min(10).max(400),
  contentMarkdown: z.string().min(50),
  primaryToolSlug: z.string().nullable().optional(),
  toolSlugs: z.array(z.string()).default([]),
  tags: z.array(z.string()).default([]),
});

export async function GET() {
  const auth = await requireApiAdmin("view_dashboard");
  if ("error" in auth) return auth.error;
  const repo = await getReadyRepository();
  const articles = await repo.listArticles();
  return NextResponse.json({ articles });
}

export async function POST(req: Request) {
  const auth = await requireApiAdmin("edit_drafts");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const bounded = await readBoundedJson(req, 256 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = createArticleSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid article." },
      { status: 400 }
    );
  }

  const repo = await getReadyRepository();
  const d = parsed.data;
  const slug = slugify(d.slug || d.title);
  if (!slug || !/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json({ error: "Invalid article slug." }, { status: 400 });
  }
  if (await repo.findArticleBySlug(slug)) {
    return NextResponse.json({ error: "Slug already exists." }, { status: 409 });
  }

  const cat = DEFAULT_CONTENT_CATEGORIES.find((c) => c.slug === d.categorySlug);
  const routePrefix =
    d.locale === "mr" ? "marathi" : d.locale === "hi" ? "hindi" : (cat?.routePrefix ?? "guides");
  const wc = countWords(d.contentMarkdown);
  const ts = nowIso();
  const articleId = newId("art");

  const article = await repo.createArticle(
    {
      id: articleId,
      slug,
      routePrefix,
      title: d.title,
      seoTitle: `${d.title} | ${BRAND.name}`.slice(0, 120),
      metaDescription: d.excerpt.slice(0, 160),
      excerpt: d.excerpt,
      contentMarkdown: d.contentMarkdown,
      status: "DRAFT",
      locale: d.locale,
      categorySlug: d.categorySlug,
      clusterId: null,
      topicId: null,
      primaryToolSlug: d.primaryToolSlug ?? null,
      toolSlugs: d.toolSlugs,
      tags: d.tags,
      faqs: [],
      furtherReadingSlugs: [],
      calculationChecks: [],
      codeChecks: [],
      readingTimeMinutes: estimateReadingTimeMinutes(wc),
      wordCount: wc,
      provenanceType: "original_first_party",
      provenanceNotes: `Draft created manually by ${auth.session.user.name}.`,
      generationModel: null,
      isHighImpact: d.categorySlug === "money-mathematics",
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
      authorName: auth.session.user.name,
      createdAt: ts,
      updatedAt: ts,
    },
    {
      id: newId("rev"),
      articleId,
      version: 1,
      title: d.title,
      seoTitle: `${d.title} | ${BRAND.name}`.slice(0, 120),
      metaDescription: d.excerpt.slice(0, 160),
      contentMarkdown: d.contentMarkdown,
      changeSummary: "Initial manual draft.",
      editedById: auth.session.user.id,
      editedByName: auth.session.user.name,
      createdAt: ts,
    }
  );
  await repo.replaceArticleInternalLinks(article.id, extractInternalLinksFromArticle(article));
  return NextResponse.json({ ok: true, article }, { status: 201 });
}
