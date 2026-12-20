import { BRAND } from "@/lib/constants";
import { timingSafeEqualsString } from "./crypto";
import type { SessionContext } from "./session";

export function verifySameOriginAndCsrf(
  req: Request,
  session?: SessionContext | null
): { ok: boolean; error?: string } {
  const fetchSite = req.headers.get("sec-fetch-site")?.toLowerCase();
  if (fetchSite === "cross-site") {
    return { ok: false, error: "Cross-site request rejected." };
  }

  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  const allowedHosts = new Set<string>();
  if (host) allowedHosts.add(host.toLowerCase());
  try {
    allowedHosts.add(new URL(BRAND.siteUrl).host.toLowerCase());
  } catch {
    // ignore malformed siteUrl fallback
  }

  if (origin) {
    try {
      const originHost = new URL(origin).host.toLowerCase();
      if (!allowedHosts.has(originHost)) {
        return { ok: false, error: "Cross-origin request rejected." };
      }
    } catch {
      return { ok: false, error: "Invalid Origin header." };
    }
  }

  if (session) {
    const headerToken = req.headers.get("x-csrf-token") || "";
    if (!headerToken || !timingSafeEqualsString(headerToken, session.csrfToken)) {
      return { ok: false, error: "Missing or invalid CSRF token." };
    }
  }

  return { ok: true };
}
