export type ArticleStatus =
  | "IDEA"
  | "DRAFT"
  | "AI_REVIEW"
  | "EDITOR_REVIEW"
  | "APPROVED"
  | "SCHEDULED"
  | "PUBLISHED"
  | "NEEDS_UPDATE"
  | "ARCHIVED";

export const ALL_ARTICLE_STATUSES: ArticleStatus[] = [
  "IDEA",
  "DRAFT",
  "AI_REVIEW",
  "EDITOR_REVIEW",
  "APPROVED",
  "SCHEDULED",
  "PUBLISHED",
  "NEEDS_UPDATE",
  "ARCHIVED",
];

export type SupportedLocale = "en" | "mr" | "hi";

export type AdminRole = "owner" | "editor" | "reviewer";

export type ToolAvailability = "active" | "unavailable" | "deprecated";

export type JobType =
  "generate_draft" | "regenerate_section" | "quality_check" | "discover_topics" | "sync_tools";

export type JobStatus = "pending" | "processing" | "completed" | "failed" | "paused" | "cancelled";

export type ReviewDecision =
  "approved" | "rejected" | "changes_requested" | "ai_flagged" | "ai_passed";

export interface FaqItem {
  question: string;
  answer: string;
}

export interface CalculationCheck {
  type:
    | "emi"
    | "simple_interest"
    | "compound_interest"
    | "percentage"
    | "working_days"
    | "date_difference"
    | "salary_increment"
    | "gpa"
    | "cgpa"
    | "unit_conversion"
    | "budget_50_30_20"
    | "time_duration"
    | "discount"
    | "ratio"
    | "tip_split"
    | "unit_price"
    | "overtime"
    | "attendance"
    | "leave_balance"
    | "profit_margin"
    | "break_even"
    | "fuel_cost"
    | "electricity_bill"
    | "hourly_rate"
    | "marks";
  label: string;
  inputs: Record<string, number | string | boolean | number[] | string[]>;
  expected: Record<string, number | string>;
  tolerance?: number;
}

export interface CodeCheck {
  type: "json" | "xml" | "base64" | "uuid_v4" | "regex";
  label: string;
  input: string;
  expected?: string;
  flags?: string;
  shouldBeValid?: boolean;
}

export interface VerificationResult {
  passed: boolean;
  label: string;
  kind: "calculation" | "code";
  details: string;
  expected?: unknown;
  actual?: unknown;
}

export interface QualityReport {
  overallScore: number;
  originalityScore: number;
  maxSimilarity: number;
  mostSimilarSlug: string | null;
  readabilityGrade: number;
  avgSentenceLength: number;
  wordCount: number;
  readingTimeMinutes: number;
  seoIssues: string[];
  linkIssues: string[];
  grammarIssues: string[];
  duplicateTopicWarnings: string[];
  mathChecks: VerificationResult[];
  codeChecks: VerificationResult[];
  disclaimerRequired: boolean;
  disclaimerPresent: boolean;
  passedGate: boolean;
  checkedAt: string;
  notice: string;
}

export interface AdminUserRecord {
  id: string;
  email: string;
  name: string;
  passwordHash: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublicAdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
  active: boolean;
  lastLoginAt: string | null;
  createdAt: string;
}

export interface AdminSessionRecord {
  id: string;
  adminUserId: string;
  tokenHash: string;
  csrfToken: string;
  userAgent: string | null;
  expiresAt: string;
  createdAt: string;
}

export interface ToolCategoryRecord {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  url: string;
  sortOrder: number;
}

export interface ToolRecord {
  id: string;
  slug: string;
  name: string;
  url: string;
  categorySlug: string;
  secondaryCategories: string[];
  description: string;
  mainFunctionality: string;
  inputsOutputs: {
    inputs: string[];
    outputs: string[];
  };
  keywords: string[];
  relatedSlugs: string[];
  supportedLanguages: string[];
  educationalTopics: string[];
  privacyNote: string | null;
  disclaimer: string | null;
  availabilityStatus: ToolAvailability;
  lastVerifiedAt: string;
  sourceMethod: "snapshot" | "mcp" | "llms_txt";
  updatedAt: string;
}

