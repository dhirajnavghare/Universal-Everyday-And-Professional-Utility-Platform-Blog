import { describe, expect, it } from "vitest";
import { loadVerifiedSnapshot } from "@/lib/dhiraj-app/snapshot";
import { parseLlmsTxtCatalogue } from "@/lib/dhiraj-app/sync";
import { SEED_GUIDES_PART_1 } from "@/lib/seed-data/guides-part1";
import { SEED_GUIDES_PART_2 } from "@/lib/seed-data/guides-part2";
import { runCalculationChecks } from "@/lib/verification/calculators";
import { runCodeChecks } from "@/lib/verification/code-validator";

describe("Verified Dhiraj.app Catalogue & Seed Guide Integrity", () => {
  const snap = loadVerifiedSnapshot();
  const toolSlugs = new Set(snap.tools.map((t) => t.slug));
  const allGuides = [...SEED_GUIDES_PART_1, ...SEED_GUIDES_PART_2];

  it("loads exactly 85 verified active tools across 9 categories", () => {
    expect(snap.categories).toHaveLength(9);
    expect(snap.tools).toHaveLength(85);
    expect(toolSlugs.has("json-formatter")).toBe(true);
    expect(toolSlugs.has("emi-calculator")).toBe(false); // verified NOT yet live on Dhiraj.app
  });

  it("never references fabricated or unverified Dhiraj.app tool URLs inside any seed guide", () => {
    for (const guide of allGuides) {
      if (guide.primaryToolSlug) {
        expect(
          toolSlugs.has(guide.primaryToolSlug),
          `${guide.slug}: ${guide.primaryToolSlug}`
        ).toBe(true);
      }
      for (const s of guide.toolSlugs) {
        expect(toolSlugs.has(s), `${guide.slug} toolSlug ${s}`).toBe(true);
      }
      const matches = [
        ...guide.contentMarkdown.matchAll(/https:\/\/dhiraj\.app\/tools\/([a-z0-9-]+)/g),
      ];
      for (const m of matches) {
        expect(toolSlugs.has(m[1]!), `${guide.slug} inline link ${m[0]}`).toBe(true);
      }
    }
  });

  it("passes 100% of programmatic calculation and code verification checks on all seed guides", () => {
    for (const guide of allGuides) {
      const mathResults = runCalculationChecks(guide.calculationChecks);
      for (const r of mathResults) {
        expect(r.passed, `${guide.slug} math "${r.label}": ${r.details}`).toBe(true);
      }
      const codeResults = runCodeChecks(guide.codeChecks);
      for (const r of codeResults) {
        expect(r.passed, `${guide.slug} code "${r.label}": ${r.details}`).toBe(true);
      }
    }
  });

  it("parses official Dhiraj.app llms.txt format without HTML scraping", () => {
    const sample = `# Free Utility Tools\n\n## Tools by Category\n\n### Everyday (https://dhiraj.app/categories/everyday)\n\n- [Percentage Calculator](https://dhiraj.app/tools/percentage-calculator): Find X% of Y.\n- [Unit Converter](https://dhiraj.app/tools/unit-converter): Convert units.\n\n## Footer`;
    const parsed = parseLlmsTxtCatalogue(sample);
    expect(parsed.categories).toHaveLength(1);
    expect(parsed.tools).toHaveLength(2);
    expect(parsed.tools[0]?.slug).toBe("percentage-calculator");
  });
});
