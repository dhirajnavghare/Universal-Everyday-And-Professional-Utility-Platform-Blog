import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { sha256Hex } from "@/lib/auth/crypto";
import { newId, nowIso } from "@/lib/utils";

const regenSchema = z.object({
  sectionHeading: z.string().min(2).max(200),
  instructions: z.string().max(1000).optional(),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("generate_drafts");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = regenSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid sectionHeading." }, { status: 400 });
  }

  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  const ts = nowIso();
  const job = await repo.createAiJob({
    id: newId("job"),
    jobType: "regenerate_section",
    status: "pending",
    topicId: article.topicId,
    articleId: article.id,
    sectionHeading: parsed.data.sectionHeading,
    payload: { instructions: parsed.data.instructions ?? "" },
    dedupeKey: sha256Hex(`regen::${article.id}::${parsed.data.sectionHeading}::${ts.slice(0, 16)}`),
    attempts: 0,
    maxAttempts: 2,
    priority: 75,
    scheduledFor: ts,
    lockedBy: null,
    lockedUntil: null,
    lastError: null,
    resultSummary: null,
    createdAt: ts,
    updatedAt: ts,
  });

  return NextResponse.json({ ok: true, job }, { status: 201 });
}
