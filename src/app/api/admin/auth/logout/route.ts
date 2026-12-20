import { NextResponse } from "next/server";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { clearSessionCookies, getCurrentAdminSession } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";

export async function POST(req: Request) {
  const session = await getCurrentAdminSession();
  if (session) {
    const csrfCheck = verifySameOriginAndCsrf(req, session);
    if (!csrfCheck.ok) {
      return NextResponse.json({ error: csrfCheck.error }, { status: 403 });
    }
    const repo = await getReadyRepository();
    await repo.deleteAdminSession(session.sessionId);
  }
  const res = NextResponse.json({ ok: true });
  clearSessionCookies(res);
  return res;
}
