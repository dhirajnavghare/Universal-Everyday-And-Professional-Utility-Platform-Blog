import { NextResponse } from "next/server";
import { pingMysql } from "@/db/mysql";
import { validateEnv } from "@/lib/env";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { getReadyRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";

/**
 * Production readiness probe (separate from lightweight liveness /api/health).
 * Verifies env config and active database connectivity without disclosing secrets or driver internals.
 */
export async function GET(req: Request) {
  const started = Date.now();
  const requestId = getOrCreateRequestId(req);
  try {
    const envCheck = validateEnv();
    const mysqlOk = await pingMysql();
    const repo = await getReadyRepository();
    await repo.listContentCategories();

    const isProd = process.env.NODE_ENV === "production";
    const fileAllowedInProd = process.env.ALLOW_FILE_REPO_IN_PROD === "true";
    const durableStorageOk = !isProd || envCheck.mode === "mysql" || fileAllowedInProd;
    const ready = envCheck.valid && mysqlOk && durableStorageOk;
    logEvent(ready ? "info" : "warn", "readiness_check", {
      requestId,
      durationMs: Date.now() - started,
      meta: { ready, envErrorCount: envCheck.errors.length, durableStorageOk },
    });

    return NextResponse.json(
      {
        status: ready ? "ready" : "degraded",
        service: "dhiraj-blog",
        requestId,
        timestamp: new Date().toISOString(),
      },
      {
        status: ready ? 200 : 503,
        headers: { "Cache-Control": "no-store", "X-Request-Id": requestId },
      }
    );
  } catch (err) {
    logEvent("error", "readiness_check_failed", {
      requestId,
      durationMs: Date.now() - started,
      meta: { message: err instanceof Error ? err.message : "unknown" },
    });
    return NextResponse.json(
      { status: "not_ready", requestId },
      {
        status: 503,
        headers: { "Cache-Control": "no-store", "X-Request-Id": requestId },
      }
    );
  }
}
