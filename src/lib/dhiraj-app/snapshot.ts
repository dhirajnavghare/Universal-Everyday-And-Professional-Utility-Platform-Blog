import snapshotData from "../../../data/dhiraj-app-catalogue.snapshot.json";
import type { ToolCategoryRecord, ToolRecord } from "@/lib/types";
import { newId } from "@/lib/utils";

interface SnapshotCategory {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  url: string;
}

interface SnapshotTool {
  slug: string;
  name: string;
  url: string;
  categorySlug: string;
  secondaryCategories: string[];
  shortDescription: string;
  keywords: string[];
  relatedSlugs: string[];
  examples: string[];
  instructions: string[];
  faqs: Array<{ question: string; answer: string }>;
  privacyNote: string | null;
  disclaimer: string | null;
  featured: boolean;
  printable: boolean;
  badge: string | null;
  supportedLanguages: string[];
  availabilityStatus: "active" | "unavailable" | "deprecated";
}

interface SnapshotFile {
  source: string;
  sourceCommit: string;
  baseUrl: string;
  verifiedAt: string;
  categories: SnapshotCategory[];
  tools: SnapshotTool[];
}

const EDUCATIONAL_TOPIC_HINTS: Record<string, string[]> = {
  "compound-interest-calculator": [
    "Compound interest formula and compounding frequency",
    "Simple interest versus compound interest",
    "Understanding effective annual rate (EAR)",
  ],
  "simple-interest-calculator": [
    "Simple interest formula explained",
    "When simple interest is used in everyday life",
  ],
  "percentage-calculator": [
    "How to calculate percentages accurately",
    "Percentage increase versus percentage decrease",
    "Percentage points versus percent change",
  ],
  "working-days-calculator": [
    "What are working days vs calendar days",
    "How weekends and public holidays affect work schedules",
  ],
  "date-difference-calculator": [
    "How date difference handles leap years and varying month lengths",
    "Inclusive vs exclusive date counting",
  ],
  "json-formatter": [
    "What is JSON and why APIs use it",
    "JSON syntax rules and common parsing errors",
    "JSON versus XML compared",
  ],
  "xml-formatter": ["XML well-formedness rules", "JSON versus XML trade-offs"],
  "uuid-generator": [
    "What is a UUID v4 identifier",
    "Collision probability and when not to use sequential IDs",
  ],
  "base64-encoder-decoder": [
    "How Base64 encoding works with UTF-8 bytes",
    "Why Base64 is encoding, not encryption",
  ],
  "regex-tester": [
    "Regular expressions fundamentals",
    "Quantifiers, character classes, and capture groups",
  ],
  "pdf-merge": [
    "How PDF files structure pages and fonts",
    "Browser-local PDF processing and privacy",
  ],
  "pdf-compressor": [
    "Lossless stream optimization vs raster compression",
    "Why scanned PDFs are larger than text PDFs",
  ],
  "image-compressor": ["Lossy versus lossless image compression", "JPEG, PNG, and WebP compared"],
  "image-resizer": [
    "Pixel dimensions, aspect ratio, and print DPI",
    "Preventing distortion when resizing photos",
  ],
  "salary-increment-calculator": [
    "How salary hike percentage and CTC changes work",
    "Fixed pay vs variable pay math",
  ],
  "monthly-budget-planner": [
    "Budgeting fundamentals and the 50/30/20 framework",
    "Fixed vs variable household expenses",
  ],
  "gpa-calculator": ["Weighted GPA calculation using credit hours", "4.0 scale versus 10.0 scale"],
  "cgpa-calculator": [
    "How CGPA combines semester GPAs",
    "Why CGPA-to-percentage formulas vary by institution",
  ],
  "time-duration-calculator": [
    "Calculating elapsed time and overnight shifts",
    "Converting minutes to decimal hours",
  ],
  "unit-converter": [
    "Metric vs imperial measurement systems",
    "Understanding binary (1024) vs decimal (1000) data sizes",
  ],
  "writing-templates": [
    "Clear structure for professional emails and leave requests",
    "Writing concise meeting agendas and summaries",
  ],
  "hash-generator": [
    "How cryptographic SHA-256 checksums verify file integrity",
    "Browser-local processing for digital privacy",
  ],
};

