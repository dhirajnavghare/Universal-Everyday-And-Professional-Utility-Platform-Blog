import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { discoverTopicsFromTools } from "@/lib/intelligence/topics";
import { getReadyRepository } from "@/lib/repository";

const discoverSchema = z.object({
  limit: z.number().int().min(1).max(60).default(20),
  toolSlug: z.string().max(120).optional(),
});

export async function POST(req: Request) {
  const auth = await requireApiAdmin("manage_topics");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const body = await req.json().catch(() => ({}));
  const parsed = discoverSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid discovery parameters." }, { status: 400 });
  }

  const repo = await getReadyRepository();
  const result = await discoverTopicsFromTools(repo, parsed.data);
  return NextResponse.json({ ok: true, result });
}
