import {
  boolean,
  double,
  index,
  int,
  longtext,
  mysqlTable,
  primaryKey,
  text,
  uniqueIndex,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Complete MySQL schema for Dhiraj.blog (Drizzle ORM).
 * Includes all 21 required tables from the master specification plus
 * normalized `article_tag_links` for many-to-many article tagging.
 * Timestamps use ISO-8601 UTC varchar(32) for deterministic cross-adapter portability.
 */

export const adminUsers = mysqlTable(
  "admin_users",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    email: varchar("email", { length: 191 }).notNull(),
    name: varchar("name", { length: 120 }).notNull(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: varchar("role", { length: 24 }).notNull().default("editor"),
    active: boolean("active").notNull().default(true),
    lastLoginAt: varchar("last_login_at", { length: 32 }),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [uniqueIndex("uq_admin_users_email").on(t.email)]
);

export const adminSessions = mysqlTable(
  "admin_sessions",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    adminUserId: varchar("admin_user_id", { length: 64 })
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    tokenHash: varchar("token_hash", { length: 64 }).notNull(),
    csrfToken: varchar("csrf_token", { length: 64 }).notNull(),
    userAgent: varchar("user_agent", { length: 255 }),
    expiresAt: varchar("expires_at", { length: 32 }).notNull(),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_admin_sessions_token_hash").on(t.tokenHash),
    index("idx_admin_sessions_user").on(t.adminUserId),
  ]
);

export const toolCategories = mysqlTable("tool_categories", {
  slug: varchar("slug", { length: 64 }).primaryKey(),
  name: varchar("name", { length: 160 }).notNull(),
  shortName: varchar("short_name", { length: 80 }).notNull(),
  description: text("description").notNull(),
  url: varchar("url", { length: 255 }).notNull(),
  sortOrder: int("sort_order").notNull().default(0),
});

export const tools = mysqlTable(
  "tools",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    name: varchar("name", { length: 180 }).notNull(),
    url: varchar("url", { length: 255 }).notNull(),
    categorySlug: varchar("category_slug", { length: 64 })
      .notNull()
      .references(() => toolCategories.slug, { onDelete: "restrict" }),
    secondaryCategoriesJson: text("secondary_categories_json").notNull(),
    description: text("description").notNull(),
    mainFunctionality: text("main_functionality").notNull(),
    inputsOutputsJson: text("inputs_outputs_json").notNull(),
    keywordsJson: text("keywords_json").notNull(),
    relatedSlugsJson: text("related_slugs_json").notNull(),
    supportedLanguagesJson: text("supported_languages_json").notNull(),
    educationalTopicsJson: text("educational_topics_json").notNull(),
    privacyNote: text("privacy_note"),
    disclaimer: text("disclaimer"),
    availabilityStatus: varchar("availability_status", { length: 24 }).notNull().default("active"),
    lastVerifiedAt: varchar("last_verified_at", { length: 32 }).notNull(),
    sourceMethod: varchar("source_method", { length: 24 }).notNull().default("snapshot"),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_tools_slug").on(t.slug),
    index("idx_tools_category").on(t.categorySlug),
    index("idx_tools_status").on(t.availabilityStatus),
  ]
);

export const contentCategories = mysqlTable(
  "content_categories",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull(),
    name: varchar("name", { length: 140 }).notNull(),
    routePrefix: varchar("route_prefix", { length: 32 }).notNull(),
    shortDescription: text("short_description").notNull(),
    description: text("description").notNull(),
    locale: varchar("locale", { length: 8 }).notNull().default("en"),
    requiresExtraReview: boolean("requires_extra_review").notNull().default(false),
    sortOrder: int("sort_order").notNull().default(0),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [uniqueIndex("uq_content_categories_slug").on(t.slug)]
);

