import { NextResponse } from "next/server";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { evaluateArticleQuality } from "@/lib/quality/checker";
import { getReadyRepository } from "@/lib/repository";
import { nowIso } from "@/lib/utils";

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("review_articles");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  const [allArticles, tools] = await Promise.all([repo.listArticles(), repo.listTools()]);
  const report = evaluateArticleQuality({
    article,
    otherArticles: allArticles,
    tools,
    minOriginalityScore: Number((await repo.getSystemSetting("min_originality_score")) || "75"),
    minWordCount: Number((await repo.getSystemSetting("min_word_count")) || "650"),
  });

  await repo.updateArticle(article.id, {
    qualityScore: report.overallScore,
    originalityScore: report.originalityScore,
    qualityReport: report,
    wordCount: report.wordCount,
    readingTimeMinutes: report.readingTimeMinutes,
    updatedAt: nowIso(),
  });

  return NextResponse.json({ ok: true, report });
}
