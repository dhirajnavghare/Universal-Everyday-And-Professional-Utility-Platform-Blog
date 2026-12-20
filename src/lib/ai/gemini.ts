import type { BlogRepository } from "@/lib/repository/types";
import { redactSecret } from "@/lib/security";
import { newId, nowIso, roundTo } from "@/lib/utils";
import { COPYRIGHT_SAFE_SYSTEM_PROMPT } from "./prompts";

export interface GeminiConfig {
  apiKey: string | undefined;
  model: string;
  dailyTokenBudget: number;
  maxArticleTokens: number;
  inputCostPer1mUsd: number;
  outputCostPer1mUsd: number;
  paused: boolean;
}

export interface GeminiGenerateResult {
  ok: boolean;
  status: "success" | "rate_limited" | "error" | "budget_blocked" | "paused" | "dry_run";
  text: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  model: string;
  errorMessage?: string;
}

export async function loadGeminiConfig(repo: BlogRepository): Promise<GeminiConfig> {
  const settings = await repo.listSystemSettings();
  const map = new Map(settings.map((s) => [s.key, s.value]));

  const pausedSetting = map.get("ai_paused");
  const paused = process.env.GEMINI_PAUSED === "true" || pausedSetting === "true";

  return {
    apiKey: process.env.GEMINI_API_KEY?.trim() || undefined,
    model: map.get("gemini_model") || process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    dailyTokenBudget: Number(
      map.get("daily_token_budget") || process.env.GEMINI_DAILY_TOKEN_BUDGET || "100000"
    ),
    maxArticleTokens: Number(
      map.get("max_article_tokens") || process.env.GEMINI_MAX_ARTICLE_TOKENS || "16000"
    ),
    inputCostPer1mUsd: Number(
      map.get("input_cost_per_1m_usd") || process.env.GEMINI_INPUT_COST_PER_1M_USD || "0.25"
    ),
    outputCostPer1mUsd: Number(
      map.get("output_cost_per_1m_usd") || process.env.GEMINI_OUTPUT_COST_PER_1M_USD || "1.50"
    ),
    paused,
  };
}

function estimateCostUsd(
  promptTokens: number,
  completionTokens: number,
  config: GeminiConfig
): number {
  const inputCost = (promptTokens / 1_000_000) * config.inputCostPer1mUsd;
  const outputCost = (completionTokens / 1_000_000) * config.outputCostPer1mUsd;
  return roundTo(inputCost + outputCost, 6);
}

function startOfUtcDayIso(): string {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  return d.toISOString();
}

