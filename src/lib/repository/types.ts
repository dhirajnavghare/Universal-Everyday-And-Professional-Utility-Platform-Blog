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
  ContentCategoryRecord,
  ContentUpdateHistoryRecord,
  EditorialReviewRecord,
  InternalLinkRecord,
  JobStatus,
  PublicationScheduleRecord,
  SupportedLocale,
  SystemSettingRecord,
  TagRecord,
  ToolCategoryRecord,
  ToolRecord,
  TopicClusterRecord,
  TopicRecord,
} from "@/lib/types";

export interface ArticleFilter {
  status?: ArticleStatus | ArticleStatus[];
  categorySlug?: string;
  routePrefix?: string;
  locale?: SupportedLocale;
  toolSlug?: string;
  clusterId?: string;
  query?: string;
  limit?: number;
  offset?: number;
}

export interface AnalyticsSummary {
  totalViews: number;
  totalToolClicks: number;
  conversionRatePercent: number;
  topArticles: Array<{ slug: string; views: number; toolClicks: number }>;
  topTools: Array<{ slug: string; clicks: number }>;
  topCategories: Array<{ slug: string; views: number }>;
  topSearchQueries: Array<{ query: string; count: number }>;
}

export interface BlogRepository {
  readonly mode: "mysql" | "file";

  // Admin Users & Sessions
  listAdminUsers(): Promise<AdminUserRecord[]>;
  findAdminByEmail(email: string): Promise<AdminUserRecord | null>;
  findAdminById(id: string): Promise<AdminUserRecord | null>;
  createAdminUser(user: AdminUserRecord): Promise<AdminUserRecord>;
  updateAdminUser(
    id: string,
    patch: Partial<
      Pick<
        AdminUserRecord,
        "name" | "role" | "active" | "passwordHash" | "lastLoginAt" | "updatedAt"
      >
    >
  ): Promise<AdminUserRecord | null>;

  createAdminSession(session: AdminSessionRecord): Promise<AdminSessionRecord>;
  findAdminSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null>;
  deleteAdminSession(id: string): Promise<void>;
  deleteExpiredSessions(nowIso: string): Promise<number>;

  // Tool Categories & Tools
  listToolCategories(): Promise<ToolCategoryRecord[]>;
  upsertToolCategories(cats: ToolCategoryRecord[]): Promise<void>;
  listTools(filter?: {
    categorySlug?: string;
    status?: string;
    query?: string;
  }): Promise<ToolRecord[]>;
  findToolBySlug(slug: string): Promise<ToolRecord | null>;
  upsertTools(tools: ToolRecord[]): Promise<void>;
  markToolsUnavailable(slugs: string[], verifiedAt: string): Promise<void>;

  // Content Categories
  listContentCategories(): Promise<ContentCategoryRecord[]>;
  findContentCategoryBySlug(slug: string): Promise<ContentCategoryRecord | null>;
  upsertContentCategories(cats: ContentCategoryRecord[]): Promise<void>;

  // Topic Clusters & Topics
  listTopicClusters(): Promise<TopicClusterRecord[]>;
  findTopicClusterBySlug(slug: string): Promise<TopicClusterRecord | null>;
  upsertTopicCluster(cluster: TopicClusterRecord): Promise<TopicClusterRecord>;
  listTopics(filter?: {
    status?: string;
    categorySlug?: string;
    clusterId?: string;
  }): Promise<TopicRecord[]>;
  findTopicById(id: string): Promise<TopicRecord | null>;
  findTopicByDedupeKey(dedupeKey: string): Promise<TopicRecord | null>;
  createTopic(topic: TopicRecord): Promise<TopicRecord>;
  updateTopic(id: string, patch: Partial<TopicRecord>): Promise<TopicRecord | null>;

