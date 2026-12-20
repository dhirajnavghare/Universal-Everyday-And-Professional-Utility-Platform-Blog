import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { newId, nowIso } from "@/lib/utils";

const scheduleSchema = z.object({
  publishAt: z.string().min(10),
});

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("approve_publish");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = scheduleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid ISO publish date/time." }, { status: 400 });
  }
  const dt = new Date(parsed.data.publishAt);
  if (Number.isNaN(dt.getTime())) {
    return NextResponse.json({ error: "Invalid date format." }, { status: 400 });
  }

  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  if (article.status !== "APPROVED" && article.status !== "SCHEDULED") {
    return NextResponse.json(
      { error: "Only APPROVED articles can be scheduled for publication." },
      { status: 409 }
    );
  }

  const ts = nowIso();
  const schedule = await repo.createPublicationSchedule({
    id: newId("sched"),
    articleId: article.id,
    publishAt: dt.toISOString(),
    status: "scheduled",
    scheduledById: auth.session.user.id,
    scheduledByName: auth.session.user.name,
    createdAt: ts,
    updatedAt: ts,
  });
  await repo.updateArticle(article.id, { status: "SCHEDULED", updatedAt: ts });
  await repo.addContentUpdateHistory({
    id: newId("hist"),
    articleId: article.id,
    action: "scheduled",
    summary: `Scheduled for ${dt.toISOString()} by ${auth.session.user.name}.`,
    actorId: auth.session.user.id,
    actorName: auth.session.user.name,
    createdAt: ts,
  });

  return NextResponse.json({ ok: true, schedule }, { status: 201 });
}

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireApiAdmin("approve_publish");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const { id } = await params;
  const scheduleId = new URL(req.url).searchParams.get("scheduleId");
  const repo = await getReadyRepository();
  const article = await repo.findArticleById(id);
  if (!article) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  const schedules = await repo.listPublicationSchedules("scheduled");
  const targets = schedules.filter(
    (s) => s.articleId === id && (!scheduleId || s.id === scheduleId)
  );
  const ts = nowIso();
  for (const t of targets) {
    await repo.updatePublicationSchedule(t.id, { status: "cancelled", updatedAt: ts });
  }
  if (article.status === "SCHEDULED") {
    await repo.updateArticle(article.id, { status: "APPROVED", updatedAt: ts });
  }
  await repo.addContentUpdateHistory({
    id: newId("hist"),
    articleId: article.id,
    action: "schedule_cancelled",
    summary: `Schedule cancelled by ${auth.session.user.name}; returned to APPROVED.`,
    actorId: auth.session.user.id,
    actorName: auth.session.user.name,
    createdAt: ts,
  });
  return NextResponse.json({ ok: true, cancelled: targets.length });
}
