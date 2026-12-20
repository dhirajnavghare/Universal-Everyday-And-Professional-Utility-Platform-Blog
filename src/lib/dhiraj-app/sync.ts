import type { BlogRepository } from "@/lib/repository/types";
import { isSameOriginUrl, validateSafeExternalUrl } from "@/lib/security";
import type { SyncDiffSummary, ToolCategoryRecord, ToolRecord } from "@/lib/types";
import { newId, nowIso } from "@/lib/utils";
import { loadVerifiedSnapshot } from "./snapshot";

const MAX_SYNC_RESPONSE_BYTES = 2 * 1024 * 1024; // 2 MB cap

interface LlmsParsedResult {
  categories: ToolCategoryRecord[];
  tools: Array<{
    slug: string;
    name: string;
    url: string;
    categorySlug: string;
    description: string;
  }>;
}

/**
 * Parses the official machine-readable `https://dhiraj.app/llms.txt` directory.
 * Never scrapes HTML pages or circumvents access controls.
 */
export function parseLlmsTxtCatalogue(
  text: string,
  expectedBaseUrl = "https://dhiraj.app"
): LlmsParsedResult {
  const base = expectedBaseUrl.replace(/\/+$/, "");
  const lines = text.split(/\r?\n/);
  const categories: ToolCategoryRecord[] = [];
  const toolsBySlug = new Map<
    string,
    { slug: string; name: string; url: string; categorySlug: string; description: string }
  >();

  let currentCatSlug: string | null = null;
  let inToolsSection = false;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (/^##\s+Tools by Category/i.test(line)) {
      inToolsSection = true;
      continue;
    }
    if (inToolsSection && line.startsWith("## ") && !line.startsWith("### ")) {
      inToolsSection = false;
      continue;
    }
    if (!inToolsSection) continue;

    const catMatch = /^###\s+(.+?)\s+\((https?:\/\/[^\s)]+\/categories\/([a-z0-9-]+))\)\s*$/i.exec(
      line
    );
    if (catMatch) {
      const catName = catMatch[1]!.trim();
      const catUrl = catMatch[2]!.trim();
      const catSlug = catMatch[3]!.trim().toLowerCase();
      currentCatSlug = catSlug;
      if (!categories.some((c) => c.slug === catSlug)) {
        categories.push({
          slug: catSlug,
          name: catName,
          shortName: catName.split(" ")[0] || catName,
          description: `Official Dhiraj.app category: ${catName}`,
          url: isSameOriginUrl(catUrl, base) ? catUrl : `${base}/categories/${catSlug}`,
          sortOrder: categories.length + 1,
        });
      }
      continue;
    }

    const toolMatch =
      /^-\s+\[([^\]]+)\]\((https?:\/\/[^\s)]+\/tools\/([a-z0-9-]+))\):\s*(.+)$/i.exec(line);
    if (toolMatch && currentCatSlug) {
      const name = toolMatch[1]!.trim();
      const url = toolMatch[2]!.trim();
      const slug = toolMatch[3]!.trim().toLowerCase();
      const description = toolMatch[4]!.trim();
      if (!toolsBySlug.has(slug)) {
        toolsBySlug.set(slug, {
          slug,
          name,
          url: isSameOriginUrl(url, base) ? url : `${base}/tools/${slug}`,
          categorySlug: currentCatSlug,
          description,
        });
      }
    }
  }

  return { categories, tools: [...toolsBySlug.values()] };
}

interface McpCategoryRow {
  slug: string;
  name: string;
  description: string;
  toolCount: number;
  url: string;
}

async function readBoundedText(res: Response, maxBytes: number): Promise<string> {
  const len = Number(res.headers.get("content-length") || "0");
  if (Number.isFinite(len) && len > maxBytes) {
    throw new Error(`Sync response exceeded ${maxBytes} bytes limit.`);
  }
  const text = await res.text();
  if (Buffer.byteLength(text, "utf8") > maxBytes) {
    throw new Error(`Sync response exceeded ${maxBytes} bytes limit.`);
  }
  return text;
}

async function fetchViaMcp(mcpUrl: string, timeoutMs = 8000): Promise<McpCategoryRow[]> {
  const check = validateSafeExternalUrl(mcpUrl);
  if (!check.ok || !check.url) {
    throw new Error(check.error || "Unsafe MCP URL rejected.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(check.url.toString(), {
      method: "POST",
      redirect: "error",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "tools/call",
        params: { name: "list_categories", arguments: {} },
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`MCP endpoint returned HTTP ${res.status}`);
    const bodyText = await readBoundedText(res, MAX_SYNC_RESPONSE_BYTES);
    const data = JSON.parse(bodyText) as {
      result?: { content?: Array<{ text?: string }> };
      error?: { message?: string };
    };
    if (data.error) throw new Error(data.error.message || "MCP RPC error");
    const text = data.result?.content?.[0]?.text;
    if (!text) throw new Error("Empty MCP response");
    const parsed = JSON.parse(text) as { categories?: McpCategoryRow[] };
    return Array.isArray(parsed.categories) ? parsed.categories : [];
  } finally {
    clearTimeout(timer);
  }
}

async function fetchLlmsTxt(llmsUrl: string, timeoutMs = 8000): Promise<string> {
  const check = validateSafeExternalUrl(llmsUrl);
  if (!check.ok || !check.url) {
    throw new Error(check.error || "Unsafe llms.txt URL rejected.");
  }
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(check.url.toString(), {
      method: "GET",
      redirect: "error",
      headers: { Accept: "text/plain" },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`llms.txt returned HTTP ${res.status}`);
    return await readBoundedText(res, MAX_SYNC_RESPONSE_BYTES);
  } finally {
    clearTimeout(timer);
  }
}