export async function generateWithGemini(
  repo: BlogRepository,
  input: {
    prompt: string;
    purpose: string;
    jobId?: string | null;
    articleId?: string | null;
    systemPrompt?: string;
    maxOutputTokens?: number;
    responseJson?: boolean;
    fetchImpl?: typeof fetch;
    maxRetries?: number;
    baseBackoffMs?: number;
  }
): Promise<GeminiGenerateResult> {
  const config = await loadGeminiConfig(repo);
  const started = Date.now();
  const fetchFn = input.fetchImpl ?? fetch;

  const logResult = async (res: GeminiGenerateResult) => {
    await repo.createAiLog({
      id: newId("ailog"),
      jobId: input.jobId ?? null,
      articleId: input.articleId ?? null,
      provider: "gemini",
      model: config.model,
      purpose: input.purpose,
      promptTokens: res.promptTokens,
      completionTokens: res.completionTokens,
      totalTokens: res.totalTokens,
      estimatedCostUsd: res.estimatedCostUsd,
      status: res.status,
      errorMessage: res.errorMessage ?? null,
      durationMs: Date.now() - started,
      createdAt: nowIso(),
    });
    return res;
  };

  if (config.paused) {
    return logResult({
      ok: false,
      status: "paused",
      text: "",
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      model: config.model,
      errorMessage: "AI generation is currently paused by system setting.",
    });
  }

  const usedToday = await repo.getAiTokensUsedSince(startOfUtcDayIso());
  if (usedToday >= config.dailyTokenBudget) {
    return logResult({
      ok: false,
      status: "budget_blocked",
      text: "",
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      model: config.model,
      errorMessage: `Daily token budget reached (${usedToday}/${config.dailyTokenBudget} tokens).`,
    });
  }

  if (!config.apiKey) {
    return logResult({
      ok: false,
      status: "dry_run",
      text: "",
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      model: config.model,
      errorMessage:
        "GEMINI_API_KEY is not configured on the server. Set it in environment variables to enable live draft generation.",
    });
  }

  const remainingDaily = Math.max(0, config.dailyTokenBudget - usedToday);
  const maxOut = Math.min(input.maxOutputTokens ?? 4096, config.maxArticleTokens, remainingDaily);
  if (maxOut < 256) {
    return logResult({
      ok: false,
      status: "budget_blocked",
      text: "",
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      model: config.model,
      errorMessage: `Insufficient remaining daily token budget (${remainingDaily} tokens left).`,
    });
  }

  if (!/^[a-z0-9][a-z0-9._-]{1,64}$/i.test(config.model)) {
    return logResult({
      ok: false,
      status: "error",
      text: "",
      promptTokens: 0,
      completionTokens: 0,
      totalTokens: 0,
      estimatedCostUsd: 0,
      model: config.model,
      errorMessage: "Configured Gemini model name contains invalid characters.",
    });
  }

  // Send API key strictly in the x-goog-api-key header (never in URL query string logs)
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    config.model
  )}:generateContent`;

  const payload = {
    system_instruction: {
      parts: [{ text: input.systemPrompt ?? COPYRIGHT_SAFE_SYSTEM_PROMPT }],
    },
    contents: [
      {
        role: "user",
        parts: [{ text: input.prompt }],
      },
    ],
    generationConfig: {
      temperature: 0.4,
      maxOutputTokens: maxOut,
      ...(input.responseJson ? { responseMimeType: "application/json" } : {}),
    },
  };

  const maxRetries = input.maxRetries ?? 2;
  const baseBackoffMs = input.baseBackoffMs ?? 500;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      const response = await fetchFn(endpoint, {
        method: "POST",
        redirect: "error",
        signal: AbortSignal.timeout(30_000),
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config.apiKey,
        },
        body: JSON.stringify(payload),
      });

      if (response.status === 429) {
        if (attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, baseBackoffMs * Math.pow(2, attempt)));
          continue;
        }
        return logResult({
          ok: false,
          status: "rate_limited",
          text: "",
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          estimatedCostUsd: 0,
          model: config.model,
          errorMessage: "Gemini API rate limit (HTTP 429) exceeded after retries.",
        });
      }

      if (!response.ok) {
        const errBody = await response.text().catch(() => "");
        const sanitized = redactSecret(errBody, config.apiKey).slice(0, 300);
        if (response.status >= 500 && attempt < maxRetries) {
          await new Promise((r) => setTimeout(r, baseBackoffMs * Math.pow(2, attempt)));
          continue;
        }
        return logResult({
          ok: false,
          status: "error",
          text: "",
          promptTokens: 0,
          completionTokens: 0,
          totalTokens: 0,
          estimatedCostUsd: 0,
          model: config.model,
          errorMessage: `Gemini API HTTP ${response.status}: ${sanitized}`,
        });
      }

      const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        usageMetadata?: {
          promptTokenCount?: number;
          candidatesTokenCount?: number;
          totalTokenCount?: number;
        };
      };

      const text =
        data.candidates?.[0]?.content?.parts
          ?.map((p) => p.text ?? "")
          .join("")
          .trim() ?? "";

      const promptTokens = data.usageMetadata?.promptTokenCount ?? 0;
      const completionTokens = data.usageMetadata?.candidatesTokenCount ?? 0;
      const totalTokens = data.usageMetadata?.totalTokenCount ?? promptTokens + completionTokens;
      const estimatedCostUsd = estimateCostUsd(promptTokens, completionTokens, config);

      if (!text) {
        return logResult({
          ok: false,
          status: "error",
          text: "",
          promptTokens,
          completionTokens,
          totalTokens,
          estimatedCostUsd,
          model: config.model,
          errorMessage: "Gemini API returned an empty response.",
        });
      }

      return logResult({
        ok: true,
        status: "success",
        text,
        promptTokens,
        completionTokens,
        totalTokens,
        estimatedCostUsd,
        model: config.model,
      });
    } catch (err) {
      if (attempt < maxRetries) {
        await new Promise((r) => setTimeout(r, baseBackoffMs * Math.pow(2, attempt)));
        continue;
      }
      const safeMsg = redactSecret((err as Error).message, config.apiKey);
      return logResult({
        ok: false,
        status: "error",
        text: "",
        promptTokens: 0,
        completionTokens: 0,
        totalTokens: 0,
        estimatedCostUsd: 0,
        model: config.model,
        errorMessage: `Network error calling Gemini API: ${safeMsg}`,
      });
    }
  }

  return logResult({
    ok: false,
    status: "error",
    text: "",
    promptTokens: 0,
    completionTokens: 0,
    totalTokens: 0,
    estimatedCostUsd: 0,
    model: config.model,
    errorMessage: "Unexpected Gemini retry exhaustion.",
  });
}
