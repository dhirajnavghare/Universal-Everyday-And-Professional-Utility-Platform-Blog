import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { buildTopicDedupeKey } from "@/lib/intelligence/topics";
import { getReadyRepository } from "@/lib/repository";
import { newId, nowIso, slugify } from "@/lib/utils";

const createTopicSchema = z.object({
  title: z.string().min(6).max(220),
  targetQuestion: z.string().min(6).max(400),
  categorySlug: z.string().min(2).max(80),
  toolSlugs: z.array(z.string()).default([]),
  locale: z.enum(["en", "mr", "hi"]).default("en"),
  priority: z.number().int().min(1).max(100).default(65),
  isHighImpact: z.boolean().default(false),
  adminNotes: z.string().max(1000).optional(),
});

const patchTopicSchema = z.object({
  id: z.string().min(1),
  status: z.enum(["idea", "queued", "drafted", "dismissed"]).optional(),
  priority: z.number().int().min(1).max(100).optional(),
  adminNotes: z.string().max(1000).nullable().optional(),
});

export async function GET() {
  const auth = await requireApiAdmin("view_dashboard");
  if ("error" in auth) return auth.error;
  const repo = await getReadyRepository();
  const topics = await repo.listTopics();
  return NextResponse.json({ topics });
}

export async function POST(req: Request) {
  const auth = await requireApiAdmin("manage_topics");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = createTopicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message || "Invalid topic." },
      { status: 400 }
    );
  }

  const repo = await getReadyRepository();
  const d = parsed.data;
  const dedupeKey = buildTopicDedupeKey(d.title, d.toolSlugs[0] ?? null);
  const existing = await repo.findTopicByDedupeKey(dedupeKey);
  if (existing) {
    return NextResponse.json({ error: "A very similar topic already exists." }, { status: 409 });
  }

  const ts = nowIso();
  const topic = await repo.createTopic({
    id: newId("topic"),
    slug: `${slugify(d.title).slice(0, 90)}-${dedupeKey.slice(0, 6)}`,
    title: d.title,
    angle: "admin-curated",
    targetQuestion: d.targetQuestion,
    categorySlug: d.categorySlug,
    clusterId: null,
    toolSlugs: d.toolSlugs,
    locale: d.locale,
    priority: d.priority,
    status: "idea",
    rationale: "Added manually by editor.",
    dedupeKey,
    isHighImpact: d.isHighImpact || d.categorySlug === "money-mathematics",
    adminNotes: d.adminNotes ?? null,
    createdAt: ts,
    updatedAt: ts,
  });

  return NextResponse.json({ ok: true, topic }, { status: 201 });
}

export async function PATCH(req: Request) {
  const auth = await requireApiAdmin("manage_topics");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const body = await req.json().catch(() => null);
  const parsed = patchTopicSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid update payload." }, { status: 400 });
  }

  const repo = await getReadyRepository();
  const updated = await repo.updateTopic(parsed.data.id, {
    ...(parsed.data.status ? { status: parsed.data.status } : {}),
    ...(parsed.data.priority !== undefined ? { priority: parsed.data.priority } : {}),
    ...(parsed.data.adminNotes !== undefined ? { adminNotes: parsed.data.adminNotes } : {}),
    updatedAt: nowIso(),
  });
  if (!updated) return NextResponse.json({ error: "Topic not found." }, { status: 404 });
  return NextResponse.json({ ok: true, topic: updated });
}
