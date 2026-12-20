import { NextResponse } from "next/server";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";

/**
 * Centralized API error handler:
 * - Emits a structured JSON log with requestId (redacted by logger)
 * - Returns a safe generic 500 JSON response (never exposes stack traces, SQL, or secret values)
 */
export function handleApiError(
  req: Request,
  event: string,
  err: unknown,
  publicMessage = "Internal server error."
): NextResponse {
  const requestId = getOrCreateRequestId(req);
  logEvent("error", event, {
    requestId,
    meta: {
      errorType: err instanceof Error ? err.name : typeof err,
      message: err instanceof Error ? err.message : "unknown",
    },
  });
  return NextResponse.json(
    { error: publicMessage, requestId },
    {
      status: 500,
      headers: {
        "Cache-Control": "no-store",
        "X-Request-Id": requestId,
      },
    }
  );
}
