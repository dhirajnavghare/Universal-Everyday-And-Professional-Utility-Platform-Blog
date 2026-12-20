import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { validateContentEcosystem } from "@/lib/content/validator";
import { loadVerifiedSnapshot } from "@/lib/dhiraj-app/snapshot";
import { ALL_SEED_GUIDES } from "@/lib/seed-data/all-guides";

describe("85-tool content ecosystem integrity", () => {
  it("covers 100% of verified active Dhiraj.app tools and all 9 category guides with zero errors", () => {
    const snap = loadVerifiedSnapshot();
    const summary = validateContentEcosystem({
      guides: ALL_SEED_GUIDES,
      tools: snap.tools,
      toolCategories: snap.categories,
    });

    expect(summary.totalActiveTools).toBe(85);
    expect(summary.coveredToolsCount).toBe(85);
    expect(summary.coveragePercent).toBe(100);
    expect(summary.uncoveredToolSlugs).toEqual([]);
    expect(summary.totalToolCategories).toBe(9);
    expect(summary.coveredCategoriesCount).toBe(9);
    expect(summary.missingCategoryGuideSlugs).toEqual([]);
    expect(summary.mathChecksTotal).toBeGreaterThan(0);
    expect(summary.mathChecksPassed).toBe(summary.mathChecksTotal);
    expect(summary.codeChecksTotal).toBeGreaterThan(0);
    expect(summary.codeChecksPassed).toBe(summary.codeChecksTotal);
    expect(summary.warningCount).toBe(0);
    expect(summary.errorCount).toBe(0);
    expect(summary.passed).toBe(true);
  });

  it("keeps data/tool-guide-map.json synchronized with all 85 verified tools", () => {
    const mapPath = path.join(process.cwd(), "data", "tool-guide-map.json");
    expect(fs.existsSync(mapPath)).toBe(true);
    const data = JSON.parse(fs.readFileSync(mapPath, "utf8")) as {
      sourceCatalogueTools: number;
      coveredTools: number;
      coveragePercent: number;
      mappings: Array<{ toolSlug: string; guideUrl: string; categoryGuidePath: string | null }>;
    };
    expect(data.sourceCatalogueTools).toBe(85);
    expect(data.coveredTools).toBe(85);
    expect(data.coveragePercent).toBe(100);
    expect(data.mappings).toHaveLength(85);
    expect(new Set(data.mappings.map((m) => m.toolSlug)).size).toBe(85);
    expect(data.mappings.every((m) => m.guideUrl.startsWith("https://dhiraj.blog/"))).toBe(true);
    expect(data.mappings.every((m) => Boolean(m.categoryGuidePath))).toBe(true);
  });
});
