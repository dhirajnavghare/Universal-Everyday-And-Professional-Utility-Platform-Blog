import { NextResponse } from "next/server";

const DANGEROUS_KEYS = new Set(["__proto__", "constructor", "prototype"]);

/**
 * Escapes characters that can terminate an inline <script type="application/ld+json">
 * block or trigger JS line-separator bugs.
 */
export function safeJsonLdStringify(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}

export function isSameOriginUrl(candidateUrl: string, expectedBaseUrl: string): boolean {
  try {
    const c = new URL(candidateUrl);
    const e = new URL(expectedBaseUrl);
    return c.origin === e.origin && (c.protocol === "https:" || c.protocol === "http:");
  } catch {
    return false;
  }
}

export function isSafeRelativePath(value: string): boolean {
  if (!value.startsWith("/") || value.startsWith("//")) return false;
  if (/[\r\n\0\\]/.test(value)) return false;
  return true;
}

export function isPrivateOrReservedHostname(hostname: string): boolean {
  const h = hostname
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "");
  if (!h) return true;
  if (
    h === "localhost" ||
    h.endsWith(".localhost") ||
    h.endsWith(".local") ||
    h.endsWith(".internal")
  ) {
    return true;
  }
  if (
    h === "::1" ||
    h === "0:0:0:0:0:0:0:1" ||
    h.startsWith("fc") ||
    h.startsWith("fd") ||
    h.startsWith("fe80:")
  ) {
    return true;
  }
  // IPv4 literal check (rejects loopback, RFC1918, link-local / cloud metadata, 0.0.0.0/8)
  const ipv4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(h);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    return true; // Deny raw IPv4 literals for sync allowlist endpoints altogether
  }
  // Block raw IPv6 literals
  if (h.includes(":")) return true;
  return false;
}

/**
 * Validates outbound sync URLs against SSRF:
 * - HTTPS only (unless explicit loopback test mode — never enabled in prod)
 * - No credentials in URL (user:pass@host)
 * - No IP literals or private/link-local/metadata hostnames
 * - Hostname must be explicitly allowlisted (default: dhiraj.app)
 */
export function validateSafeExternalUrl(
  rawUrl: string,
  allowedHosts?: string[]
): { ok: boolean; url?: URL; error?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { ok: false, error: "Invalid URL format." };
  }
  if (parsed.protocol !== "https:") {
    return { ok: false, error: "Only HTTPS URLs are allowed for remote sync." };
  }
  if (parsed.username || parsed.password) {
    return { ok: false, error: "URLs containing embedded credentials are rejected." };
  }
  if (isPrivateOrReservedHostname(parsed.hostname)) {
    return { ok: false, error: "Private, loopback, or IP-literal hostnames are rejected." };
  }

  const envHosts = (process.env.DHIRAJ_APP_ALLOWED_HOSTS || "dhiraj.app")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const allow = new Set((allowedHosts ?? envHosts).map((h) => h.toLowerCase()));
  const host = parsed.hostname.toLowerCase();
  const isAllowed = [...allow].some((a) => host === a || host.endsWith(`.${a}`));
  if (!isAllowed) {
    return { ok: false, error: `Hostname "${host}" is not in the permitted sync allowlist.` };
  }

  return { ok: true, url: parsed };
}

/**
 * Conservative ReDoS safety check before compiling user/data-supplied regex patterns.
 */
export function isSafeRegexPattern(pattern: string, flags = ""): { ok: boolean; error?: string } {
  if (pattern.length > 200) {
    return { ok: false, error: "Regex pattern exceeds 200-character safety limit." };
  }
  if (!/^[gimsuy]*$/.test(flags) || new Set(flags).size !== flags.length) {
    return { ok: false, error: "Invalid or duplicate regex flags." };
  }
  // Reject classic nested quantifiers like (a+)+, (a*)*, (\w+)+, (a|aa)+
  if (/\([^()]*[+*][^()]*\)\s*(?:[+*]|\{\d)/.test(pattern)) {
    return { ok: false, error: "Potentially unsafe nested quantifier rejected (ReDoS guard)." };
  }
  // Reject backreferences combined with quantifiers
  if (/\\[1-9].*[+*]/.test(pattern)) {
    return { ok: false, error: "Backreference with quantifier rejected (ReDoS guard)." };
  }
  return { ok: true };
}

export function hasPrototypePollutionKey(obj: unknown, depth = 0): boolean {
  if (depth > 8 || !obj || typeof obj !== "object") return false;
  if (Array.isArray(obj)) return obj.some((item) => hasPrototypePollutionKey(item, depth + 1));
  for (const key of Object.keys(obj as Record<string, unknown>)) {
    if (DANGEROUS_KEYS.has(key)) return true;
    if (hasPrototypePollutionKey((obj as Record<string, unknown>)[key], depth + 1)) return true;
  }
  return false;
}

export async function readBoundedJson(
  req: Request,
  maxBytes = 16 * 1024
): Promise<{ ok: true; data: unknown } | { ok: false; response: NextResponse }> {
  const lenHeader = req.headers.get("content-length");
  if (lenHeader) {
    const declared = Number(lenHeader);
    if (Number.isFinite(declared) && declared > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Request body too large." }, { status: 413 }),
      };
    }
  }
  let raw = "";
  try {
    const text = await req.text();
    if (Buffer.byteLength(text, "utf8") > maxBytes) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Request body too large." }, { status: 413 }),
      };
    }
    raw = text;
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Could not read request body." }, { status: 400 }),
    };
  }
  if (!raw.trim()) {
    return { ok: true, data: {} };
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (hasPrototypePollutionKey(parsed)) {
      return {
        ok: false,
        response: NextResponse.json({ error: "Forbidden object key in payload." }, { status: 400 }),
      };
    }
    return { ok: true, data: parsed };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 }),
    };
  }
}

export function stripControlChars(value: string): string {
  return value.replace(/[\u0000-\u001f\u007f]/g, "").trim();
}

export function redactSecret(message: string, secret?: string): string {
  let out = message;
  if (secret) {
    out = out.split(secret).join("[REDACTED]");
    out = out.split(encodeURIComponent(secret)).join("[REDACTED]");
  }
  out = out.replace(/AIza[0-9A-Za-z_-]{20,}/g, "[REDACTED_KEY]");
  return out;
}
