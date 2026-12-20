import { closeMysqlPool } from "@/db/mysql";
import { validateEnv } from "@/lib/env";
import { logEvent } from "@/lib/logger";

/**
 * Next.js server instrumentation hook:
 * - Validates production env configuration (skips fatal exit during build phase)
 * - Installs structured unhandledRejection and graceful SIGTERM/SIGINT DB pool shutdown
 */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;

  const g = globalThis as typeof globalThis & { __dhirajBlogHandlersInstalled?: boolean };
  if (g.__dhirajBlogHandlersInstalled) return;
  g.__dhirajBlogHandlersInstalled = true;

  process.on("unhandledRejection", (reason) => {
    const msg = reason instanceof Error ? reason.message : "non-error rejection";
    logEvent("error", "unhandled_rejection", { meta: { message: msg } });
  });

  process.on("uncaughtException", (err) => {
    logEvent("error", "uncaught_exception", {
      meta: { name: err.name, message: err.message },
    });
    void closeMysqlPool().finally(() => {
      if (process.env.NODE_ENV === "production") process.exit(1);
    });
  });

  const handleShutdown = async (signal: string) => {
    logEvent("info", "graceful_shutdown_started", { meta: { signal } });
    try {
      await closeMysqlPool();
      logEvent("info", "graceful_shutdown_pool_closed", { meta: { signal } });
    } catch (err) {
      logEvent("error", "graceful_shutdown_error", {
        meta: { signal, message: err instanceof Error ? err.message : "unknown" },
      });
    }
  };

  process.once("SIGTERM", () => void handleShutdown("SIGTERM"));
  process.once("SIGINT", () => void handleShutdown("SIGINT"));

  const isBuildPhase = process.env.NEXT_PHASE === "phase-production-build";
  if (!isBuildPhase) {
    const check = validateEnv();
    for (const w of check.warnings) {
      logEvent("warn", "env_validation_warning", { meta: { warning: w } });
    }
    if (!check.valid) {
      logEvent("error", "env_validation_failed", { meta: { errors: check.errors } });
      if (process.env.NODE_ENV === "production" && process.env.ALLOW_INVALID_ENV !== "true") {
        // Keep fail-loud behavior strictly visible in logs (and block auth/session via crypto.ts fail-closed)
        logEvent("error", "production_env_misconfigured", { meta: { count: check.errors.length } });
      }
    } else {
      logEvent("info", "startup_validation_ok", { meta: { storageMode: check.mode } });
    }
  }
}