export const topicClusters = mysqlTable(
  "topic_clusters",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    slug: varchar("slug", { length: 120 }).notNull(),
    title: varchar("title", { length: 200 }).notNull(),
    description: text("description").notNull(),
    categorySlug: varchar("category_slug", { length: 80 }).notNull(),
    primaryToolSlug: varchar("primary_tool_slug", { length: 120 }),
    pillarArticleSlug: varchar("pillar_article_slug", { length: 140 }),
    locale: varchar("locale", { length: 8 }).notNull().default("en"),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [uniqueIndex("uq_topic_clusters_slug").on(t.slug)]
);

export const topics = mysqlTable(
  "topics",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    slug: varchar("slug", { length: 140 }).notNull(),
    title: varchar("title", { length: 240 }).notNull(),
    angle: varchar("angle", { length: 160 }).notNull(),
    targetQuestion: text("target_question").notNull(),
    categorySlug: varchar("category_slug", { length: 80 }).notNull(),
    clusterId: varchar("cluster_id", { length: 64 }).references(() => topicClusters.id, {
      onDelete: "set null",
    }),
    toolSlugsJson: text("tool_slugs_json").notNull(),
    locale: varchar("locale", { length: 8 }).notNull().default("en"),
    priority: int("priority").notNull().default(50),
    status: varchar("status", { length: 24 }).notNull().default("idea"),
    rationale: text("rationale").notNull(),
    dedupeKey: varchar("dedupe_key", { length: 64 }).notNull(),
    isHighImpact: boolean("is_high_impact").notNull().default(false),
    adminNotes: text("admin_notes"),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_topics_slug").on(t.slug),
    uniqueIndex("uq_topics_dedupe_key").on(t.dedupeKey),
    index("idx_topics_status").on(t.status),
  ]
);

export const articles = mysqlTable(
  "articles",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    slug: varchar("slug", { length: 140 }).notNull(),
    routePrefix: varchar("route_prefix", { length: 32 }).notNull().default("guides"),
    title: varchar("title", { length: 240 }).notNull(),
    seoTitle: varchar("seo_title", { length: 240 }).notNull(),
    metaDescription: varchar("meta_description", { length: 320 }).notNull(),
    excerpt: text("excerpt").notNull(),
    contentMarkdown: longtext("content_markdown").notNull(),
    status: varchar("status", { length: 24 }).notNull().default("DRAFT"),
    locale: varchar("locale", { length: 8 }).notNull().default("en"),
    categorySlug: varchar("category_slug", { length: 80 }).notNull(),
    clusterId: varchar("cluster_id", { length: 64 }).references(() => topicClusters.id, {
      onDelete: "set null",
    }),
    topicId: varchar("topic_id", { length: 64 }).references(() => topics.id, {
      onDelete: "set null",
    }),
    primaryToolSlug: varchar("primary_tool_slug", { length: 120 }),
    faqsJson: text("faqs_json").notNull(),
    furtherReadingJson: text("further_reading_json").notNull(),
    calculationChecksJson: text("calculation_checks_json").notNull(),
    codeChecksJson: text("code_checks_json").notNull(),
    readingTimeMinutes: int("reading_time_minutes").notNull().default(4),
    wordCount: int("word_count").notNull().default(0),
    provenanceType: varchar("provenance_type", { length: 40 })
      .notNull()
      .default("original_first_party"),
    provenanceNotes: text("provenance_notes"),
    generationModel: varchar("generation_model", { length: 80 }),
    isHighImpact: boolean("is_high_impact").notNull().default(false),
    qualityScore: double("quality_score"),
    qualityReportJson: longtext("quality_report_json"),
    originalityScore: double("originality_score"),
    requiresHumanReview: boolean("requires_human_review").notNull().default(true),
    approvedById: varchar("approved_by_id", { length: 64 }),
    approvedByName: varchar("approved_by_name", { length: 120 }),
    approvedAt: varchar("approved_at", { length: 32 }),
    publishedAt: varchar("published_at", { length: 32 }),
    lastVerifiedAt: varchar("last_verified_at", { length: 32 }),
    currentVersion: int("current_version").notNull().default(1),
    authorName: varchar("author_name", { length: 120 }).notNull().default("Dhiraj Navghare"),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [
    uniqueIndex("uq_articles_slug").on(t.slug),
    index("idx_articles_status").on(t.status),
    index("idx_articles_category").on(t.categorySlug),
    index("idx_articles_locale").on(t.locale),
    index("idx_articles_prefix").on(t.routePrefix),
  ]
);