export async function syncDhirajAppCatalogue(
  repo: BlogRepository,
  options?: { mode?: "remote" | "snapshot"; mcpUrl?: string; llmsUrl?: string }
): Promise<SyncDiffSummary> {
  const mode = options?.mode ?? "remote";
  const timestamp = nowIso();
  const warnings: string[] = [];

  const existingTools = await repo.listTools();
  const existingBySlug = new Map(existingTools.map((t) => [t.slug, t]));

  const mcpUrl =
    options?.mcpUrl ||
    (await repo.getSystemSetting("dhiraj_app_mcp_url")) ||
    process.env.DHIRAJ_APP_MCP_URL ||
    "https://dhiraj.app/api/mcp";
  const llmsUrl =
    options?.llmsUrl ||
    (await repo.getSystemSetting("dhiraj_app_llms_url")) ||
    process.env.DHIRAJ_APP_LLMS_URL ||
    "https://dhiraj.app/llms.txt";
  const baseUrl = (process.env.DHIRAJ_APP_BASE_URL || "https://dhiraj.app").replace(/\/+$/, "");

  let incomingCategories: ToolCategoryRecord[] = [];
  let incomingTools: ToolRecord[] = [];
  let source: SyncDiffSummary["source"] = "snapshot";

  if (mode === "remote") {
    try {
      const [llmsText, mcpCats] = await Promise.all([
        fetchLlmsTxt(llmsUrl),
        fetchViaMcp(mcpUrl).catch((err) => {
          warnings.push(
            `MCP metadata check unavailable (${(err as Error).message}); used llms.txt only.`
          );
          return [] as McpCategoryRow[];
        }),
      ]);
      const parsed = parseLlmsTxtCatalogue(llmsText, baseUrl);
      if (parsed.tools.length === 0) {
        throw new Error("llms.txt parsed zero tools; refusing to wipe catalogue.");
      }
      source = mcpCats.length > 0 ? "mcp" : "llms_txt";
      const mcpCatMap = new Map(mcpCats.map((c) => [c.slug, c]));
      incomingCategories = parsed.categories.map((c, idx) => {
        const enriched = mcpCatMap.get(c.slug);
        return {
          ...c,
          description: enriched?.description || c.description,
          sortOrder: idx + 1,
        };
      });

      const snapshotMap = new Map(loadVerifiedSnapshot().tools.map((t) => [t.slug, t]));
      incomingTools = parsed.tools.map((pt) => {
        const prev = existingBySlug.get(pt.slug);
        const snap = snapshotMap.get(pt.slug);
        return {
          id: prev?.id ?? newId("tool"),
          slug: pt.slug,
          name: pt.name,
          url: pt.url,
          categorySlug: pt.categorySlug,
          secondaryCategories: prev?.secondaryCategories ?? snap?.secondaryCategories ?? [],
          description: pt.description,
          mainFunctionality: pt.description,
          inputsOutputs: prev?.inputsOutputs ?? snap?.inputsOutputs ?? { inputs: [], outputs: [] },
          keywords: prev?.keywords ?? snap?.keywords ?? [],
          relatedSlugs: prev?.relatedSlugs ?? snap?.relatedSlugs ?? [],
          supportedLanguages: prev?.supportedLanguages ?? ["en"],
          educationalTopics: prev?.educationalTopics ?? snap?.educationalTopics ?? [],
          privacyNote: prev?.privacyNote ?? snap?.privacyNote ?? null,
          disclaimer: prev?.disclaimer ?? snap?.disclaimer ?? null,
          availabilityStatus: "active",
          lastVerifiedAt: timestamp,
          sourceMethod: source,
          updatedAt: timestamp,
        };
      });
    } catch (err) {
      warnings.push(
        `Remote sync failed (${(err as Error).message}). No existing tools were marked unavailable.`
      );
      return {
        source: "llms_txt",
        totalFetched: 0,
        addedSlugs: [],
        updatedSlugs: [],
        unavailableSlugs: [],
        categoriesSynced: 0,
        verifiedAt: timestamp,
        warnings,
      };
    }
  } else {
    const snap = loadVerifiedSnapshot();
    incomingCategories = snap.categories;
    incomingTools = snap.tools.map((t) => ({
      ...t,
      id: existingBySlug.get(t.slug)?.id ?? t.id,
      lastVerifiedAt: timestamp,
      updatedAt: timestamp,
    }));
    source = "snapshot";
  }

  const addedSlugs: string[] = [];
  const updatedSlugs: string[] = [];
  const incomingSlugs = new Set(incomingTools.map((t) => t.slug));

  for (const t of incomingTools) {
    const prev = existingBySlug.get(t.slug);
    if (!prev) {
      addedSlugs.push(t.slug);
    } else if (
      prev.name !== t.name ||
      prev.description !== t.description ||
      prev.categorySlug !== t.categorySlug ||
      prev.url !== t.url ||
      prev.availabilityStatus !== t.availabilityStatus
    ) {
      updatedSlugs.push(t.slug);
    }
  }

  const unavailableSlugs = existingTools
    .filter((t) => t.availabilityStatus === "active" && !incomingSlugs.has(t.slug))
    .map((t) => t.slug);

  await repo.upsertToolCategories(incomingCategories);
  await repo.upsertTools(incomingTools);
  if (unavailableSlugs.length > 0) {
    await repo.markToolsUnavailable(unavailableSlugs, timestamp);
  }

  return {
    source,
    totalFetched: incomingTools.length,
    addedSlugs,
    updatedSlugs,
    unavailableSlugs,
    categoriesSynced: incomingCategories.length,
    verifiedAt: timestamp,
    warnings,
  };
}
