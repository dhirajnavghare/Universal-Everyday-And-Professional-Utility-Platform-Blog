import { redactSecret } from "./security";

export type LogLevel = "info" | "warn" | "error";

interface LogEntry {
  timestamp: string;
  level: LogLevel;
  service: "dhiraj-blog";
  event: string;
  requestId?: string;
  durationMs?: number;
  meta?: Record<string, unknown>;
}

const SENSITIVE_KEY_RE = /(password|secret|token|apikey|api_key|authorization|cookie)/i;

function sanitizeValue(value: unknown, depth = 0): unknown {
  if (depth > 4) return "[TRUNCATED]";
  if (typeof value === "string") {
    let clean = value;
    for (const envKey of ["GEMINI_API_KEY", "SESSION_SECRET", "CRON_SECRET", "MYSQL_PASSWORD"]) {
      const secret = process.env[envKey];
      if (secret && secret.length >= 6) {
        clean = redactSecret(clean, secret);
      }
    }
    return redactSecret(clean).slice(0, 500);
  }
  if (Array.isArray(value)) return value.slice(0, 20).map((v) => sanitizeValue(v, depth + 1));
  if (value && typeof value === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[k] = SENSITIVE_KEY_RE.test(k) ? "[REDACTED]" : sanitizeValue(v, depth + 1);
    }
    return out;
  }
  return value;
}

export function logEvent(
  level: LogLevel,
  event: string,
  details?: {
    requestId?: string;
    durationMs?: number;
    meta?: Record<string, unknown>;
  }
): void {
  const entry: LogEntry = {
    timestamp: new Date().toISOString(),
    level,
    service: "dhiraj-blog",
    event,
    ...(details?.requestId ? { requestId: details.requestId } : {}),
    ...(details?.durationMs !== undefined ? { durationMs: Math.round(details.durationMs) } : {}),
    ...(details?.meta ? { meta: sanitizeValue(details.meta) as Record<string, unknown> } : {}),
  };
  const line = JSON.stringify(entry);
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

export function getOrCreateRequestId(req?: Request): string {
  const incoming = req?.headers.get("x-request-id")?.trim();
  if (incoming && /^[a-zA-Z0-9_-]{8,64}$/.test(incoming)) return incoming;
  return globalThis.crypto.randomUUID();
}
