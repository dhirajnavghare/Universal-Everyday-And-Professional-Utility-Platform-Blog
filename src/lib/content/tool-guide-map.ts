import fs from "node:fs";
import path from "node:path";
import type { ToolGuideMapEntry } from "./validator";

interface ToolGuideMapFile {
  generatedAt: string;
  sourceCatalogueTools: number;
  coveredTools: number;
  coveragePercent: number;
  categoryGuides: number;
  mappings: ToolGuideMapEntry[];
}

let cachedMap: Map<string, ToolGuideMapEntry> | null = null;
let cachedMtime = 0;

export function loadToolGuideMap(): Map<string, ToolGuideMapEntry> {
  const filePath = path.join(process.cwd(), "data", "tool-guide-map.json");
  let fd: number | null = null;
  try {
    fd = fs.openSync(filePath, "r");
    const stat = fs.fstatSync(fd);
    if (cachedMap && stat.mtimeMs === cachedMtime) {
      return cachedMap;
    }
    const parsed = JSON.parse(fs.readFileSync(fd, "utf8")) as ToolGuideMapFile;
    cachedMap = new Map(parsed.mappings.map((m) => [m.toolSlug, m]));
    cachedMtime = stat.mtimeMs;
    return cachedMap;
  } catch {
    return new Map();
  } finally {
    if (fd !== null) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore close errors
      }
    }
  }
}
