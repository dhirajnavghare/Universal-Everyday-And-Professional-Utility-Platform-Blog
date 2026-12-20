import { NextResponse } from "next/server";
import { z } from "zod";
import { sha256Hex } from "@/lib/auth/crypto";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { checkCompositeRateLimit } from "@/lib/auth/rate-limit";
import { requireApiAdmin } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";
import { newId, nowIso } from "@/lib/utils";

const enqueueSchema = z.object({
  topicId: z.string().min(1).max(80),
  adminNotes: z.string().max(1500).optional(),
});

export async function POST(req: Request) {
  const auth = await requireApiAdmin("generate_drafts");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const rl = checkCompositeRateLimit(req, "ai_generate", 20, 60, 60_000);
  if (!rl.allowed)
    return NextResponse.json({ error: "Generation queue rate limit exceeded." }, { status: 429 });

  const bounded = await readBoundedJson(req, 8 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = enqueueSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Provide a valid topicId." }, { status: 400 });
  }

  const repo = await getReadyRepository();
  const topic = await repo.findTopicById(parsed.data.topicId);
  if (!topic) return NextResponse.json({ error: "Topic not found." }, { status: 404 });

  const ts = nowIso();
  const dedupeKey = sha256Hex(`generate_draft::${topic.id}`);
  try {
    const job = await repo.createAiJob({
      id: newId("job"),
      jobType: "generate_draft",
      status: "pending",
      topicId: topic.id,
      articleId: null,
      sectionHeading: null,
      payload: { adminNotes: parsed.data.adminNotes ?? topic.adminNotes ?? "" },
      dedupeKey,
      attempts: 0,
      maxAttempts: 3,
      priority: topic.priority,
      scheduledFor: ts,
      lockedBy: null,
      lockedUntil: null,
      lastError: null,
      resultSummary: null,
      createdAt: ts,
      updatedAt: ts,
    });
    await repo.updateTopic(topic.id, { status: "queued", updatedAt: ts });
    return NextResponse.json({ ok: true, job }, { status: 201 });
  } catch (err) {
    if ((err as Error).message === "JOB_DUPLICATE") {
      return NextResponse.json(
        { error: "A generation job for this topic is already queued or completed." },
        { status: 409 }
      );
    }
    throw err;
  }
}
