import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { checkCompositeRateLimit } from "@/lib/auth/rate-limit";
import { requireApiAdmin } from "@/lib/auth/session";
import { syncDhirajAppCatalogue } from "@/lib/dhiraj-app/sync";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";

const syncSchema = z.object({
  mode: z.enum(["remote", "snapshot"]).optional().default("remote"),
});

export async function POST(req: Request) {
  const auth = await requireApiAdmin("sync_tools");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const rl = checkCompositeRateLimit(req, "tools_sync", 5, 15, 60_000);
  if (!rl.allowed)
    return NextResponse.json({ error: "Sync rate limit exceeded." }, { status: 429 });

  const bounded = await readBoundedJson(req, 4 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = syncSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid sync mode." }, { status: 400 });
  }

  const repo = await getReadyRepository();
  const diff = await syncDhirajAppCatalogue(repo, { mode: parsed.data.mode });
  return NextResponse.json({ ok: true, diff });
}
