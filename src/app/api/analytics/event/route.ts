import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { checkCompositeRateLimit } from "@/lib/auth/rate-limit";
import { getReadyRepository } from "@/lib/repository";
import { isSafeRelativePath, readBoundedJson, stripControlChars } from "@/lib/security";
import { newId, nowIso } from "@/lib/utils";

const analyticsSchema = z.object({
  eventType: z.enum([
    "article_view",
    "tool_click",
    "search_query",
    "category_view",
    "outbound_click",
  ]),
  articleSlug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(140)
    .nullable()
    .optional(),
  toolSlug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(120)
    .nullable()
    .optional(),
  categorySlug: z
    .string()
    .regex(/^[a-z0-9-]+$/)
    .max(80)
    .nullable()
    .optional(),
  searchQuery: z.string().max(200).nullable().optional(),
  locale: z.enum(["en", "mr", "hi"]).optional().default("en"),
  referrerPath: z.string().max(255).nullable().optional(),
  consentGiven: z.boolean().optional().default(true),
});

export async function POST(req: Request) {
  if (req.headers.get("dnt") === "1" || req.headers.get("sec-gpc") === "1") {
    return NextResponse.json({ ok: true, skipped: true });
  }

  const rl = checkCompositeRateLimit(req, "analytics", 120, 600, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many events." }, { status: 429 });
  }

  const bounded = await readBoundedJson(req, 4 * 1024);
  if (!bounded.ok) return bounded.response;

  const parsed = analyticsSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid event payload." }, { status: 400 });
  }

  const safeReferrer =
    parsed.data.referrerPath && isSafeRelativePath(parsed.data.referrerPath)
      ? parsed.data.referrerPath
      : null;
  const safeQuery = parsed.data.searchQuery
    ? stripControlChars(parsed.data.searchQuery).slice(0, 120)
    : null;

  try {
    const repo = await getReadyRepository();
    await repo.recordAnalyticsEvent({
      id: newId("ev"),
      eventType: parsed.data.eventType,
      articleSlug: parsed.data.articleSlug ?? null,
      toolSlug: parsed.data.toolSlug ?? null,
      categorySlug: parsed.data.categorySlug ?? null,
      searchQuery: safeQuery,
      locale: parsed.data.locale,
      referrerPath: safeReferrer,
      consentGiven: parsed.data.consentGiven,
      createdAt: nowIso(),
    });

    return NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    return handleApiError(req, "analytics_record_failed", err, "Unable to record event.");
  }
}
