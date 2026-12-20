import type { BlogRepository } from "@/lib/repository/types";
import type { ToolRecord, TopicClusterRecord, TopicRecord } from "@/lib/types";
import { sha256Hex } from "@/lib/auth/crypto";
import { newId, nowIso, slugify } from "@/lib/utils";

const TOOL_CATEGORY_TO_CONTENT_CATEGORY: Record<string, string> = {
  everyday: "everyday-productivity",
  productivity: "everyday-productivity",
  developer: "technology-explained",
  education: "education-and-learning",
  finance: "money-mathematics",
  documents: "digital-documents",
  writing: "everyday-productivity",
  lifestyle: "everyday-productivity",
  business: "money-mathematics",
};

const HIGH_IMPACT_CATEGORIES = new Set(["money-mathematics"]);

interface CandidateTopic {
  title: string;
  angle: string;
  targetQuestion: string;
  categorySlug: string;
  toolSlugs: string[];
  priority: number;
  rationale: string;
  isHighImpact: boolean;
}

function buildEvergreenCandidates(tool: ToolRecord): CandidateTopic[] {
  const cat = TOOL_CATEGORY_TO_CONTENT_CATEGORY[tool.categorySlug] ?? "everyday-productivity";
  const isHighImpact =
    HIGH_IMPACT_CATEGORIES.has(cat) ||
    /interest|salary|budget|profit|margin|break-even|tax|loan|emi/i.test(tool.slug);
  const candidates: CandidateTopic[] = [];

  // Core evergreen explainer
  candidates.push({
    title: `How ${tool.name} Works: Concepts, Formula & Examples`,
    angle: "foundational-explainer",
    targetQuestion: `What is ${tool.name} used for and how does the underlying logic work?`,
    categorySlug: cat,
    toolSlugs: [tool.slug, ...tool.relatedSlugs.slice(0, 2)],
    priority: tool.categorySlug === "developer" || tool.categorySlug === "finance" ? 72 : 60,
    rationale: `Evergreen companion guide linked directly to verified Dhiraj.app tool ${tool.url}.`,
    isHighImpact,
  });

  // Common mistakes / practical workflow angle
  candidates.push({
    title: `Common Mistakes to Avoid with ${tool.name}`,
    angle: "common-mistakes",
    targetQuestion: `What errors do people commonly make when using ${tool.name} concepts?`,
    categorySlug: cat,
    toolSlugs: [tool.slug],
    priority: 52,
    rationale: `Solves genuine user confusion around ${tool.name} inputs, edge cases, and interpretation.`,
    isHighImpact,
  });

  // Add curated domain-specific angles from verified tool metadata
  for (const hint of tool.educationalTopics) {
    candidates.push({
      title: hint,
      angle: `domain-guide-${slugify(hint).slice(0, 40)}`,
      targetQuestion: `${hint}?`,
      categorySlug: cat,
      toolSlugs: [tool.slug, ...tool.relatedSlugs.slice(0, 2)],
      priority: 68,
      rationale: `Directly derived from verified educational topic metadata for ${tool.name}.`,
      isHighImpact,
    });
  }

  return candidates;
}

export function buildTopicDedupeKey(title: string, primaryToolSlug: string | null): string {
  const normalizedTitle = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !["the", "and", "for", "with", "how", "what", "why"].includes(w))
    .sort()
    .join(" ");
  return sha256Hex(`${primaryToolSlug ?? "none"}::${normalizedTitle}`);
}

export function titleTokenJaccard(a: string, b: string): number {
  const toSet = (s: string) =>
    new Set(
      s
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .split(/\s+/)
        .filter((w) => w.length > 2 && !["the", "and", "for", "with", "how", "what"].includes(w))
    );
  const setA = toSet(a);
  const setB = toSet(b);
  if (setA.size === 0 || setB.size === 0) return 0;
  let inter = 0;
  for (const w of setA) if (setB.has(w)) inter++;
  const union = setA.size + setB.size - inter;
  return union === 0 ? 0 : inter / union;
}

