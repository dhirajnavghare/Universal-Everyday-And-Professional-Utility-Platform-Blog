import { NextResponse } from "next/server";
import { z } from "zod";
import { handleApiError } from "@/lib/api-error";
import { getDummyPasswordHash, verifyPassword } from "@/lib/auth/crypto";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { checkCompositeRateLimit, checkRateLimit } from "@/lib/auth/rate-limit";
import { attachSessionCookies, createAdminLoginSession } from "@/lib/auth/session";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson } from "@/lib/security";
import { nowIso } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email().max(191),
  password: z.string().min(1).max(200),
});

export async function POST(req: Request) {
  const requestId = getOrCreateRequestId(req);
  const originCheck = verifySameOriginAndCsrf(req);
  if (!originCheck.ok) {
    return NextResponse.json(
      { error: originCheck.error, requestId },
      { status: 403, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  const rl = checkCompositeRateLimit(req, "admin_login", 10, 40, 15 * 60_000);
  if (!rl.allowed) {
    logEvent("warn", "admin_login_rate_limited", { requestId });
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes.", requestId },
      { status: 429, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  const bounded = await readBoundedJson(req, 4 * 1024);
  if (!bounded.ok) return bounded.response;

  const parsed = loginSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Enter a valid email and password.", requestId },
      { status: 400, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  const normalizedEmail = parsed.data.email.trim().toLowerCase();
  const emailRl = checkRateLimit(`admin_login_email:${normalizedEmail}`, 8, 15 * 60_000);
  if (!emailRl.allowed) {
    logEvent("warn", "admin_login_email_rate_limited", { requestId });
    return NextResponse.json(
      { error: "Too many login attempts. Please wait 15 minutes.", requestId },
      { status: 429, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
  }

  try {
    const repo = await getReadyRepository();
    const user = await repo.findAdminByEmail(normalizedEmail);

    // Always execute scrypt verification (against a dummy hash if user missing) to keep timing uniform.
    const passwordOk = user
      ? verifyPassword(parsed.data.password, user.passwordHash)
      : verifyPassword(parsed.data.password, getDummyPasswordHash()) && false;

    if (!user || !user.active || !passwordOk) {
      logEvent("warn", "admin_login_failed", {
        requestId,
        meta: { reason: !user ? "unknown" : !user.active ? "inactive" : "bad_password" },
      });
      return NextResponse.json(
        { error: "Invalid email or password.", requestId },
        { status: 401, headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
      );
    }

    const ts = nowIso();
    await repo.updateAdminUser(user.id, { lastLoginAt: ts, updatedAt: ts });
    const { rawToken, csrfToken, expiresAt } = await createAdminLoginSession(
      user.id,
      req.headers.get("user-agent")
    );

    logEvent("info", "admin_login_succeeded", {
      requestId,
      meta: { userId: user.id, role: user.role },
    });

    const res = NextResponse.json(
      {
        ok: true,
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
        csrfToken,
      },
      { headers: { "Cache-Control": "no-store", "X-Request-Id": requestId } }
    );
    attachSessionCookies(res, rawToken, csrfToken, expiresAt);
    return res;
  } catch (err) {
    return handleApiError(req, "admin_login_error", err, "Login temporarily unavailable.");
  }
}