export const articleRevisions = mysqlTable(
  "article_revisions",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    version: int("version").notNull(),
    title: varchar("title", { length: 240 }).notNull(),
    seoTitle: varchar("seo_title", { length: 240 }).notNull(),
    metaDescription: varchar("meta_description", { length: 320 }).notNull(),
    contentMarkdown: longtext("content_markdown").notNull(),
    changeSummary: varchar("change_summary", { length: 255 }).notNull(),
    editedById: varchar("edited_by_id", { length: 64 }),
    editedByName: varchar("edited_by_name", { length: 120 }).notNull(),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [index("idx_article_revisions_article").on(t.articleId)]
);

export const articleTools = mysqlTable(
  "article_tools",
  {
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    toolSlug: varchar("tool_slug", { length: 120 }).notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.toolSlug] })]
);

export const articleCategories = mysqlTable(
  "article_categories",
  {
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    categorySlug: varchar("category_slug", { length: 80 }).notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.categorySlug] })]
);

export const articleTags = mysqlTable(
  "article_tags",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    slug: varchar("slug", { length: 80 }).notNull(),
    name: varchar("name", { length: 100 }).notNull(),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [uniqueIndex("uq_article_tags_slug").on(t.slug)]
);

export const articleTagLinks = mysqlTable(
  "article_tag_links",
  {
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    tagId: varchar("tag_id", { length: 64 })
      .notNull()
      .references(() => articleTags.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.articleId, t.tagId] })]
);

export const aiGenerationJobs = mysqlTable(
  "ai_generation_jobs",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    jobType: varchar("job_type", { length: 32 }).notNull(),
    status: varchar("status", { length: 24 }).notNull().default("pending"),
    topicId: varchar("topic_id", { length: 64 }),
    articleId: varchar("article_id", { length: 64 }),
    sectionHeading: varchar("section_heading", { length: 200 }),
    payloadJson: longtext("payload_json").notNull(),
    dedupeKey: varchar("dedupe_key", { length: 64 }).notNull(),
    attempts: int("attempts").notNull().default(0),
    maxAttempts: int("max_attempts").notNull().default(3),
    priority: int("priority").notNull().default(50),
    scheduledFor: varchar("scheduled_for", { length: 32 }).notNull(),
    lockedBy: varchar("locked_by", { length: 80 }),
    lockedUntil: varchar("locked_until", { length: 32 }),
    lastError: text("last_error"),
    resultSummary: text("result_summary"),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [
    index("idx_ai_jobs_status_sched").on(t.status, t.scheduledFor),
    uniqueIndex("uq_ai_jobs_dedupe").on(t.dedupeKey),
  ]
);

export const aiGenerationLogs = mysqlTable(
  "ai_generation_logs",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    jobId: varchar("job_id", { length: 64 }),
    articleId: varchar("article_id", { length: 64 }),
    provider: varchar("provider", { length: 32 }).notNull().default("gemini"),
    model: varchar("model", { length: 80 }).notNull(),
    purpose: varchar("purpose", { length: 64 }).notNull(),
    promptTokens: int("prompt_tokens").notNull().default(0),
    completionTokens: int("completion_tokens").notNull().default(0),
    totalTokens: int("total_tokens").notNull().default(0),
    estimatedCostUsd: double("estimated_cost_usd").notNull().default(0),
    status: varchar("status", { length: 24 }).notNull(),
    errorMessage: text("error_message"),
    durationMs: int("duration_ms").notNull().default(0),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [index("idx_ai_logs_created").on(t.createdAt)]
);

export const editorialReviews = mysqlTable(
  "editorial_reviews",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    reviewerId: varchar("reviewer_id", { length: 64 }),
    reviewerName: varchar("reviewer_name", { length: 120 }).notNull(),
    decision: varchar("decision", { length: 32 }).notNull(),
    notes: text("notes").notNull(),
    originalityScore: double("originality_score"),
    qualityScore: double("quality_score"),
    checksSnapshotJson: longtext("checks_snapshot_json"),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [index("idx_editorial_reviews_article").on(t.articleId)]
);

