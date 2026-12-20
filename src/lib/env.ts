export interface EnvValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  mode: "mysql" | "file";
}

function isValidHttpsOrLocalUrl(raw: string): boolean {
  try {
    const u = new URL(raw);
    return u.protocol === "https:" || u.hostname === "localhost" || u.hostname === "127.0.0.1";
  } catch {
    return false;
  }
}

/**
 * Validates runtime environment configuration without ever returning or logging secret values.
 */
export function validateEnv(options?: { strictProduction?: boolean }): EnvValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const isProd = options?.strictProduction ?? process.env.NODE_ENV === "production";
  const dbModeEnv = (process.env.DB_MODE || "auto").toLowerCase();

  const hasMysqlCore = Boolean(
    process.env.MYSQL_HOST && process.env.MYSQL_DATABASE && process.env.MYSQL_USER
  );
  const effectiveMode: "mysql" | "file" =
    dbModeEnv === "file" ? "file" : dbModeEnv === "mysql" || hasMysqlCore ? "mysql" : "file";

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://dhiraj.blog";
  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "https://dhiraj.app";
  if (!isValidHttpsOrLocalUrl(siteUrl)) {
    errors.push("NEXT_PUBLIC_SITE_URL must be a valid HTTPS URL (or localhost).");
  }
  if (!isValidHttpsOrLocalUrl(appUrl)) {
    errors.push("NEXT_PUBLIC_APP_URL must be a valid HTTPS URL (or localhost).");
  }

  if (isProd) {
    const sessionSecret = process.env.SESSION_SECRET?.trim() || "";
    if (sessionSecret.length < 32) {
      errors.push("SESSION_SECRET must be set and at least 32 characters long in production.");
    }
    const cronSecret = process.env.CRON_SECRET?.trim() || "";
    if (cronSecret.length < 16) {
      warnings.push(
        "CRON_SECRET is unset or shorter than 16 chars; /api/cron/process will return 503."
      );
    }
    if (effectiveMode === "file") {
      warnings.push(
        "DB_MODE resolved to local file fallback in production. Configure MYSQL_* and DB_MODE=mysql for durable Hostinger storage."
      );
    }
    if (!process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim()) {
      warnings.push(
        "NEXT_PUBLIC_CONTACT_EMAIL is unset; /contact will fall back to author website."
      );
    }
  }

  if (effectiveMode === "mysql") {
    for (const key of ["MYSQL_HOST", "MYSQL_DATABASE", "MYSQL_USER"]) {
      if (!process.env[key]?.trim()) errors.push(`${key} is required when DB_MODE=mysql.`);
    }
    if (isProd && !process.env.MYSQL_PASSWORD) {
      errors.push("MYSQL_PASSWORD is required in production when using MySQL.");
    }
    const port = Number(process.env.MYSQL_PORT || "3306");
    if (!Number.isInteger(port) || port < 1 || port > 65535) {
      errors.push("MYSQL_PORT must be a valid TCP port (1–65535).");
    }
  }

  const dailyBudget = Number(process.env.GEMINI_DAILY_TOKEN_BUDGET || "100000");
  if (!Number.isFinite(dailyBudget) || dailyBudget < 0) {
    errors.push("GEMINI_DAILY_TOKEN_BUDGET must be a non-negative number.");
  }

  if (!process.env.GEMINI_API_KEY?.trim()) {
    warnings.push("GEMINI_API_KEY is unset; AI draft generation will run in safe dry-run mode.");
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    mode: effectiveMode,
  };
}