export interface DiscoveryResult {
  clustersCreated: number;
  topicsCreated: number;
  duplicatesSkipped: number;
  sampleTopics: TopicRecord[];
}

export async function discoverTopicsFromTools(
  repo: BlogRepository,
  options?: { limit?: number; toolSlug?: string }
): Promise<DiscoveryResult> {
  const maxNew = options?.limit ?? 20;
  const tools = (await repo.listTools({ status: "active" })).filter((t) =>
    options?.toolSlug ? t.slug === options.toolSlug : true
  );
  const [existingTopics, existingArticles, existingClusters] = await Promise.all([
    repo.listTopics(),
    repo.listArticles(),
    repo.listTopicClusters(),
  ]);

  const knownTitles = [
    ...existingTopics.map((t) => t.title),
    ...existingArticles.map((a) => a.title),
  ];
  const knownDedupeKeys = new Set(existingTopics.map((t) => t.dedupeKey));
  const clusterByTool = new Map<string, TopicClusterRecord>();
  for (const c of existingClusters) {
    if (c.primaryToolSlug) clusterByTool.set(c.primaryToolSlug, c);
  }

  let clustersCreated = 0;
  let topicsCreated = 0;
  let duplicatesSkipped = 0;
  const sampleTopics: TopicRecord[] = [];
  const ts = nowIso();

  for (const tool of tools) {
    if (topicsCreated >= maxNew) break;

    let cluster = clusterByTool.get(tool.slug);
    if (!cluster) {
      const cat = TOOL_CATEGORY_TO_CONTENT_CATEGORY[tool.categorySlug] ?? "everyday-productivity";
      const clusterSlug = `${tool.slug}-cluster`;
      cluster = await repo.upsertTopicCluster({
        id: newId("cluster"),
        slug: clusterSlug,
        title: `${tool.name} Knowledge Cluster`,
        description: `Evergreen guides explaining the concepts, calculations, and best practices behind ${tool.name} on Dhiraj.app.`,
        categorySlug: cat,
        primaryToolSlug: tool.slug,
        pillarArticleSlug:
          existingArticles.find((a) => a.primaryToolSlug === tool.slug)?.slug ?? null,
        locale: "en",
        createdAt: ts,
        updatedAt: ts,
      });
      clusterByTool.set(tool.slug, cluster);
      clustersCreated++;
    }

    const candidates = buildEvergreenCandidates(tool);
    for (const cand of candidates) {
      if (topicsCreated >= maxNew) break;

      const dedupeKey = buildTopicDedupeKey(cand.title, tool.slug);
      if (knownDedupeKeys.has(dedupeKey)) {
        duplicatesSkipped++;
        continue;
      }

      const tooSimilar = knownTitles.some((kt) => titleTokenJaccard(kt, cand.title) >= 0.72);
      if (tooSimilar) {
        duplicatesSkipped++;
        continue;
      }

      const topicSlug = `${slugify(cand.title).slice(0, 90)}-${dedupeKey.slice(0, 6)}`;
      const topic: TopicRecord = {
        id: newId("topic"),
        slug: topicSlug,
        title: cand.title,
        angle: cand.angle,
        targetQuestion: cand.targetQuestion,
        categorySlug: cand.categorySlug,
        clusterId: cluster.id,
        toolSlugs: Array.from(new Set(cand.toolSlugs)),
        locale: "en",
        priority: cand.priority,
        status: "idea",
        rationale: cand.rationale,
        dedupeKey,
        isHighImpact: cand.isHighImpact,
        adminNotes: null,
        createdAt: ts,
        updatedAt: ts,
      };

      try {
        await repo.createTopic(topic);
        knownDedupeKeys.add(dedupeKey);
        knownTitles.push(topic.title);
        sampleTopics.push(topic);
        topicsCreated++;
      } catch {
        duplicatesSkipped++;
      }
    }
  }

  return { clustersCreated, topicsCreated, duplicatesSkipped, sampleTopics };
}