function inferInputsOutputs(tool: SnapshotTool): { inputs: string[]; outputs: string[] } {
  const desc = `${tool.name} ${tool.shortDescription}`.toLowerCase();
  if (desc.includes("pdf") && desc.includes("merge")) {
    return {
      inputs: ["Multiple local PDF files"],
      outputs: ["Single combined PDF document (local download)"],
    };
  }
  if (desc.includes("pdf") && desc.includes("split")) {
    return {
      inputs: ["Local PDF file", "Page ranges"],
      outputs: ["Individual page PDFs or ZIP archive"],
    };
  }
  if (desc.includes("pdf") && desc.includes("image")) {
    return {
      inputs: ["PDF pages or JPG/PNG/WebP images"],
      outputs: ["Converted images or PDF document"],
    };
  }
  if (desc.includes("image") || desc.includes("photo")) {
    return {
      inputs: ["Local image file (JPG/PNG/WebP)", "Dimensions/quality options"],
      outputs: ["Processed local image download"],
    };
  }
  if (desc.includes("format") || desc.includes("beautify") || desc.includes("validator")) {
    return {
      inputs: ["Raw text or structured code snippet"],
      outputs: ["Formatted/validated output & syntax error details"],
    };
  }
  if (desc.includes("encode") || desc.includes("decode")) {
    return {
      inputs: ["Plain UTF-8 text or encoded string"],
      outputs: ["Encoded or decoded output string"],
    };
  }
  if (desc.includes("calculator") || desc.includes("estimator")) {
    return {
      inputs: ["Numeric values, dates, or rates"],
      outputs: ["Calculated result breakdown"],
    };
  }
  if (desc.includes("converter")) {
    return { inputs: ["Source value and unit/format"], outputs: ["Converted equivalent value"] };
  }
  if (desc.includes("template")) {
    return {
      inputs: ["Recipient, dates, and custom details"],
      outputs: ["Live-filled ready-to-copy template"],
    };
  }
  return {
    inputs: ["User text, parameters, or selections"],
    outputs: ["Formatted local result (browser-only)"],
  };
}

export function getVerifiedSnapshotMeta() {
  const snap = snapshotData as SnapshotFile;
  return {
    source: snap.source,
    sourceCommit: snap.sourceCommit,
    baseUrl: snap.baseUrl,
    verifiedAt: snap.verifiedAt,
    categoryCount: snap.categories.length,
    toolCount: snap.tools.length,
  };
}

export function loadVerifiedSnapshot(): {
  categories: ToolCategoryRecord[];
  tools: ToolRecord[];
  verifiedAt: string;
} {
  const snap = snapshotData as SnapshotFile;
  const categories: ToolCategoryRecord[] = snap.categories.map((c, idx) => ({
    slug: c.slug,
    name: c.name,
    shortName: c.shortName,
    description: c.description,
    url: c.url,
    sortOrder: idx + 1,
  }));

  const tools: ToolRecord[] = snap.tools.map((t) => ({
    id: newId("tool"),
    slug: t.slug,
    name: t.name,
    url: t.url,
    categorySlug: t.categorySlug,
    secondaryCategories: t.secondaryCategories,
    description: t.shortDescription,
    mainFunctionality: t.shortDescription,
    inputsOutputs: inferInputsOutputs(t),
    keywords: t.keywords,
    relatedSlugs: t.relatedSlugs,
    supportedLanguages: t.supportedLanguages,
    educationalTopics: EDUCATIONAL_TOPIC_HINTS[t.slug] ?? [
      `Understanding how ${t.name} works`,
      `Practical examples using ${t.name}`,
    ],
    privacyNote: t.privacyNote,
    disclaimer: t.disclaimer,
    availabilityStatus: t.availabilityStatus,
    lastVerifiedAt: snap.verifiedAt,
    sourceMethod: "snapshot",
    updatedAt: snap.verifiedAt,
  }));

  return { categories, tools, verifiedAt: snap.verifiedAt };
}
