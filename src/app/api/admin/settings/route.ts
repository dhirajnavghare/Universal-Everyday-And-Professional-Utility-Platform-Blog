import { NextResponse } from "next/server";
import { z } from "zod";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { requireApiAdmin } from "@/lib/auth/session";
import { getReadyRepository } from "@/lib/repository";
import { readBoundedJson, validateSafeExternalUrl } from "@/lib/security";
import { nowIso } from "@/lib/utils";

const settingUpdateSchema = z.object({
  updates: z
    .array(
      z.object({
        key: z.string().min(2).max(100),
        value: z.string().max(1000),
      })
    )
    .max(30),
});

const ALLOWED_SETTING_KEYS = new Set([
  "ai_paused",
  "gemini_model",
  "daily_token_budget",
  "max_article_tokens",
  "input_cost_per_1m_usd",
  "output_cost_per_1m_usd",
  "auto_publish_enabled",
  "auto_publish_allowed_types",
  "dhiraj_app_mcp_url",
  "dhiraj_app_llms_url",
  "multilingual_mr_enabled",
  "multilingual_hi_enabled",
  "min_originality_score",
  "min_word_count",
  "analytics_retention_days",
]);

function validateSettingValue(key: string, value: string): string | null {
  if (
    [
      "ai_paused",
      "auto_publish_enabled",
      "multilingual_mr_enabled",
      "multilingual_hi_enabled",
    ].includes(key)
  ) {
    return value === "true" || value === "false" ? null : `${key} must be "true" or "false".`;
  }
  if (key === "gemini_model") {
    return /^[a-z0-9][a-z0-9._-]{1,64}$/i.test(value) ? null : "Invalid gemini_model format.";
  }
  if (key === "dhiraj_app_mcp_url" || key === "dhiraj_app_llms_url") {
    const check = validateSafeExternalUrl(value);
    return check.ok ? null : `${key}: ${check.error}`;
  }
  if (key === "daily_token_budget") {
    const n = Number(value);
    return Number.isInteger(n) && n >= 0 && n <= 10_000_000
      ? null
      : "daily_token_budget out of range.";
  }
  if (key === "max_article_tokens") {
    const n = Number(value);
    return Number.isInteger(n) && n >= 256 && n <= 100_000
      ? null
      : "max_article_tokens out of range.";
  }
  if (key === "min_originality_score") {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 100 ? null : "min_originality_score must be 0–100.";
  }
  if (key === "min_word_count") {
    const n = Number(value);
    return Number.isInteger(n) && n >= 100 && n <= 10_000
      ? null
      : "min_word_count must be 100–10000.";
  }
  if (key === "analytics_retention_days") {
    const n = Number(value);
    return Number.isInteger(n) && n >= 30 && n <= 730
      ? null
      : "analytics_retention_days must be 30–730.";
  }
  if (key === "input_cost_per_1m_usd" || key === "output_cost_per_1m_usd") {
    const n = Number(value);
    return Number.isFinite(n) && n >= 0 && n <= 500 ? null : `${key} out of range.`;
  }
  if (key === "auto_publish_allowed_types") {
    try {
      const arr: unknown = JSON.parse(value);
      return Array.isArray(arr) && arr.every((x) => typeof x === "string")
        ? null
        : "auto_publish_allowed_types must be a JSON string array.";
    } catch {
      return "auto_publish_allowed_types must be valid JSON.";
    }
  }
  return null;
}

export async function GET() {
  const auth = await requireApiAdmin("manage_settings");
  if ("error" in auth) return auth.error;
  const repo = await getReadyRepository();
  return NextResponse.json({ settings: await repo.listSystemSettings() });
}

export async function PATCH(req: Request) {
  const auth = await requireApiAdmin("manage_settings");
  if ("error" in auth) return auth.error;
  const csrf = verifySameOriginAndCsrf(req, auth.session);
  if (!csrf.ok) return NextResponse.json({ error: csrf.error }, { status: 403 });

  const bounded = await readBoundedJson(req, 16 * 1024);
  if (!bounded.ok) return bounded.response;
  const parsed = settingUpdateSchema.safeParse(bounded.data);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid settings payload." }, { status: 400 });
  }

  for (const item of parsed.data.updates) {
    if (!ALLOWED_SETTING_KEYS.has(item.key)) continue;
    const err = validateSettingValue(item.key, item.value);
    if (err) {
      return NextResponse.json({ error: err }, { status: 400 });
    }
  }

  const repo = await getReadyRepository();
  const existing = new Map((await repo.listSystemSettings()).map((s) => [s.key, s]));
  const ts = nowIso();

  for (const item of parsed.data.updates) {
    if (!ALLOWED_SETTING_KEYS.has(item.key)) continue;
    await repo.upsertSystemSetting({
      key: item.key,
      value: item.value,
      description: existing.get(item.key)?.description ?? "",
      updatedBy: auth.session.user.email,
      updatedAt: ts,
    });
  }

  return NextResponse.json({ ok: true, settings: await repo.listSystemSettings() });
}
