import { and, asc, desc, eq, gte, inArray, lt, lte, or } from "drizzle-orm";
import { getDrizzleDb } from "@/db/mysql";
import * as schema from "@/db/schema";
import { newId, safeJsonParse, slugify } from "@/lib/utils";
import type {
  AdminRole,
  AdminSessionRecord,
  AdminUserRecord,
  AiGenerationJobRecord,
  AiGenerationLogRecord,
  AnalyticsEventRecord,
  ArticleRecord,
  ArticleRevisionRecord,
  ArticleStatus,
  AssetLicenceRecord,
  CalculationCheck,
  CodeCheck,
  ContentCategoryRecord,
  ContentUpdateHistoryRecord,
  EditorialReviewRecord,
  FaqItem,
  InternalLinkRecord,
  JobStatus,
  JobType,
  PublicationScheduleRecord,
  QualityReport,
  ReviewDecision,
  SupportedLocale,
  SystemSettingRecord,
  TagRecord,
  ToolAvailability,
  ToolCategoryRecord,
  ToolRecord,
  TopicClusterRecord,
  TopicRecord,
} from "@/lib/types";
import type { AnalyticsSummary, ArticleFilter, BlogRepository } from "./types";

function mapToolRow(r: typeof schema.tools.$inferSelect): ToolRecord {
  return {
    id: r.id,
    slug: r.slug,
    name: r.name,
    url: r.url,
    categorySlug: r.categorySlug,
    secondaryCategories: safeJsonParse<string[]>(r.secondaryCategoriesJson, []),
    description: r.description,
    mainFunctionality: r.mainFunctionality,
    inputsOutputs: safeJsonParse<{ inputs: string[]; outputs: string[] }>(r.inputsOutputsJson, {
      inputs: [],
      outputs: [],
    }),
    keywords: safeJsonParse<string[]>(r.keywordsJson, []),
    relatedSlugs: safeJsonParse<string[]>(r.relatedSlugsJson, []),
    supportedLanguages: safeJsonParse<string[]>(r.supportedLanguagesJson, ["en"]),
    educationalTopics: safeJsonParse<string[]>(r.educationalTopicsJson, []),
    privacyNote: r.privacyNote ?? null,
    disclaimer: r.disclaimer ?? null,
    availabilityStatus: (r.availabilityStatus as ToolAvailability) || "active",
    lastVerifiedAt: r.lastVerifiedAt,
    sourceMethod: (r.sourceMethod as "snapshot" | "mcp" | "llms_txt") || "snapshot",
    updatedAt: r.updatedAt,
  };
}

