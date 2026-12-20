import fs from "node:fs";
import path from "node:path";
import { validateEnv } from "@/lib/env";

function compareSemver(actual: string, minMajor: number, minMinor: number): boolean {
  const parts = actual.replace(/^v/, "").split(".").map(Number);
  const maj = parts[0] ?? 0;
  const min = parts[1] ?? 0;
  if (maj > minMajor) return true;
  if (maj === minMajor && min >= minMinor) return true;
  return false;
}

function main() {
  const root = process.cwd();
  const strict = process.argv.includes("--strict-prod");
  const failures: string[] = [];
  const warnings: string[] = [];

  // 1. Node runtime advisory check
  const nodeVer = process.version.replace(/^v/, "");
  const [maj, min, patch] = nodeVer.split(".").map(Number);
  if (maj === 26 && (min! < 15 || (min === 15 && patch! < 1))) {
    warnings.push(
      `Local Node.js v${nodeVer} is affected by CVE-2026-143945 (fixed in 26.15.1). Use Node 24.24.0+ LTS or 26.15.1+ in production.`
    );
  } else if (!compareSemver(nodeVer, 24, 24)) {
    warnings.push(`Node.js v${nodeVer} is below recommended baseline 24.24.0.`);
  }

  // 2. Mandatory repository artifacts
  for (const rel of [
    "drizzle/0000_init.sql",
    "data/dhiraj-app-catalogue.snapshot.json",
    "data/tool-guide-map.json",
    ".env.example",
    ".env.production.example",
    ".nvmrc",
  ]) {
    if (!fs.existsSync(path.join(root, rel))) {
      failures.push(`Missing required production artifact: ${rel}`);
    }
  }

  // 3. Catalogue snapshot & 100% tool-guide map integrity
  const snapPath = path.join(root, "data/dhiraj-app-catalogue.snapshot.json");
  const mapPath = path.join(root, "data/tool-guide-map.json");
  let activeToolCount = 0;
  if (fs.existsSync(snapPath)) {
    const snap = JSON.parse(fs.readFileSync(snapPath, "utf8")) as {
      tools?: unknown[];
      categories?: unknown[];
    };
    activeToolCount = Array.isArray(snap.tools) ? snap.tools.length : 0;
    if (activeToolCount === 0) {
      failures.push("Tool catalogue snapshot contains zero tools.");
    }
    if (!Array.isArray(snap.categories) || snap.categories.length === 0) {
      failures.push("Tool catalogue snapshot contains zero categories.");
    }
  }
  if (fs.existsSync(mapPath)) {
    const map = JSON.parse(fs.readFileSync(mapPath, "utf8")) as {
      coveredTools?: number;
      mappings?: unknown[];
    };
    const count = Array.isArray(map.mappings) ? map.mappings.length : 0;
    if (activeToolCount > 0 && count < activeToolCount) {
      failures.push(
        `tool-guide-map.json covers ${count}/${activeToolCount} tools; run content:map.`
      );
    }
  }

  // 4. Env check
  const envCheck = validateEnv({ strictProduction: strict });
  for (const w of envCheck.warnings) warnings.push(w);
  if (!envCheck.valid) {
    if (strict) failures.push(...envCheck.errors);
    else warnings.push(...envCheck.errors.map((e) => `[strict-prod] ${e}`));
  }

  console.log(
    JSON.stringify(
      {
        status: failures.length === 0 ? "ok" : "failed",
        nodeVersion: process.version,
        storageMode: envCheck.mode,
        failures,
        warnings,
      },
      null,
      2
    )
  );

  if (failures.length > 0) process.exit(1);
}

main();