export const publicationSchedule = mysqlTable(
  "publication_schedule",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    publishAt: varchar("publish_at", { length: 32 }).notNull(),
    status: varchar("status", { length: 24 }).notNull().default("scheduled"),
    scheduledById: varchar("scheduled_by_id", { length: 64 }),
    scheduledByName: varchar("scheduled_by_name", { length: 120 }).notNull(),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
    updatedAt: varchar("updated_at", { length: 32 }).notNull(),
  },
  (t) => [index("idx_pub_schedule_status_at").on(t.status, t.publishAt)]
);

export const assetLicences = mysqlTable("asset_licences", {
  id: varchar("id", { length: 64 }).primaryKey(),
  assetName: varchar("asset_name", { length: 180 }).notNull(),
  assetType: varchar("asset_type", { length: 32 }).notNull(),
  sourceType: varchar("source_type", { length: 32 }).notNull(),
  sourceUrl: varchar("source_url", { length: 500 }),
  authorOrVendor: varchar("author_or_vendor", { length: 160 }).notNull(),
  licenceName: varchar("licence_name", { length: 120 }).notNull(),
  licenceUrl: varchar("licence_url", { length: 500 }),
  attributionRequired: boolean("attribution_required").notNull().default(false),
  attributionText: text("attribution_text"),
  usedInPath: varchar("used_in_path", { length: 255 }),
  verifiedAt: varchar("verified_at", { length: 32 }).notNull(),
  notes: text("notes"),
  createdAt: varchar("created_at", { length: 32 }).notNull(),
});

export const internalLinks = mysqlTable(
  "internal_links",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    sourceArticleId: varchar("source_article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    targetType: varchar("target_type", { length: 24 }).notNull(),
    targetUrl: varchar("target_url", { length: 500 }).notNull(),
    anchorText: varchar("anchor_text", { length: 200 }).notNull(),
    status: varchar("status", { length: 24 }).notNull().default("unchecked"),
    lastCheckedAt: varchar("last_checked_at", { length: 32 }),
    httpStatus: int("http_status"),
    notes: text("notes"),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [index("idx_internal_links_source").on(t.sourceArticleId)]
);

export const contentUpdateHistory = mysqlTable(
  "content_update_history",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    articleId: varchar("article_id", { length: 64 })
      .notNull()
      .references(() => articles.id, { onDelete: "cascade" }),
    action: varchar("action", { length: 64 }).notNull(),
    summary: text("summary").notNull(),
    actorId: varchar("actor_id", { length: 64 }),
    actorName: varchar("actor_name", { length: 120 }).notNull(),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [index("idx_content_history_article").on(t.articleId)]
);

export const analyticsEvents = mysqlTable(
  "analytics_events",
  {
    id: varchar("id", { length: 64 }).primaryKey(),
    eventType: varchar("event_type", { length: 32 }).notNull(),
    articleSlug: varchar("article_slug", { length: 140 }),
    toolSlug: varchar("tool_slug", { length: 120 }),
    categorySlug: varchar("category_slug", { length: 80 }),
    searchQuery: varchar("search_query", { length: 200 }),
    locale: varchar("locale", { length: 8 }).notNull().default("en"),
    referrerPath: varchar("referrer_path", { length: 255 }),
    consentGiven: boolean("consent_given").notNull().default(false),
    createdAt: varchar("created_at", { length: 32 }).notNull(),
  },
  (t) => [
    index("idx_analytics_type_created").on(t.eventType, t.createdAt),
    index("idx_analytics_article").on(t.articleSlug),
  ]
);

export const systemSettings = mysqlTable("system_settings", {
  key: varchar("key", { length: 100 }).primaryKey(),
  value: text("value").notNull(),
  description: text("description").notNull(),
  updatedBy: varchar("updated_by", { length: 120 }),
  updatedAt: varchar("updated_at", { length: 32 }).notNull(),
});
