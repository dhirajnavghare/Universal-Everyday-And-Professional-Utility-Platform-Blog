import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { timingSafeEqualsString } from "@/lib/auth/crypto";
import { checkCompositeRateLimit } from "@/lib/auth/rate-limit";
import { processScheduledAndQueuedJobs } from "@/lib/jobs/processor";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { getReadyRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";

async function handleCron(req: Request) {
  const started = Date.now();
  const requestId = getOrCreateRequestId(req);
  const rl = checkCompositeRateLimit(req, "cron_process", 10, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many requests.", requestId },
      { status: 429, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  const configuredSecret = process.env.CRON_SECRET?.trim();
  if (!configuredSecret || configuredSecret.length < 16) {
    return NextResponse.json(
      { error: "CRON_SECRET is not configured on the server.", requestId },
      { status: 503, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  const authHeader = req.headers.get("authorization") || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7).trim() : "";
  if (!token || !timingSafeEqualsString(token, configuredSecret)) {
    logEvent("warn", "cron_unauthorized", { requestId });
    return NextResponse.json(
      { error: "Unauthorized.", requestId },
      { status: 401, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  const url = new URL(req.url);
  const batchParam = Number(url.searchParams.get("batch") || "3");
  const batchSize = Number.isFinite(batchParam)
    ? Math.min(Math.max(1, Math.trunc(batchParam)), 10)
    : 3;

  try {
    const repo = await getReadyRepository();
    const summary = await processScheduledAndQueuedJobs(repo, { batchSize });
    logEvent("info", "cron_batch_completed", {
      requestId,
      durationMs: Date.now() - started,
      meta: {
        claimed: summary.claimedJobs,
        completed: summary.completedJobs,
        failed: summary.failedJobs,
        paused: summary.pausedJobs,
        publishedScheduled: summary.publishedScheduled,
        prunedAnalytics: summary.prunedAnalytics,
      },
    });
    return NextResponse.json(
      { ...summary, requestId },
      { headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  } catch (err) {
    return handleApiError(req, "cron_batch_failed", err, "Cron processing failed.");
  }
}

export async function POST(req: Request) {
  return handleCron(req);
}

export async function GET() {
  return NextResponse.json(
    { error: "Use POST with Authorization: Bearer <CRON_SECRET>." },
    { status: 405 }
  );
}
