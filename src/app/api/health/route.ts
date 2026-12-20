import { NextResponse } from "next/server";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { getReadyRepository } from "@/lib/repository";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const requestId = getOrCreateRequestId(req);
  try {
    const repo = await getReadyRepository();
    // Minimal connectivity ping — do not expose internal storage driver, counts, or error details publicly.
    await repo.listContentCategories();
    return NextResponse.json(
      {
        status: "ok",
        service: "dhiraj-blog",
        requestId,
        timestamp: new Date().toISOString(),
      },
      { headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  } catch (err) {
    logEvent("error", "health_check_failed", {
      requestId,
      meta: { message: err instanceof Error ? err.message : "unknown" },
    });
    return NextResponse.json(
      { status: "error", requestId },
      { status: 500, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }
}
