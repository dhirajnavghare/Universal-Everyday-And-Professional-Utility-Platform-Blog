import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { getReadyRepository } from "@/lib/repository";
import type { PublicAdminUser } from "@/lib/types";
import { newId, nowIso } from "@/lib/utils";
import { generateCsrfToken, generateSessionToken, hashSessionToken } from "./crypto";
import { hasPermission, type AdminPermission } from "./rbac";

export const SESSION_COOKIE_NAME = "dhiraj_blog_session";
export const CSRF_COOKIE_NAME = "dhiraj_blog_csrf";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export interface SessionContext {
  sessionId: string;
  user: PublicAdminUser;
  csrfToken: string;
  expiresAt: string;
}

export async function createAdminLoginSession(
  userId: string,
  userAgent: string | null
): Promise<{ rawToken: string; csrfToken: string; expiresAt: string }> {
  const repo = await getReadyRepository();
  const rawToken = generateSessionToken();
  const tokenHash = hashSessionToken(rawToken);
  const csrfToken = generateCsrfToken();
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();

  await repo.deleteExpiredSessions(createdAt);
  await repo.createAdminSession({
    id: newId("sess"),
    adminUserId: userId,
    tokenHash,
    csrfToken,
    userAgent: userAgent ? userAgent.slice(0, 250) : null,
    expiresAt,
    createdAt,
  });

  return { rawToken, csrfToken, expiresAt };
}

export function attachSessionCookies(
  res: NextResponse,
  rawToken: string,
  csrfToken: string,
  expiresAt: string
): void {
  const secure = process.env.NODE_ENV === "production";
  const expires = new Date(expiresAt);
  res.cookies.set(SESSION_COOKIE_NAME, rawToken, {
    httpOnly: true,
    sameSite: "lax",
    secure,
    path: "/",
    expires,
  });
  res.cookies.set(CSRF_COOKIE_NAME, csrfToken, {
    httpOnly: false,
    sameSite: "lax",
    secure,
    path: "/",
    expires,
  });
}

export function clearSessionCookies(res: NextResponse): void {
  res.cookies.set(SESSION_COOKIE_NAME, "", { path: "/", maxAge: 0 });
  res.cookies.set(CSRF_COOKIE_NAME, "", { path: "/", maxAge: 0 });
}

export async function getSessionFromToken(
  rawToken: string | undefined
): Promise<SessionContext | null> {
  if (!rawToken || rawToken.length < 32) return null;
  const repo = await getReadyRepository();
  const tokenHash = hashSessionToken(rawToken);
  const session = await repo.findAdminSessionByTokenHash(tokenHash);
  if (!session) return null;
  if (session.expiresAt <= nowIso()) {
    await repo.deleteAdminSession(session.id);
    return null;
  }
  const user = await repo.findAdminById(session.adminUserId);
  if (!user || !user.active) return null;
  return {
    sessionId: session.id,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      active: user.active,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
    },
    csrfToken: session.csrfToken,
    expiresAt: session.expiresAt,
  };
}

export async function getCurrentAdminSession(): Promise<SessionContext | null> {
  const jar = await cookies();
  const rawToken = jar.get(SESSION_COOKIE_NAME)?.value;
  return getSessionFromToken(rawToken);
}

export async function requireApiAdmin(
  permission: AdminPermission
): Promise<{ session: SessionContext } | { error: NextResponse }> {
  const session = await getCurrentAdminSession();
  if (!session) {
    return { error: NextResponse.json({ error: "Authentication required." }, { status: 401 }) };
  }
  if (!hasPermission(session.user.role, permission)) {
    return { error: NextResponse.json({ error: "Insufficient permissions." }, { status: 403 }) };
  }
  return { session };
}
