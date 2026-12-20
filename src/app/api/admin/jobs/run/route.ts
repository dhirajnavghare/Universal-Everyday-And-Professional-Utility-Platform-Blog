import { NextResponse } from "next/server";
import { handleApiError } from "@/lib/api-error";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { checkCompositeRateLimit } from "@/lib/auth/rate-limit";
import { requireApiAdmin } from "@/lib/auth/session";
import { processScheduledAndQueuedJobs } from "@/lib/jobs/processor";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { getReadyRepository } from "@/lib/repository";

export async function POST(req: Request) {
  const requestId = getOrCreateRequestId(req);
  const auth = await requireApiAdmin("generate_drafts");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) {
    return NextResponse.json({ error: csrf.error, requestId }, { status: 403 });
  }
  const rl = checkCompositeRateLimit(req, "admin_jobs_run", 6, 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many manual queue runs. Wait a minute.", requestId },
      { status: 429, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  try {
    const repo = await getReadyRepository();
    const summary = await processScheduledAndQueuedJobs(repo, { batchSize: 3 });
    logEvent("info", "admin_manual_job_run", {
      requestId,
      meta: {
        actorId: auth.session.user.id,
        claimed: summary.claimedJobs,
        completed: summary.completedJobs,
        failed: summary.failedJobs,
      },
    });
    return NextResponse.json(
      { ok: true, summary, requestId },
      { headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  } catch (err) {
    return handleApiError(req, "admin_manual_job_run_failed", err, "Unable to process job queue.");
  }
}