  // Articles & Revisions
  listArticles(filter?: ArticleFilter): Promise<ArticleRecord[]>;
  countArticles(filter?: ArticleFilter): Promise<number>;
  findArticleById(id: string): Promise<ArticleRecord | null>;
  findArticleBySlug(slug: string): Promise<ArticleRecord | null>;
  createArticle(
    article: ArticleRecord,
    initialRevision?: ArticleRevisionRecord
  ): Promise<ArticleRecord>;
  updateArticle(
    id: string,
    patch: Partial<ArticleRecord>,
    revision?: ArticleRevisionRecord
  ): Promise<ArticleRecord | null>;
  deleteArticle(id: string): Promise<boolean>;
  listArticleRevisions(articleId: string): Promise<ArticleRevisionRecord[]>;
  listTags(): Promise<TagRecord[]>;

  // AI Jobs & Logs
  listAiJobs(filter?: { status?: JobStatus; limit?: number }): Promise<AiGenerationJobRecord[]>;
  findAiJobByDedupeKey(dedupeKey: string): Promise<AiGenerationJobRecord | null>;
  createAiJob(job: AiGenerationJobRecord): Promise<AiGenerationJobRecord>;
  claimNextPendingJobs(
    workerId: string,
    limit: number,
    nowIso: string,
    lockUntilIso: string
  ): Promise<AiGenerationJobRecord[]>;
  updateAiJob(
    id: string,
    patch: Partial<AiGenerationJobRecord>
  ): Promise<AiGenerationJobRecord | null>;
  listAiLogs(limit?: number): Promise<AiGenerationLogRecord[]>;
  getAiTokensUsedSince(sinceIso: string): Promise<number>;
  createAiLog(log: AiGenerationLogRecord): Promise<AiGenerationLogRecord>;

  // Editorial Reviews
  listEditorialReviews(articleId?: string): Promise<EditorialReviewRecord[]>;
  createEditorialReview(review: EditorialReviewRecord): Promise<EditorialReviewRecord>;

  // Publication Schedule
  listPublicationSchedules(
    status?: "scheduled" | "published" | "cancelled"
  ): Promise<PublicationScheduleRecord[]>;
  createPublicationSchedule(
    schedule: PublicationScheduleRecord
  ): Promise<PublicationScheduleRecord>;
  updatePublicationSchedule(
    id: string,
    patch: Partial<PublicationScheduleRecord>
  ): Promise<PublicationScheduleRecord | null>;

  // Asset Licences
  listAssetLicences(): Promise<AssetLicenceRecord[]>;
  createAssetLicence(asset: AssetLicenceRecord): Promise<AssetLicenceRecord>;
  updateAssetLicence(
    id: string,
    patch: Partial<AssetLicenceRecord>
  ): Promise<AssetLicenceRecord | null>;
  deleteAssetLicence(id: string): Promise<boolean>;

  // Internal Links
  listInternalLinks(sourceArticleId?: string): Promise<InternalLinkRecord[]>;
  replaceArticleInternalLinks(sourceArticleId: string, links: InternalLinkRecord[]): Promise<void>;
  updateInternalLink(
    id: string,
    patch: Partial<InternalLinkRecord>
  ): Promise<InternalLinkRecord | null>;

  // Content Update History (Audit Log)
  listContentUpdateHistory(
    articleId?: string,
    limit?: number
  ): Promise<ContentUpdateHistoryRecord[]>;
  addContentUpdateHistory(entry: ContentUpdateHistoryRecord): Promise<ContentUpdateHistoryRecord>;

  // Analytics
  recordAnalyticsEvent(event: AnalyticsEventRecord): Promise<void>;
  getAnalyticsSummary(sinceIso?: string): Promise<AnalyticsSummary>;
  pruneAnalyticsEvents(beforeIso: string): Promise<number>;

  // System Settings
  listSystemSettings(): Promise<SystemSettingRecord[]>;
  getSystemSetting(key: string): Promise<string | null>;
  upsertSystemSetting(setting: SystemSettingRecord): Promise<SystemSettingRecord>;

  // Convenience role count
  countActiveOwners(): Promise<number>;
  hasRole(userId: string, allowed: AdminRole[]): Promise<boolean>;
}
