import type { ContentCategoryRecord, SupportedLocale } from "./types";

export const BRAND = {
  name: "Dhiraj.blog",
  fullTitle: "Dhiraj.blog — Simple Digital Life",
  tagline: "Learn. Understand. Get Things Done.",
  description:
    "An independent knowledge hub explaining the math, technology, documents, and everyday workflows behind the free tools at Dhiraj.app.",
  siteUrl: (process.env.NEXT_PUBLIC_SITE_URL || "https://dhiraj.blog").replace(/\/+$/, ""),
  appUrl: (process.env.NEXT_PUBLIC_APP_URL || "https://dhiraj.app").replace(/\/+$/, ""),
  authorName: "Dhiraj Navghare",
  contactEmail: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  ecosystemPositioning: {
    app: "Dhiraj.app = Do Something.",
    blog: "Dhiraj.blog = Learn Something.",
  },
} as const;

export const ALLOWED_ROUTE_PREFIXES = [
  "guides",
  "productivity",
  "technology",
  "finance",
  "documents",
  "education",
  "marathi",
  "hindi",
] as const;

export type RoutePrefix = (typeof ALLOWED_ROUTE_PREFIXES)[number];

export const DEFAULT_CONTENT_CATEGORIES: Omit<ContentCategoryRecord, "id" | "createdAt">[] = [
  {
    slug: "everyday-productivity",
    name: "Everyday Productivity",
    routePrefix: "productivity",
    shortDescription: "Time, dates, working days, percentages, planning, and practical workflows.",
    description:
      "Clear, step-by-step explanations of everyday calculations, working-day rules, time arithmetic, percentage math, and lightweight personal planning.",
    locale: "en",
    requiresExtraReview: false,
    sortOrder: 1,
  },
  {
    slug: "technology-explained",
    name: "Technology Explained",
    routePrefix: "technology",
    shortDescription:
      "JSON, XML, HTML/CSS/JS, APIs, HTTP, UUID, Base64, regex, and developer tools.",
    description:
      "Plain-language engineering guides covering data formats, encoding, identifiers, regular expressions, web fundamentals, and browser-first developer utilities.",
    locale: "en",
    requiresExtraReview: false,
    sortOrder: 2,
  },
  {
    slug: "money-mathematics",
    name: "Money Mathematics",
    routePrefix: "finance",
    shortDescription:
      "EMI formulas, compound & simple interest, salary math, and budgeting basics.",
    description:
      "Pure mathematical explanations of interest, loan amortisation, percentage increases, salaries, and household budgeting — strictly educational, never investment or tax advice.",
    locale: "en",
    requiresExtraReview: true,
    sortOrder: 3,
  },
  {
    slug: "digital-documents",
    name: "Digital Documents",
    routePrefix: "documents",
    shortDescription: "PDF concepts, image formats, compression, dimensions, and file conversion.",
    description:
      "How everyday digital files actually work: PDF structure, lossy versus lossless image compression, pixel dimensions, aspect ratios, and private local conversion.",
    locale: "en",
    requiresExtraReview: false,
    sortOrder: 4,
  },
  {
    slug: "education-and-learning",
    name: "Education and Learning",
    routePrefix: "education",
    shortDescription:
      "GPA, CGPA, percentages, study planning, digital literacy, and math intuition.",
    description:
      "Practical learning guides for students, teachers, and lifelong learners covering grading scales, study systems, unit conversions, and foundational digital skills.",
    locale: "en",
    requiresExtraReview: false,
    sortOrder: 5,
  },
  {
    slug: "marathi-hindi-digital-guides",
    name: "Marathi & Hindi Digital Guides",
    routePrefix: "marathi",
    shortDescription:
      "Simple Marathi & Hindi technology explanations and digital skills (expanding).",
    description:
      "Multilingual digital literacy hub built to make everyday technology, calculations, and online safety accessible in simple Marathi (मराठी) and Hindi (हिन्दी).",
    locale: "mr",
    requiresExtraReview: true,
    sortOrder: 6,
  },
];

export const LOCALE_LABELS: Record<SupportedLocale, string> = {
  en: "English",
  mr: "मराठी (Marathi)",
  hi: "हिन्दी (Hindi)",
};

export const DEFAULT_SYSTEM_SETTINGS: Array<{
  key: string;
  value: string;
  description: string;
}> = [
  {
    key: "ai_paused",
    value: process.env.GEMINI_PAUSED === "true" ? "true" : "false",
    description: "Manual kill-switch to pause all outbound Gemini API generation calls.",
  },
  {
    key: "gemini_model",
    value: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    description: "Configurable Gemini API model ID (never hardcoded).",
  },
  {
    key: "daily_token_budget",
    value: process.env.GEMINI_DAILY_TOKEN_BUDGET || "100000",
    description: "Maximum total Gemini tokens permitted per UTC day.",
  },
  {
    key: "max_article_tokens",
    value: process.env.GEMINI_MAX_ARTICLE_TOKENS || "16000",
    description: "Maximum total tokens permitted for a single article generation job.",
  },
  {
    key: "input_cost_per_1m_usd",
    value: process.env.GEMINI_INPUT_COST_PER_1M_USD || "0.25",
    description: "Configured estimate (verify current pricing at ai.google.dev/pricing).",
  },
  {
    key: "output_cost_per_1m_usd",
    value: process.env.GEMINI_OUTPUT_COST_PER_1M_USD || "1.50",
    description: "Configured estimate (verify current pricing at ai.google.dev/pricing).",
  },
  {
    key: "auto_publish_enabled",
    value: "false",
    description:
      "STRICT DEFAULT OFF: AI drafts must always receive human editorial approval before publication.",
  },
  {
    key: "auto_publish_allowed_types",
    value: "[]",
    description:
      "Narrowly defined low-risk content slugs/categories eligible only if auto_publish_enabled is manually set to true.",
  },
  {
    key: "dhiraj_app_mcp_url",
    value: process.env.DHIRAJ_APP_MCP_URL || "https://dhiraj.app/api/mcp",
    description: "Official read-only MCP endpoint for Dhiraj.app tool catalogue sync.",
  },
  {
    key: "dhiraj_app_llms_url",
    value: process.env.DHIRAJ_APP_LLMS_URL || "https://dhiraj.app/llms.txt",
    description: "Official public llms.txt directory URL for Dhiraj.app tool sync.",
  },
  {
    key: "multilingual_mr_enabled",
    value: "true",
    description: "Enable Marathi (/marathi) category & locale readiness.",
  },
  {
    key: "multilingual_hi_enabled",
    value: "true",
    description: "Enable Hindi (/hindi) category & locale readiness.",
  },
  {
    key: "min_originality_score",
    value: "75",
    description: "Minimum internal originality screening score (0–100) to pass automated gate.",
  },
  {
    key: "min_word_count",
    value: "650",
    description: "Minimum word count guardrail to prevent thin educational content.",
  },
  {
    key: "analytics_retention_days",
    value: "180",
    description: "Retention period for anonymized, cookie-free analytics events.",
  },
];

export const FINANCIAL_DISCLAIMER_TEXT =
  "Educational note: This guide explains mathematical formulas and concepts only. It does not constitute financial, investment, tax, or legal advice. Verify exact terms, rates, and eligibility with your bank, lender, or a qualified advisor.";
