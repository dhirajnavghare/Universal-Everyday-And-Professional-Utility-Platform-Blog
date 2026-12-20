import fs from "node:fs";
import path from "node:path";
import { validateContentEcosystem } from "@/lib/content/validator";
import { loadVerifiedSnapshot } from "@/lib/dhiraj-app/snapshot";
import { ALL_SEED_GUIDES } from "@/lib/seed-data/all-guides";

const writeMap = process.argv.includes("--write-map");
const snapshot = loadVerifiedSnapshot();
const summary = validateContentEcosystem({
  guides: ALL_SEED_GUIDES,
  tools: snapshot.tools,
  toolCategories: snapshot.categories,
});

if (writeMap) {
  const outPath = path.join(process.cwd(), "data", "tool-guide-map.json");
  const payload = {
    generatedAt: new Date().toISOString(),
    sourceCatalogueTools: summary.totalActiveTools,
    coveredTools: summary.coveredToolsCount,
    coveragePercent: summary.coveragePercent,
    categoryGuides: summary.coveredCategoriesCount,
    mappings: summary.toolGuideMap,
  };
  fs.writeFileSync(outPath, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(`Wrote ${summary.toolGuideMap.length} mappings to ${outPath}`);
}

console.log("=== Dhiraj.blog Content Ecosystem Integrity Report ===");
console.log(
  `Tool Coverage:     ${summary.coveredToolsCount}/${summary.totalActiveTools} (${summary.coveragePercent}%)`
);
console.log(`Category Guides:   ${summary.coveredCategoriesCount}/${summary.totalToolCategories}`);
console.log(
  `Total Guides:      ${summary.totalGuides} (${summary.publishedGuides} published, ${summary.draftGuides} draft)`
);
console.log(
  `Breakdown:         ${summary.dedicatedToolGuides} dedicated tool, ${summary.categoryGuides} category, ${summary.supportingGuides} supporting`
);
console.log(`Math Verification: ${summary.mathChecksPassed}/${summary.mathChecksTotal} passed`);
console.log(`Code Verification: ${summary.codeChecksPassed}/${summary.codeChecksTotal} passed`);
console.log(`Total Words:       ${summary.totalWordCount.toLocaleString("en-IN")}`);
console.log(`Errors:            ${summary.errorCount}`);
console.log(`Warnings:          ${summary.warningCount}`);

if (summary.issues.length > 0) {
  console.log("\nIssues:");
  for (const issue of summary.issues.slice(0, 60)) {
    const scope = issue.articleSlug ?? issue.toolSlug ?? "ecosystem";
    console.log(`  [${issue.severity.toUpperCase()}] ${issue.code} (${scope}): ${issue.message}`);
  }
  if (summary.issues.length > 60) {
    console.log(`  ...and ${summary.issues.length - 60} more.`);
  }
}

if (!summary.passed) {
  process.exit(1);
}