function mapTopicRow(r: typeof schema.topics.$inferSelect): TopicRecord {
  return {
    id: r.id,
    slug: r.slug,
    title: r.title,
    angle: r.angle,
    targetQuestion: r.targetQuestion,
    categorySlug: r.categorySlug,
    clusterId: r.clusterId ?? null,
    toolSlugs: safeJsonParse<string[]>(r.toolSlugsJson, []),
    locale: (r.locale as SupportedLocale) || "en",
    priority: r.priority,
    status: (r.status as TopicRecord["status"]) || "idea",
    rationale: r.rationale,
    dedupeKey: r.dedupeKey,
    isHighImpact: Boolean(r.isHighImpact),
    adminNotes: r.adminNotes ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function mapArticleRow(
  r: typeof schema.articles.$inferSelect,
  toolSlugs: string[],
  tags: string[]
): ArticleRecord {
  return {
    id: r.id,
    slug: r.slug,
    routePrefix: r.routePrefix,
    title: r.title,
    seoTitle: r.seoTitle,
    metaDescription: r.metaDescription,
    excerpt: r.excerpt,
    contentMarkdown: r.contentMarkdown,
    status: (r.status as ArticleStatus) || "DRAFT",
    locale: (r.locale as SupportedLocale) || "en",
    categorySlug: r.categorySlug,
    clusterId: r.clusterId ?? null,
    topicId: r.topicId ?? null,
    primaryToolSlug: r.primaryToolSlug ?? null,
    toolSlugs,
    tags,
    faqs: safeJsonParse<FaqItem[]>(r.faqsJson, []),
    furtherReadingSlugs: safeJsonParse<string[]>(r.furtherReadingJson, []),
    calculationChecks: safeJsonParse<CalculationCheck[]>(r.calculationChecksJson, []),
    codeChecks: safeJsonParse<CodeCheck[]>(r.codeChecksJson, []),
    readingTimeMinutes: r.readingTimeMinutes,
    wordCount: r.wordCount,
    provenanceType: (r.provenanceType as ArticleRecord["provenanceType"]) || "original_first_party",
    provenanceNotes: r.provenanceNotes ?? null,
    generationModel: r.generationModel ?? null,
    isHighImpact: Boolean(r.isHighImpact),
    qualityScore: r.qualityScore ?? null,
    qualityReport: safeJsonParse<QualityReport | null>(r.qualityReportJson, null),
    originalityScore: r.originalityScore ?? null,
    requiresHumanReview: Boolean(r.requiresHumanReview),
    approvedById: r.approvedById ?? null,
    approvedByName: r.approvedByName ?? null,
    approvedAt: r.approvedAt ?? null,
    publishedAt: r.publishedAt ?? null,
    lastVerifiedAt: r.lastVerifiedAt ?? null,
    currentVersion: r.currentVersion,
    authorName: r.authorName,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

function mapJobRow(r: typeof schema.aiGenerationJobs.$inferSelect): AiGenerationJobRecord {
  return {
    id: r.id,
    jobType: r.jobType as JobType,
    status: r.status as JobStatus,
    topicId: r.topicId ?? null,
    articleId: r.articleId ?? null,
    sectionHeading: r.sectionHeading ?? null,
    payload: safeJsonParse<Record<string, unknown>>(r.payloadJson, {}),
    dedupeKey: r.dedupeKey,
    attempts: r.attempts,
    maxAttempts: r.maxAttempts,
    priority: r.priority,
    scheduledFor: r.scheduledFor,
    lockedBy: r.lockedBy ?? null,
    lockedUntil: r.lockedUntil ?? null,
    lastError: r.lastError ?? null,
    resultSummary: r.resultSummary ?? null,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

export class MySqlBlogRepository implements BlogRepository {
  readonly mode = "mysql" as const;

  private get db() {
    return getDrizzleDb();
  }

  private async hydrateArticles(
    rows: (typeof schema.articles.$inferSelect)[]
  ): Promise<ArticleRecord[]> {
    if (rows.length === 0) return [];
    const ids = rows.map((r) => r.id);
    const [toolRows, tagLinkRows, allTagRows] = await Promise.all([
      this.db.select().from(schema.articleTools).where(inArray(schema.articleTools.articleId, ids)),
      this.db
        .select()
        .from(schema.articleTagLinks)
        .where(inArray(schema.articleTagLinks.articleId, ids)),
      this.db.select().from(schema.articleTags),
    ]);
    const tagById = new Map(allTagRows.map((t) => [t.id, t.name]));
    const toolsMap = new Map<string, string[]>();
    for (const tr of toolRows) {
      const arr = toolsMap.get(tr.articleId) ?? [];
      arr.push(tr.toolSlug);
      toolsMap.set(tr.articleId, arr);
    }
    const tagsMap = new Map<string, string[]>();
    for (const tl of tagLinkRows) {
      const name = tagById.get(tl.tagId);
      if (!name) continue;
      const arr = tagsMap.get(tl.articleId) ?? [];
      arr.push(name);
      tagsMap.set(tl.articleId, arr);
    }
    return rows.map((r) => mapArticleRow(r, toolsMap.get(r.id) ?? [], tagsMap.get(r.id) ?? []));
  }

  private async syncArticleRelations(article: ArticleRecord): Promise<void> {
    await this.db.delete(schema.articleTools).where(eq(schema.articleTools.articleId, article.id));
    const uniqueTools = Array.from(
      new Set([...(article.primaryToolSlug ? [article.primaryToolSlug] : []), ...article.toolSlugs])
    );
    if (uniqueTools.length > 0) {
      await this.db.insert(schema.articleTools).values(
        uniqueTools.map((slug) => ({
          articleId: article.id,
          toolSlug: slug,
          isPrimary: slug === article.primaryToolSlug,
          createdAt: article.updatedAt,
        }))
      );
    }

    await this.db
      .delete(schema.articleCategories)
      .where(eq(schema.articleCategories.articleId, article.id));
    await this.db.insert(schema.articleCategories).values({
      articleId: article.id,
      categorySlug: article.categorySlug,
      isPrimary: true,
    });

    await this.db
      .delete(schema.articleTagLinks)
      .where(eq(schema.articleTagLinks.articleId, article.id));
    const uniqueTagNames = Array.from(new Set(article.tags.map((t) => t.trim()).filter(Boolean)));
    for (const name of uniqueTagNames) {
      const s = slugify(name);
      if (!s) continue;
      const existing = await this.db
        .select()
        .from(schema.articleTags)
        .where(eq(schema.articleTags.slug, s))
        .limit(1);
      let tagId = existing[0]?.id;
      if (!tagId) {
        tagId = newId("tag");
        await this.db
          .insert(schema.articleTags)
          .values({ id: tagId, slug: s, name, createdAt: article.updatedAt });
      }
      await this.db.insert(schema.articleTagLinks).values({ articleId: article.id, tagId });
    }
  }

  // Admin Users & Sessions
  async listAdminUsers(): Promise<AdminUserRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.adminUsers)
      .orderBy(asc(schema.adminUsers.createdAt));
    return rows.map((r) => ({
      ...r,
      role: r.role as AdminRole,
      lastLoginAt: r.lastLoginAt ?? null,
    }));
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.adminUsers)
      .where(eq(schema.adminUsers.email, email.trim().toLowerCase()))
      .limit(1);
    const r = rows[0];
    return r ? { ...r, role: r.role as AdminRole, lastLoginAt: r.lastLoginAt ?? null } : null;
  }

  async findAdminById(id: string): Promise<AdminUserRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.adminUsers)
      .where(eq(schema.adminUsers.id, id))
      .limit(1);
    const r = rows[0];
    return r ? { ...r, role: r.role as AdminRole, lastLoginAt: r.lastLoginAt ?? null } : null;
  }

  async createAdminUser(user: AdminUserRecord): Promise<AdminUserRecord> {
    const normalized = { ...user, email: user.email.trim().toLowerCase() };
    await this.db.insert(schema.adminUsers).values(normalized);
    return normalized;
  }

  async updateAdminUser(
    id: string,
    patch: Partial<
      Pick<
        AdminUserRecord,
        "name" | "role" | "active" | "passwordHash" | "lastLoginAt" | "updatedAt"
      >
    >
  ): Promise<AdminUserRecord | null> {
    await this.db.update(schema.adminUsers).set(patch).where(eq(schema.adminUsers.id, id));
    return this.findAdminById(id);
  }

  async createAdminSession(session: AdminSessionRecord): Promise<AdminSessionRecord> {
    await this.db.insert(schema.adminSessions).values(session);
    return session;
  }

  async findAdminSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.adminSessions)
      .where(eq(schema.adminSessions.tokenHash, tokenHash))
      .limit(1);
    const r = rows[0];
    return r ? { ...r, userAgent: r.userAgent ?? null } : null;
  }

  async deleteAdminSession(id: string): Promise<void> {
    await this.db.delete(schema.adminSessions).where(eq(schema.adminSessions.id, id));
  }

  async deleteExpiredSessions(nowIso: string): Promise<number> {
    const [res] = await this.db
      .delete(schema.adminSessions)
      .where(lt(schema.adminSessions.expiresAt, nowIso));
    return Number((res as { affectedRows?: number }).affectedRows ?? 0);
  }

  // Tool Categories & Tools
  async listToolCategories(): Promise<ToolCategoryRecord[]> {
    return this.db
      .select()
      .from(schema.toolCategories)
      .orderBy(asc(schema.toolCategories.sortOrder));
  }

  async upsertToolCategories(cats: ToolCategoryRecord[]): Promise<void> {
    for (const c of cats) {
      await this.db
        .insert(schema.toolCategories)
        .values(c)
        .onDuplicateKeyUpdate({
          set: {
            name: c.name,
            shortName: c.shortName,
            description: c.description,
            url: c.url,
            sortOrder: c.sortOrder,
          },
        });
    }
  }

  async listTools(filter?: {
    categorySlug?: string;
    status?: string;
    query?: string;
  }): Promise<ToolRecord[]> {
    const rows = await this.db.select().from(schema.tools).orderBy(asc(schema.tools.name));
    let out = rows.map(mapToolRow);
    if (filter?.categorySlug) {
      out = out.filter(
        (t) =>
          t.categorySlug === filter.categorySlug ||
          t.secondaryCategories.includes(filter.categorySlug!)
      );
    }
    if (filter?.status) out = out.filter((t) => t.availabilityStatus === filter.status);
    if (filter?.query?.trim()) {
      const q = filter.query.trim().toLowerCase();
      out = out.filter((t) =>
        `${t.name} ${t.slug} ${t.description} ${t.keywords.join(" ")}`.toLowerCase().includes(q)
      );
    }
    return out;
  }

  async findToolBySlug(slug: string): Promise<ToolRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.tools)
      .where(eq(schema.tools.slug, slug))
      .limit(1);
    return rows[0] ? mapToolRow(rows[0]) : null;
  }

  async upsertTools(tools: ToolRecord[]): Promise<void> {
    for (const t of tools) {
      await this.db
        .insert(schema.tools)
        .values({
          id: t.id,
          slug: t.slug,
          name: t.name,
          url: t.url,
          categorySlug: t.categorySlug,
          secondaryCategoriesJson: JSON.stringify(t.secondaryCategories),
          description: t.description,
          mainFunctionality: t.mainFunctionality,
          inputsOutputsJson: JSON.stringify(t.inputsOutputs),
          keywordsJson: JSON.stringify(t.keywords),
          relatedSlugsJson: JSON.stringify(t.relatedSlugs),
          supportedLanguagesJson: JSON.stringify(t.supportedLanguages),
          educationalTopicsJson: JSON.stringify(t.educationalTopics),
          privacyNote: t.privacyNote,
          disclaimer: t.disclaimer,
          availabilityStatus: t.availabilityStatus,
          lastVerifiedAt: t.lastVerifiedAt,
          sourceMethod: t.sourceMethod,
          updatedAt: t.updatedAt,
        })
        .onDuplicateKeyUpdate({
          set: {
            name: t.name,
            url: t.url,
            categorySlug: t.categorySlug,
            secondaryCategoriesJson: JSON.stringify(t.secondaryCategories),
            description: t.description,
            mainFunctionality: t.mainFunctionality,
            inputsOutputsJson: JSON.stringify(t.inputsOutputs),
            keywordsJson: JSON.stringify(t.keywords),
            relatedSlugsJson: JSON.stringify(t.relatedSlugs),
            supportedLanguagesJson: JSON.stringify(t.supportedLanguages),
            educationalTopicsJson: JSON.stringify(t.educationalTopics),
            privacyNote: t.privacyNote,
            disclaimer: t.disclaimer,
            availabilityStatus: t.availabilityStatus,
            lastVerifiedAt: t.lastVerifiedAt,
            sourceMethod: t.sourceMethod,
            updatedAt: t.updatedAt,
          },
        });
    }
  }

  async markToolsUnavailable(slugs: string[], verifiedAt: string): Promise<void> {
    if (slugs.length === 0) return;
    await this.db
      .update(schema.tools)
      .set({ availabilityStatus: "unavailable", lastVerifiedAt: verifiedAt, updatedAt: verifiedAt })
      .where(inArray(schema.tools.slug, slugs));
  }

  // Content Categories
  async listContentCategories(): Promise<ContentCategoryRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.contentCategories)
      .orderBy(asc(schema.contentCategories.sortOrder));
    return rows.map((r) => ({ ...r, locale: r.locale as SupportedLocale }));
  }

  async findContentCategoryBySlug(slug: string): Promise<ContentCategoryRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.contentCategories)
      .where(eq(schema.contentCategories.slug, slug))
      .limit(1);
    return rows[0] ? { ...rows[0], locale: rows[0].locale as SupportedLocale } : null;
  }

  async upsertContentCategories(cats: ContentCategoryRecord[]): Promise<void> {
    for (const c of cats) {
      await this.db
        .insert(schema.contentCategories)
        .values(c)
        .onDuplicateKeyUpdate({
          set: {
            name: c.name,
            routePrefix: c.routePrefix,
            shortDescription: c.shortDescription,
            description: c.description,
            locale: c.locale,
            requiresExtraReview: c.requiresExtraReview,
            sortOrder: c.sortOrder,
          },
        });
    }
  }

  // Topic Clusters & Topics
  async listTopicClusters(): Promise<TopicClusterRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.topicClusters)
      .orderBy(asc(schema.topicClusters.title));
    return rows.map((r) => ({
      ...r,
      primaryToolSlug: r.primaryToolSlug ?? null,
      pillarArticleSlug: r.pillarArticleSlug ?? null,
      locale: r.locale as SupportedLocale,
    }));
  }

  async findTopicClusterBySlug(slug: string): Promise<TopicClusterRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.topicClusters)
      .where(eq(schema.topicClusters.slug, slug))
      .limit(1);
    const r = rows[0];
    return r
      ? {
          ...r,
          primaryToolSlug: r.primaryToolSlug ?? null,
          pillarArticleSlug: r.pillarArticleSlug ?? null,
          locale: r.locale as SupportedLocale,
        }
      : null;
  }

  async upsertTopicCluster(cluster: TopicClusterRecord): Promise<TopicClusterRecord> {
    await this.db
      .insert(schema.topicClusters)
      .values(cluster)
      .onDuplicateKeyUpdate({
        set: {
          title: cluster.title,
          description: cluster.description,
          categorySlug: cluster.categorySlug,
          primaryToolSlug: cluster.primaryToolSlug,
          pillarArticleSlug: cluster.pillarArticleSlug,
          locale: cluster.locale,
          updatedAt: cluster.updatedAt,
        },
      });
    return (await this.findTopicClusterBySlug(cluster.slug)) ?? cluster;
  }

  async listTopics(filter?: {
    status?: string;
    categorySlug?: string;
    clusterId?: string;
  }): Promise<TopicRecord[]> {
    const conds = [];
    if (filter?.status) conds.push(eq(schema.topics.status, filter.status));
    if (filter?.categorySlug) conds.push(eq(schema.topics.categorySlug, filter.categorySlug));
    if (filter?.clusterId) conds.push(eq(schema.topics.clusterId, filter.clusterId));
    const q = this.db.select().from(schema.topics);
    const rows =
      conds.length > 0
        ? await q
            .where(and(...conds))
            .orderBy(desc(schema.topics.priority), desc(schema.topics.createdAt))
        : await q.orderBy(desc(schema.topics.priority), desc(schema.topics.createdAt));
    return rows.map(mapTopicRow);
  }

  async findTopicById(id: string): Promise<TopicRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.topics)
      .where(eq(schema.topics.id, id))
      .limit(1);
    return rows[0] ? mapTopicRow(rows[0]) : null;
  }

  async findTopicByDedupeKey(dedupeKey: string): Promise<TopicRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.topics)
      .where(eq(schema.topics.dedupeKey, dedupeKey))
      .limit(1);
    return rows[0] ? mapTopicRow(rows[0]) : null;
  }

  async createTopic(topic: TopicRecord): Promise<TopicRecord> {
    await this.db.insert(schema.topics).values({
      id: topic.id,
      slug: topic.slug,
      title: topic.title,
      angle: topic.angle,
      targetQuestion: topic.targetQuestion,
      categorySlug: topic.categorySlug,
      clusterId: topic.clusterId,
      toolSlugsJson: JSON.stringify(topic.toolSlugs),
      locale: topic.locale,
      priority: topic.priority,
      status: topic.status,
      rationale: topic.rationale,
      dedupeKey: topic.dedupeKey,
      isHighImpact: topic.isHighImpact,
      adminNotes: topic.adminNotes,
      createdAt: topic.createdAt,
      updatedAt: topic.updatedAt,
    });
    return topic;
  }

  async updateTopic(id: string, patch: Partial<TopicRecord>): Promise<TopicRecord | null> {
    const updateData: Record<string, unknown> = { ...patch };
    if (patch.toolSlugs) {
      updateData.toolSlugsJson = JSON.stringify(patch.toolSlugs);
      delete updateData.toolSlugs;
    }
    await this.db.update(schema.topics).set(updateData).where(eq(schema.topics.id, id));
    return this.findTopicById(id);
  }

  // Articles & Revisions
  async listArticles(filter?: ArticleFilter): Promise<ArticleRecord[]> {
    const conds = [];
    if (filter?.status) {
      if (Array.isArray(filter.status)) conds.push(inArray(schema.articles.status, filter.status));
      else conds.push(eq(schema.articles.status, filter.status));
    }
    if (filter?.categorySlug) conds.push(eq(schema.articles.categorySlug, filter.categorySlug));
    if (filter?.routePrefix) conds.push(eq(schema.articles.routePrefix, filter.routePrefix));
    if (filter?.locale) conds.push(eq(schema.articles.locale, filter.locale));
    if (filter?.clusterId) conds.push(eq(schema.articles.clusterId, filter.clusterId));

    const base = this.db.select().from(schema.articles);
    const rows =
      conds.length > 0
        ? await base
            .where(and(...conds))
            .orderBy(desc(schema.articles.publishedAt), desc(schema.articles.updatedAt))
        : await base.orderBy(desc(schema.articles.publishedAt), desc(schema.articles.updatedAt));

    let hydrated = await this.hydrateArticles(rows);
    if (filter?.toolSlug) {
      hydrated = hydrated.filter(
        (a) => a.primaryToolSlug === filter.toolSlug || a.toolSlugs.includes(filter.toolSlug!)
      );
    }
    if (filter?.query?.trim()) {
      const tokens = filter.query.trim().toLowerCase().split(/\s+/).filter(Boolean);
      hydrated = hydrated.filter((a) => {
        const hay =
          `${a.title} ${a.excerpt} ${a.metaDescription} ${a.tags.join(" ")} ${a.categorySlug} ${a.primaryToolSlug ?? ""} ${a.contentMarkdown}`.toLowerCase();
        return tokens.every((tok) => hay.includes(tok));
      });
    }
    if (filter?.offset && filter.offset > 0) hydrated = hydrated.slice(filter.offset);
    if (filter?.limit && filter.limit > 0) hydrated = hydrated.slice(0, filter.limit);
    return hydrated;
  }

  async countArticles(filter?: ArticleFilter): Promise<number> {
    if (!filter?.toolSlug && !filter?.query?.trim()) {
      const conds = [];
      if (filter?.status) {
        if (Array.isArray(filter.status))
          conds.push(inArray(schema.articles.status, filter.status));
        else conds.push(eq(schema.articles.status, filter.status));
      }
      if (filter?.categorySlug) conds.push(eq(schema.articles.categorySlug, filter.categorySlug));
      if (filter?.routePrefix) conds.push(eq(schema.articles.routePrefix, filter.routePrefix));
      if (filter?.locale) conds.push(eq(schema.articles.locale, filter.locale));
      if (filter?.clusterId) conds.push(eq(schema.articles.clusterId, filter.clusterId));
      const base = this.db.select({ id: schema.articles.id }).from(schema.articles);
      const rows = conds.length > 0 ? await base.where(and(...conds)) : await base;
      return rows.length;
    }
    const list = await this.listArticles({ ...filter, limit: undefined, offset: undefined });
    return list.length;
  }

  async findArticleById(id: string): Promise<ArticleRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.articles)
      .where(eq(schema.articles.id, id))
      .limit(1);
    const hydrated = await this.hydrateArticles(rows);
    return hydrated[0] ?? null;
  }

  async findArticleBySlug(slug: string): Promise<ArticleRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.articles)
      .where(eq(schema.articles.slug, slug))
      .limit(1);
    const hydrated = await this.hydrateArticles(rows);
    return hydrated[0] ?? null;
  }

  async createArticle(
    article: ArticleRecord,
    initialRevision?: ArticleRevisionRecord
  ): Promise<ArticleRecord> {
    await this.db.insert(schema.articles).values({
      id: article.id,
      slug: article.slug,
      routePrefix: article.routePrefix,
      title: article.title,
      seoTitle: article.seoTitle,
      metaDescription: article.metaDescription,
      excerpt: article.excerpt,
      contentMarkdown: article.contentMarkdown,
      status: article.status,
      locale: article.locale,
      categorySlug: article.categorySlug,
      clusterId: article.clusterId,
      topicId: article.topicId,
      primaryToolSlug: article.primaryToolSlug,
      faqsJson: JSON.stringify(article.faqs),
      furtherReadingJson: JSON.stringify(article.furtherReadingSlugs),
      calculationChecksJson: JSON.stringify(article.calculationChecks),
      codeChecksJson: JSON.stringify(article.codeChecks),
      readingTimeMinutes: article.readingTimeMinutes,
      wordCount: article.wordCount,
      provenanceType: article.provenanceType,
      provenanceNotes: article.provenanceNotes,
      generationModel: article.generationModel,
      isHighImpact: article.isHighImpact,
      qualityScore: article.qualityScore,
      qualityReportJson: article.qualityReport ? JSON.stringify(article.qualityReport) : null,
      originalityScore: article.originalityScore,
      requiresHumanReview: article.requiresHumanReview,
      approvedById: article.approvedById,
      approvedByName: article.approvedByName,
      approvedAt: article.approvedAt,
      publishedAt: article.publishedAt,
      lastVerifiedAt: article.lastVerifiedAt,
      currentVersion: article.currentVersion,
      authorName: article.authorName,
      createdAt: article.createdAt,
      updatedAt: article.updatedAt,
    });
    await this.syncArticleRelations(article);
    if (initialRevision) {
      await this.db.insert(schema.articleRevisions).values(initialRevision);
    }
    return article;
  }

  async updateArticle(
    id: string,
    patch: Partial<ArticleRecord>,
    revision?: ArticleRevisionRecord
  ): Promise<ArticleRecord | null> {
    const existing = await this.findArticleById(id);
    if (!existing) return null;
    const merged: ArticleRecord = { ...existing, ...patch };
    await this.db
      .update(schema.articles)
      .set({
        slug: merged.slug,
        routePrefix: merged.routePrefix,
        title: merged.title,
        seoTitle: merged.seoTitle,
        metaDescription: merged.metaDescription,
        excerpt: merged.excerpt,
        contentMarkdown: merged.contentMarkdown,
        status: merged.status,
        locale: merged.locale,
        categorySlug: merged.categorySlug,
        clusterId: merged.clusterId,
        topicId: merged.topicId,
        primaryToolSlug: merged.primaryToolSlug,
        faqsJson: JSON.stringify(merged.faqs),
        furtherReadingJson: JSON.stringify(merged.furtherReadingSlugs),
        calculationChecksJson: JSON.stringify(merged.calculationChecks),
        codeChecksJson: JSON.stringify(merged.codeChecks),
        readingTimeMinutes: merged.readingTimeMinutes,
        wordCount: merged.wordCount,
        provenanceType: merged.provenanceType,
        provenanceNotes: merged.provenanceNotes,
        generationModel: merged.generationModel,
        isHighImpact: merged.isHighImpact,
        qualityScore: merged.qualityScore,
        qualityReportJson: merged.qualityReport ? JSON.stringify(merged.qualityReport) : null,
        originalityScore: merged.originalityScore,
        requiresHumanReview: merged.requiresHumanReview,
        approvedById: merged.approvedById,
        approvedByName: merged.approvedByName,
        approvedAt: merged.approvedAt,
        publishedAt: merged.publishedAt,
        lastVerifiedAt: merged.lastVerifiedAt,
        currentVersion: merged.currentVersion,
        authorName: merged.authorName,
        updatedAt: merged.updatedAt,
      })
      .where(eq(schema.articles.id, id));
    await this.syncArticleRelations(merged);
    if (revision) {
      await this.db.insert(schema.articleRevisions).values(revision);
    }
    return merged;
  }

  async deleteArticle(id: string): Promise<boolean> {
    const [res] = await this.db.delete(schema.articles).where(eq(schema.articles.id, id));
    return Number((res as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  async listArticleRevisions(articleId: string): Promise<ArticleRevisionRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.articleRevisions)
      .where(eq(schema.articleRevisions.articleId, articleId))
      .orderBy(desc(schema.articleRevisions.version));
    return rows.map((r) => ({ ...r, editedById: r.editedById ?? null }));
  }

  async listTags(): Promise<TagRecord[]> {
    return this.db.select().from(schema.articleTags).orderBy(asc(schema.articleTags.name));
  }

  // AI Jobs & Logs (with DB row locking for finite cron batches)
  async listAiJobs(filter?: {
    status?: JobStatus;
    limit?: number;
  }): Promise<AiGenerationJobRecord[]> {
    const base = this.db.select().from(schema.aiGenerationJobs);
    const rows = filter?.status
      ? await base
          .where(eq(schema.aiGenerationJobs.status, filter.status))
          .orderBy(desc(schema.aiGenerationJobs.priority), desc(schema.aiGenerationJobs.createdAt))
      : await base.orderBy(
          desc(schema.aiGenerationJobs.priority),
          desc(schema.aiGenerationJobs.createdAt)
        );
    const mapped = rows.map(mapJobRow);
    return filter?.limit ? mapped.slice(0, filter.limit) : mapped;
  }

  async findAiJobByDedupeKey(dedupeKey: string): Promise<AiGenerationJobRecord | null> {
    const rows = await this.db
      .select()
      .from(schema.aiGenerationJobs)
      .where(eq(schema.aiGenerationJobs.dedupeKey, dedupeKey))
      .limit(1);
    return rows[0] ? mapJobRow(rows[0]) : null;
  }

  async createAiJob(job: AiGenerationJobRecord): Promise<AiGenerationJobRecord> {
    const existing = await this.findAiJobByDedupeKey(job.dedupeKey);
    if (existing) {
      if (existing.status === "failed" || existing.status === "cancelled") {
        await this.db
          .update(schema.aiGenerationJobs)
          .set({
            status: "pending",
            attempts: 0,
            lastError: null,
            scheduledFor: job.scheduledFor,
            payloadJson: JSON.stringify(job.payload),
            updatedAt: job.updatedAt,
          })
          .where(eq(schema.aiGenerationJobs.id, existing.id));
        return {
          ...existing,
          status: "pending",
          attempts: 0,
          lastError: null,
          scheduledFor: job.scheduledFor,
          payload: job.payload,
          updatedAt: job.updatedAt,
        };
      }
      throw new Error("JOB_DUPLICATE");
    }
    await this.db.insert(schema.aiGenerationJobs).values({
      id: job.id,
      jobType: job.jobType,
      status: job.status,
      topicId: job.topicId,
      articleId: job.articleId,
      sectionHeading: job.sectionHeading,
      payloadJson: JSON.stringify(job.payload),
      dedupeKey: job.dedupeKey,
      attempts: job.attempts,
      maxAttempts: job.maxAttempts,
      priority: job.priority,
      scheduledFor: job.scheduledFor,
      lockedBy: job.lockedBy,
      lockedUntil: job.lockedUntil,
      lastError: job.lastError,
      resultSummary: job.resultSummary,
      createdAt: job.createdAt,
      updatedAt: job.updatedAt,
    });
    return job;
  }

  async claimNextPendingJobs(
    workerId: string,
    limit: number,
    nowIso: string,
    lockUntilIso: string
  ): Promise<AiGenerationJobRecord[]> {
    return this.db.transaction(async (tx) => {
      const candidates = await tx
        .select()
        .from(schema.aiGenerationJobs)
        .where(
          or(
            and(
              eq(schema.aiGenerationJobs.status, "pending"),
              lte(schema.aiGenerationJobs.scheduledFor, nowIso)
            ),
            and(
              eq(schema.aiGenerationJobs.status, "processing"),
              lt(schema.aiGenerationJobs.lockedUntil, nowIso)
            )
          )
        )
        .orderBy(desc(schema.aiGenerationJobs.priority), asc(schema.aiGenerationJobs.scheduledFor))
        .limit(limit);

      const claimed: AiGenerationJobRecord[] = [];
      for (const row of candidates) {
        const [res] = await tx
          .update(schema.aiGenerationJobs)
          .set({
            status: "processing",
            lockedBy: workerId,
            lockedUntil: lockUntilIso,
            attempts: row.attempts + 1,
            updatedAt: nowIso,
          })
          .where(
            and(
              eq(schema.aiGenerationJobs.id, row.id),
              eq(schema.aiGenerationJobs.status, row.status)
            )
          );
        if (Number((res as { affectedRows?: number }).affectedRows ?? 0) === 1) {
          claimed.push(
            mapJobRow({
              ...row,
              status: "processing",
              lockedBy: workerId,
              lockedUntil: lockUntilIso,
              attempts: row.attempts + 1,
              updatedAt: nowIso,
            })
          );
        }
      }
      return claimed;
    });
  }

  async updateAiJob(
    id: string,
    patch: Partial<AiGenerationJobRecord>
  ): Promise<AiGenerationJobRecord | null> {
    const updateData: Record<string, unknown> = { ...patch };
    if (patch.payload) {
      updateData.payloadJson = JSON.stringify(patch.payload);
      delete updateData.payload;
    }
    await this.db
      .update(schema.aiGenerationJobs)
      .set(updateData)
      .where(eq(schema.aiGenerationJobs.id, id));
    const rows = await this.db
      .select()
      .from(schema.aiGenerationJobs)
      .where(eq(schema.aiGenerationJobs.id, id))
      .limit(1);
    return rows[0] ? mapJobRow(rows[0]) : null;
  }

  async listAiLogs(limit = 100): Promise<AiGenerationLogRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.aiGenerationLogs)
      .orderBy(desc(schema.aiGenerationLogs.createdAt))
      .limit(limit);
    return rows.map((r) => ({
      ...r,
      jobId: r.jobId ?? null,
      articleId: r.articleId ?? null,
      errorMessage: r.errorMessage ?? null,
      status: r.status as AiGenerationLogRecord["status"],
    }));
  }

  async getAiTokensUsedSince(sinceIso: string): Promise<number> {
    const rows = await this.db
      .select({ totalTokens: schema.aiGenerationLogs.totalTokens })
      .from(schema.aiGenerationLogs)
      .where(
        and(
          gte(schema.aiGenerationLogs.createdAt, sinceIso),
          eq(schema.aiGenerationLogs.status, "success")
        )
      );
    return rows.reduce((sum, r) => sum + r.totalTokens, 0);
  }

  async createAiLog(log: AiGenerationLogRecord): Promise<AiGenerationLogRecord> {
    await this.db.insert(schema.aiGenerationLogs).values(log);
    return log;
  }

  // Editorial Reviews
  async listEditorialReviews(articleId?: string): Promise<EditorialReviewRecord[]> {
    const base = this.db.select().from(schema.editorialReviews);
    const rows = articleId
      ? await base
          .where(eq(schema.editorialReviews.articleId, articleId))
          .orderBy(desc(schema.editorialReviews.createdAt))
      : await base.orderBy(desc(schema.editorialReviews.createdAt));
    return rows.map((r) => ({
      id: r.id,
      articleId: r.articleId,
      reviewerId: r.reviewerId ?? null,
      reviewerName: r.reviewerName,
      decision: r.decision as ReviewDecision,
      notes: r.notes,
      originalityScore: r.originalityScore ?? null,
      qualityScore: r.qualityScore ?? null,
      checksSnapshot: safeJsonParse<Record<string, unknown> | null>(r.checksSnapshotJson, null),
      createdAt: r.createdAt,
    }));
  }

  async createEditorialReview(review: EditorialReviewRecord): Promise<EditorialReviewRecord> {
    await this.db.insert(schema.editorialReviews).values({
      id: review.id,
      articleId: review.articleId,
      reviewerId: review.reviewerId,
      reviewerName: review.reviewerName,
      decision: review.decision,
      notes: review.notes,
      originalityScore: review.originalityScore,
      qualityScore: review.qualityScore,
      checksSnapshotJson: review.checksSnapshot ? JSON.stringify(review.checksSnapshot) : null,
      createdAt: review.createdAt,
    });
    return review;
  }

  // Publication Schedules
  async listPublicationSchedules(
    status?: "scheduled" | "published" | "cancelled"
  ): Promise<PublicationScheduleRecord[]> {
    const base = this.db.select().from(schema.publicationSchedule);
    const rows = status
      ? await base
          .where(eq(schema.publicationSchedule.status, status))
          .orderBy(asc(schema.publicationSchedule.publishAt))
      : await base.orderBy(asc(schema.publicationSchedule.publishAt));
    return rows.map((r) => ({
      ...r,
      status: r.status as PublicationScheduleRecord["status"],
      scheduledById: r.scheduledById ?? null,
    }));
  }

  async createPublicationSchedule(
    schedule: PublicationScheduleRecord
  ): Promise<PublicationScheduleRecord> {
    await this.db.insert(schema.publicationSchedule).values(schedule);
    return schedule;
  }

  async updatePublicationSchedule(
    id: string,
    patch: Partial<PublicationScheduleRecord>
  ): Promise<PublicationScheduleRecord | null> {
    await this.db
      .update(schema.publicationSchedule)
      .set(patch)
      .where(eq(schema.publicationSchedule.id, id));
    const rows = await this.db
      .select()
      .from(schema.publicationSchedule)
      .where(eq(schema.publicationSchedule.id, id))
      .limit(1);
    const r = rows[0];
    return r
      ? {
          ...r,
          status: r.status as PublicationScheduleRecord["status"],
          scheduledById: r.scheduledById ?? null,
        }
      : null;
  }

  // Asset Licences
  async listAssetLicences(): Promise<AssetLicenceRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.assetLicences)
      .orderBy(desc(schema.assetLicences.createdAt));
    return rows.map((r) => ({
      ...r,
      assetType: r.assetType as AssetLicenceRecord["assetType"],
      sourceType: r.sourceType as AssetLicenceRecord["sourceType"],
      sourceUrl: r.sourceUrl ?? null,
      licenceUrl: r.licenceUrl ?? null,
      attributionText: r.attributionText ?? null,
      usedInPath: r.usedInPath ?? null,
      notes: r.notes ?? null,
    }));
  }

  async createAssetLicence(asset: AssetLicenceRecord): Promise<AssetLicenceRecord> {
    await this.db.insert(schema.assetLicences).values(asset);
    return asset;
  }

  async updateAssetLicence(
    id: string,
    patch: Partial<AssetLicenceRecord>
  ): Promise<AssetLicenceRecord | null> {
    await this.db.update(schema.assetLicences).set(patch).where(eq(schema.assetLicences.id, id));
    const list = await this.listAssetLicences();
    return list.find((a) => a.id === id) ?? null;
  }

  async deleteAssetLicence(id: string): Promise<boolean> {
    const [res] = await this.db.delete(schema.assetLicences).where(eq(schema.assetLicences.id, id));
    return Number((res as { affectedRows?: number }).affectedRows ?? 0) > 0;
  }

  // Internal Links
  async listInternalLinks(sourceArticleId?: string): Promise<InternalLinkRecord[]> {
    const base = this.db.select().from(schema.internalLinks);
    const rows = sourceArticleId
      ? await base
          .where(eq(schema.internalLinks.sourceArticleId, sourceArticleId))
          .orderBy(asc(schema.internalLinks.targetUrl))
      : await base.orderBy(asc(schema.internalLinks.targetUrl));
    return rows.map((r) => ({
      ...r,
      targetType: r.targetType as InternalLinkRecord["targetType"],
      status: r.status as InternalLinkRecord["status"],
      lastCheckedAt: r.lastCheckedAt ?? null,
      httpStatus: r.httpStatus ?? null,
      notes: r.notes ?? null,
    }));
  }

  async replaceArticleInternalLinks(
    sourceArticleId: string,
    links: InternalLinkRecord[]
  ): Promise<void> {
    await this.db
      .delete(schema.internalLinks)
      .where(eq(schema.internalLinks.sourceArticleId, sourceArticleId));
    if (links.length > 0) {
      await this.db.insert(schema.internalLinks).values(links);
    }
  }

  async updateInternalLink(
    id: string,
    patch: Partial<InternalLinkRecord>
  ): Promise<InternalLinkRecord | null> {
    await this.db.update(schema.internalLinks).set(patch).where(eq(schema.internalLinks.id, id));
    const rows = await this.db
      .select()
      .from(schema.internalLinks)
      .where(eq(schema.internalLinks.id, id))
      .limit(1);
    const r = rows[0];
    return r
      ? {
          ...r,
          targetType: r.targetType as InternalLinkRecord["targetType"],
          status: r.status as InternalLinkRecord["status"],
          lastCheckedAt: r.lastCheckedAt ?? null,
          httpStatus: r.httpStatus ?? null,
          notes: r.notes ?? null,
        }
      : null;
  }

  // Content Update History
  async listContentUpdateHistory(
    articleId?: string,
    limit = 100
  ): Promise<ContentUpdateHistoryRecord[]> {
    const base = this.db.select().from(schema.contentUpdateHistory);
    const rows = articleId
      ? await base
          .where(eq(schema.contentUpdateHistory.articleId, articleId))
          .orderBy(desc(schema.contentUpdateHistory.createdAt))
          .limit(limit)
      : await base.orderBy(desc(schema.contentUpdateHistory.createdAt)).limit(limit);
    return rows.map((r) => ({ ...r, actorId: r.actorId ?? null }));
  }

  async addContentUpdateHistory(
    entry: ContentUpdateHistoryRecord
  ): Promise<ContentUpdateHistoryRecord> {
    await this.db.insert(schema.contentUpdateHistory).values(entry);
    return entry;
  }

  // Analytics
  async recordAnalyticsEvent(event: AnalyticsEventRecord): Promise<void> {
    await this.db.insert(schema.analyticsEvents).values(event);
  }

  async getAnalyticsSummary(sinceIso?: string): Promise<AnalyticsSummary> {
    const base = this.db.select().from(schema.analyticsEvents);
    const events = sinceIso
      ? await base.where(gte(schema.analyticsEvents.createdAt, sinceIso))
      : await base;

    let totalViews = 0;
    let totalToolClicks = 0;
    const articleViews = new Map<string, number>();
    const articleClicks = new Map<string, number>();
    const toolClicks = new Map<string, number>();
    const catViews = new Map<string, number>();
    const searchCounts = new Map<string, number>();

    for (const ev of events) {
      if (ev.eventType === "article_view") {
        totalViews++;
        if (ev.articleSlug)
          articleViews.set(ev.articleSlug, (articleViews.get(ev.articleSlug) ?? 0) + 1);
        if (ev.categorySlug)
          catViews.set(ev.categorySlug, (catViews.get(ev.categorySlug) ?? 0) + 1);
      } else if (ev.eventType === "tool_click") {
        totalToolClicks++;
        if (ev.toolSlug) toolClicks.set(ev.toolSlug, (toolClicks.get(ev.toolSlug) ?? 0) + 1);
        if (ev.articleSlug)
          articleClicks.set(ev.articleSlug, (articleClicks.get(ev.articleSlug) ?? 0) + 1);
      } else if (ev.eventType === "category_view" && ev.categorySlug) {
        catViews.set(ev.categorySlug, (catViews.get(ev.categorySlug) ?? 0) + 1);
      } else if (ev.eventType === "search_query" && ev.searchQuery) {
        const q = ev.searchQuery.trim().toLowerCase();
        if (q) searchCounts.set(q, (searchCounts.get(q) ?? 0) + 1);
      }
    }

    const articleKeys = new Set([...articleViews.keys(), ...articleClicks.keys()]);
    return {
      totalViews,
      totalToolClicks,
      conversionRatePercent:
        totalViews > 0 ? Math.round((totalToolClicks / totalViews) * 1000) / 10 : 0,
      topArticles: [...articleKeys]
        .map((slug) => ({
          slug,
          views: articleViews.get(slug) ?? 0,
          toolClicks: articleClicks.get(slug) ?? 0,
        }))
        .sort((a, b) => b.views - a.views || b.toolClicks - a.toolClicks)
        .slice(0, 15),
      topTools: [...toolClicks.entries()]
        .map(([slug, clicks]) => ({ slug, clicks }))
        .sort((a, b) => b.clicks - a.clicks)
        .slice(0, 15),
      topCategories: [...catViews.entries()]
        .map(([slug, views]) => ({ slug, views }))
        .sort((a, b) => b.views - a.views)
        .slice(0, 10),
      topSearchQueries: [...searchCounts.entries()]
        .map(([query, count]) => ({ query, count }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
    };
  }

  async pruneAnalyticsEvents(beforeIso: string): Promise<number> {
    const [res] = await this.db
      .delete(schema.analyticsEvents)
      .where(lt(schema.analyticsEvents.createdAt, beforeIso));
    return Number((res as { affectedRows?: number }).affectedRows ?? 0);
  }

  // System Settings
  async listSystemSettings(): Promise<SystemSettingRecord[]> {
    const rows = await this.db
      .select()
      .from(schema.systemSettings)
      .orderBy(asc(schema.systemSettings.key));
    return rows.map((r) => ({ ...r, updatedBy: r.updatedBy ?? null }));
  }

  async getSystemSetting(key: string): Promise<string | null> {
    const rows = await this.db
      .select()
      .from(schema.systemSettings)
      .where(eq(schema.systemSettings.key, key))
      .limit(1);
    return rows[0]?.value ?? null;
  }

  async upsertSystemSetting(setting: SystemSettingRecord): Promise<SystemSettingRecord> {
    await this.db
      .insert(schema.systemSettings)
      .values(setting)
      .onDuplicateKeyUpdate({
        set: {
          value: setting.value,
          description: setting.description,
          updatedBy: setting.updatedBy,
          updatedAt: setting.updatedAt,
        },
      });
    return setting;
  }

  async countActiveOwners(): Promise<number> {
    const rows = await this.db
      .select({ id: schema.adminUsers.id })
      .from(schema.adminUsers)
      .where(and(eq(schema.adminUsers.active, true), eq(schema.adminUsers.role, "owner")));
    return rows.length;
  }

  async hasRole(userId: string, allowed: AdminRole[]): Promise<boolean> {
    const user = await this.findAdminById(userId);
    return Boolean(user && user.active && allowed.includes(user.role));
  }
}