export interface ContentCategoryRecord {
  id: string;
  slug: string;
  name: string;
  routePrefix: string;
  shortDescription: string;
  description: string;
  locale: SupportedLocale;
  requiresExtraReview: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface TopicClusterRecord {
  id: string;
  slug: string;
  title: string;
  description: string;
  categorySlug: string;
  primaryToolSlug: string | null;
  pillarArticleSlug: string | null;
  locale: SupportedLocale;
  createdAt: string;
  updatedAt: string;
}

export interface TopicRecord {
  id: string;
  slug: string;
  title: string;
  angle: string;
  targetQuestion: string;
  categorySlug: string;
  clusterId: string | null;
  toolSlugs: string[];
  locale: SupportedLocale;
  priority: number;
  status: "idea" | "queued" | "drafted" | "dismissed";
  rationale: string;
  dedupeKey: string;
  isHighImpact: boolean;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleRecord {
  id: string;
  slug: string;
  routePrefix: string;
  title: string;
  seoTitle: string;
  metaDescription: string;
  excerpt: string;
  contentMarkdown: string;
  status: ArticleStatus;
  locale: SupportedLocale;
  categorySlug: string;
  clusterId: string | null;
  topicId: string | null;
  primaryToolSlug: string | null;
  toolSlugs: string[];
  tags: string[];
  faqs: FaqItem[];
  furtherReadingSlugs: string[];
  calculationChecks: CalculationCheck[];
  codeChecks: CodeCheck[];
  readingTimeMinutes: number;
  wordCount: number;
  provenanceType: "original_first_party" | "ai_assisted_human_reviewed" | "ai_draft";
  provenanceNotes: string | null;
  generationModel: string | null;
  isHighImpact: boolean;
  qualityScore: number | null;
  qualityReport: QualityReport | null;
  originalityScore: number | null;
  requiresHumanReview: boolean;
  approvedById: string | null;
  approvedByName: string | null;
  approvedAt: string | null;
  publishedAt: string | null;
  lastVerifiedAt: string | null;
  currentVersion: number;
  authorName: string;
  createdAt: string;
  updatedAt: string;
}

export interface ArticleRevisionRecord {
  id: string;
  articleId: string;
  version: number;
  title: string;
  seoTitle: string;
  metaDescription: string;
  contentMarkdown: string;
  changeSummary: string;
  editedById: string | null;
  editedByName: string;
  createdAt: string;
}

export interface AiGenerationJobRecord {
  id: string;
  jobType: JobType;
  status: JobStatus;
  topicId: string | null;
  articleId: string | null;
  sectionHeading: string | null;
  payload: Record<string, unknown>;
  dedupeKey: string;
  attempts: number;
  maxAttempts: number;
  priority: number;
  scheduledFor: string;
  lockedBy: string | null;
  lockedUntil: string | null;
  lastError: string | null;
  resultSummary: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AiGenerationLogRecord {
  id: string;
  jobId: string | null;
  articleId: string | null;
  provider: string;
  model: string;
  purpose: string;
  promptTokens: number;
  completionTokens: number;
  totalTokens: number;
  estimatedCostUsd: number;
  status: "success" | "rate_limited" | "error" | "budget_blocked" | "paused" | "dry_run";
  errorMessage: string | null;
  durationMs: number;
  createdAt: string;
}

export interface EditorialReviewRecord {
  id: string;
  articleId: string;
  reviewerId: string | null;
  reviewerName: string;
  decision: ReviewDecision;
  notes: string;
  originalityScore: number | null;
  qualityScore: number | null;
  checksSnapshot: Record<string, unknown> | null;
  createdAt: string;
}

export interface PublicationScheduleRecord {
  id: string;
  articleId: string;
  publishAt: string;
  status: "scheduled" | "published" | "cancelled";
  scheduledById: string | null;
  scheduledByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface AssetLicenceRecord {
  id: string;
  assetName: string;
  assetType: "image" | "diagram" | "illustration" | "icon" | "font" | "code" | "other";
  sourceType: "self_created" | "open_source" | "licensed_third_party" | "public_domain";
  sourceUrl: string | null;
  authorOrVendor: string;
  licenceName: string;
  licenceUrl: string | null;
  attributionRequired: boolean;
  attributionText: string | null;
  usedInPath: string | null;
  verifiedAt: string;
  notes: string | null;
  createdAt: string;
}

export interface InternalLinkRecord {
  id: string;
  sourceArticleId: string;
  targetType: "article" | "tool" | "category" | "external";
  targetUrl: string;
  anchorText: string;
  status: "valid" | "broken" | "unchecked" | "redirected";
  lastCheckedAt: string | null;
  httpStatus: number | null;
  notes: string | null;
  createdAt: string;
}

export interface ContentUpdateHistoryRecord {
  id: string;
  articleId: string;
  action: string;
  summary: string;
  actorId: string | null;
  actorName: string;
  createdAt: string;
}

export interface AnalyticsEventRecord {
  id: string;
  eventType: "article_view" | "tool_click" | "search_query" | "category_view" | "outbound_click";
  articleSlug: string | null;
  toolSlug: string | null;
  categorySlug: string | null;
  searchQuery: string | null;
  locale: SupportedLocale;
  referrerPath: string | null;
  consentGiven: boolean;
  createdAt: string;
}

export interface SystemSettingRecord {
  key: string;
  value: string;
  description: string;
  updatedBy: string | null;
  updatedAt: string;
}

export interface TagRecord {
  id: string;
  slug: string;
  name: string;
  createdAt: string;
}

export interface SyncDiffSummary {
  source: "mcp" | "llms_txt" | "snapshot";
  totalFetched: number;
  addedSlugs: string[];
  updatedSlugs: string[];
  unavailableSlugs: string[];
  categoriesSynced: number;
  verifiedAt: string;
  warnings: string[];
}
