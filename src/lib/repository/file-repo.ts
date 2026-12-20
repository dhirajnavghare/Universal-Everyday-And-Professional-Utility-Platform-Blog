import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { hasPrototypePollutionKey } from "@/lib/security";
import { newId, slugify } from "@/lib/utils";
import type {
  AdminRole,
  AdminSessionRecord,
  AdminUserRecord,
  AiGenerationJobRecord,
  AiGenerationLogRecord,
  AnalyticsEventRecord,
  ArticleRecord,
  ArticleRevisionRecord,
  AssetLicenceRecord,
  ContentCategoryRecord,
  ContentUpdateHistoryRecord,
  EditorialReviewRecord,
  InternalLinkRecord,
  JobStatus,
  PublicationScheduleRecord,
  SystemSettingRecord,
  TagRecord,
  ToolCategoryRecord,
  ToolRecord,
  TopicClusterRecord,
  TopicRecord,
} from "@/lib/types";
import type { AnalyticsSummary, ArticleFilter, BlogRepository } from "./types";

interface FileDbShape {
  adminUsers: AdminUserRecord[];
  adminSessions: AdminSessionRecord[];
  toolCategories: ToolCategoryRecord[];
  tools: ToolRecord[];
  contentCategories: ContentCategoryRecord[];
  topicClusters: TopicClusterRecord[];
  topics: TopicRecord[];
  articles: ArticleRecord[];
  articleRevisions: ArticleRevisionRecord[];
  tags: TagRecord[];
  aiJobs: AiGenerationJobRecord[];
  aiLogs: AiGenerationLogRecord[];
  editorialReviews: EditorialReviewRecord[];
  publicationSchedules: PublicationScheduleRecord[];
  assetLicences: AssetLicenceRecord[];
  internalLinks: InternalLinkRecord[];
  contentUpdateHistory: ContentUpdateHistoryRecord[];
  analyticsEvents: AnalyticsEventRecord[];
  systemSettings: SystemSettingRecord[];
}

function emptyDb(): FileDbShape {
  return {
    adminUsers: [],
    adminSessions: [],
    toolCategories: [],
    tools: [],
    contentCategories: [],
    topicClusters: [],
    topics: [],
    articles: [],
    articleRevisions: [],
    tags: [],
    aiJobs: [],
    aiLogs: [],
    editorialReviews: [],
    publicationSchedules: [],
    assetLicences: [],
    internalLinks: [],
    contentUpdateHistory: [],
    analyticsEvents: [],
    systemSettings: [],
  };
}

function filterArticlesInMemory(list: ArticleRecord[], filter?: ArticleFilter): ArticleRecord[] {
  let out = list;
  if (filter?.status) {
    const allowed = Array.isArray(filter.status) ? filter.status : [filter.status];
    const set = new Set(allowed);
    out = out.filter((a) => set.has(a.status));
  }
  if (filter?.categorySlug) {
    out = out.filter((a) => a.categorySlug === filter.categorySlug);
  }
  if (filter?.routePrefix) {
    out = out.filter((a) => a.routePrefix === filter.routePrefix);
  }
  if (filter?.locale) {
    out = out.filter((a) => a.locale === filter.locale);
  }
  if (filter?.toolSlug) {
    out = out.filter(
      (a) => a.primaryToolSlug === filter.toolSlug || a.toolSlugs.includes(filter.toolSlug!)
    );
  }
  if (filter?.clusterId) {
    out = out.filter((a) => a.clusterId === filter.clusterId);
  }
  if (filter?.query?.trim()) {
    const q = filter.query.trim().toLowerCase();
    const tokens = q.split(/\s+/).filter(Boolean);
    out = out.filter((a) => {
      const hay =
        `${a.title} ${a.excerpt} ${a.metaDescription} ${a.tags.join(" ")} ${a.categorySlug} ${a.primaryToolSlug ?? ""} ${a.contentMarkdown}`.toLowerCase();
      return tokens.every((tok) => hay.includes(tok));
    });
  }
  out = [...out].sort((a, b) => {
    const da = a.publishedAt || a.updatedAt;
    const db = b.publishedAt || b.updatedAt;
    return db.localeCompare(da);
  });
  if (filter?.offset && filter.offset > 0) {
    out = out.slice(filter.offset);
  }
  if (filter?.limit && filter.limit > 0) {
    out = out.slice(0, filter.limit);
  }
  return out;
}

export class FileBlogRepository implements BlogRepository {
  readonly mode = "file" as const;
  private readonly dir: string;
  private readonly filePath: string;
  private writeChain: Promise<unknown> = Promise.resolve();
  private cache: { mtimeMs: number; size: number; db: FileDbShape } | null = null;
  private batchDepth = 0;
  private batchDirty = false;
  private batchDb: FileDbShape | null = null;

  constructor(dataDir?: string) {
    this.dir = dataDir || path.resolve(process.cwd(), process.env.LOCAL_DATA_DIR || ".local-data");
    this.filePath = path.join(this.dir, "dhiraj-blog-db.json");
  }

  /**
   * Batches multiple mutations (e.g. initial seeding) into a single atomic disk write.
   * Discards in-memory dirty state if the callback throws so partial writes never persist.
   */
  async withBatch<T>(fn: () => Promise<T>): Promise<T> {
    if (this.batchDepth === 0) {
      this.batchDb = await this.readDb();
      this.batchDirty = false;
    }
    this.batchDepth++;
    try {
      const result = await fn();
      if (this.batchDepth === 1 && this.batchDirty && this.batchDb) {
        const snapshot = this.batchDb;
        await this.runExclusive(() => this.flushToDisk(snapshot));
      }
      return result;
    } catch (err) {
      if (this.batchDepth === 1) {
        this.cache = null;
      }
      throw err;
    } finally {
      this.batchDepth--;
      if (this.batchDepth === 0) {
        this.batchDb = null;
        this.batchDirty = false;
      }
    }
  }

  private async readDb(): Promise<FileDbShape> {
    if (this.batchDepth > 0 && this.batchDb) {
      return this.batchDb;
    }
    let fh: fs.FileHandle | null = null;
    try {
      fh = await fs.open(this.filePath, "r");
      const stat = await fh.stat();
      if (this.cache && this.cache.mtimeMs === stat.mtimeMs && this.cache.size === stat.size) {
        return this.cache.db;
      }
      const raw = await fh.readFile("utf8");
      const parsed = JSON.parse(raw) as Partial<FileDbShape>;
      if (hasPrototypePollutionKey(parsed)) {
        throw new Error("Refusing to load JSON store containing forbidden keys.");
      }
      const db = { ...emptyDb(), ...parsed };
      this.cache = { mtimeMs: stat.mtimeMs, size: stat.size, db };
      return db;
    } catch {
      this.cache = null;
      return emptyDb();
    } finally {
      await fh?.close().catch(() => undefined);
    }
  }

  private async flushToDisk(db: FileDbShape): Promise<void> {
    await fs.mkdir(this.dir, { recursive: true, mode: 0o700 });
    const nonce = crypto.randomBytes(8).toString("hex");
    const tmp = `${this.filePath}.${process.pid}.${nonce}.tmp`;
    try {
      await fs.writeFile(tmp, JSON.stringify(db, null, 2), { encoding: "utf8", mode: 0o600 });
      await fs.rename(tmp, this.filePath);
      const stat = await fs.stat(this.filePath);
      this.cache = { mtimeMs: stat.mtimeMs, size: stat.size, db };
    } catch (err) {
      this.cache = null;
      await fs.unlink(tmp).catch(() => undefined);
      throw err;
    }
  }

  private async writeDb(db: FileDbShape): Promise<void> {
    if (this.batchDepth > 0) {
      this.batchDb = db;
      this.batchDirty = true;
      return;
    }
    await this.flushToDisk(db);
  }

  private runExclusive<T>(fn: () => Promise<T>): Promise<T> {
    const next = this.writeChain.then(fn, fn);
    this.writeChain = next.then(
      () => undefined,
      () => undefined
    );
    return next;
  }

  private ensureTags(db: FileDbShape, tagNames: string[], timestamp: string) {
    const existing = new Map(db.tags.map((t) => [t.slug, t]));
    for (const rawName of tagNames) {
      const name = rawName.trim();
      const s = slugify(name);
      if (!s || existing.has(s)) continue;
      const tag: TagRecord = { id: newId("tag"), slug: s, name, createdAt: timestamp };
      db.tags.push(tag);
      existing.set(s, tag);
    }
  }

  // Admin Users & Sessions
  async listAdminUsers(): Promise<AdminUserRecord[]> {
    const db = await this.readDb();
    return [...db.adminUsers].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  }

  async findAdminByEmail(email: string): Promise<AdminUserRecord | null> {
    const db = await this.readDb();
    return db.adminUsers.find((u) => u.email === email.trim().toLowerCase()) ?? null;
  }

  async findAdminById(id: string): Promise<AdminUserRecord | null> {
    const db = await this.readDb();
    return db.adminUsers.find((u) => u.id === id) ?? null;
  }

  async createAdminUser(user: AdminUserRecord): Promise<AdminUserRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const normalized = { ...user, email: user.email.trim().toLowerCase() };
      if (db.adminUsers.some((u) => u.email === normalized.email)) {
        throw new Error("EMAIL_EXISTS");
      }
      db.adminUsers.push(normalized);
      await this.writeDb(db);
      return normalized;
    });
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
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.adminUsers.findIndex((u) => u.id === id);
      if (idx === -1) return null;
      const updated = { ...db.adminUsers[idx]!, ...patch };
      db.adminUsers[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  async createAdminSession(session: AdminSessionRecord): Promise<AdminSessionRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.adminSessions.push(session);
      await this.writeDb(db);
      return session;
    });
  }

  async findAdminSessionByTokenHash(tokenHash: string): Promise<AdminSessionRecord | null> {
    const db = await this.readDb();
    return db.adminSessions.find((s) => s.tokenHash === tokenHash) ?? null;
  }

  async deleteAdminSession(id: string): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      db.adminSessions = db.adminSessions.filter((s) => s.id !== id);
      await this.writeDb(db);
    });
  }

  async deleteExpiredSessions(nowIso: string): Promise<number> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const before = db.adminSessions.length;
      db.adminSessions = db.adminSessions.filter((s) => s.expiresAt > nowIso);
      const removed = before - db.adminSessions.length;
      if (removed > 0) await this.writeDb(db);
      return removed;
    });
  }

  // Tool Categories & Tools
  async listToolCategories(): Promise<ToolCategoryRecord[]> {
    const db = await this.readDb();
    return [...db.toolCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async upsertToolCategories(cats: ToolCategoryRecord[]): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const map = new Map(db.toolCategories.map((c) => [c.slug, c]));
      for (const c of cats) map.set(c.slug, c);
      db.toolCategories = [...map.values()].sort((a, b) => a.sortOrder - b.sortOrder);
      await this.writeDb(db);
    });
  }

  async listTools(filter?: {
    categorySlug?: string;
    status?: string;
    query?: string;
  }): Promise<ToolRecord[]> {
    const db = await this.readDb();
    let out = db.tools;
    if (filter?.categorySlug) {
      out = out.filter(
        (t) =>
          t.categorySlug === filter.categorySlug ||
          t.secondaryCategories.includes(filter.categorySlug!)
      );
    }
    if (filter?.status) {
      out = out.filter((t) => t.availabilityStatus === filter.status);
    }
    if (filter?.query?.trim()) {
      const q = filter.query.trim().toLowerCase();
      out = out.filter((t) =>
        `${t.name} ${t.slug} ${t.description} ${t.keywords.join(" ")}`.toLowerCase().includes(q)
      );
    }
    return [...out].sort((a, b) => a.name.localeCompare(b.name));
  }

  async findToolBySlug(slug: string): Promise<ToolRecord | null> {
    const db = await this.readDb();
    return db.tools.find((t) => t.slug === slug) ?? null;
  }

  async upsertTools(tools: ToolRecord[]): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const map = new Map(db.tools.map((t) => [t.slug, t]));
      for (const t of tools) {
        const existing = map.get(t.slug);
        map.set(t.slug, existing ? { ...t, id: existing.id } : t);
      }
      db.tools = [...map.values()];
      await this.writeDb(db);
    });
  }

  async markToolsUnavailable(slugs: string[], verifiedAt: string): Promise<void> {
    if (slugs.length === 0) return;
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const set = new Set(slugs);
      db.tools = db.tools.map((t) =>
        set.has(t.slug)
          ? {
              ...t,
              availabilityStatus: "unavailable",
              lastVerifiedAt: verifiedAt,
              updatedAt: verifiedAt,
            }
          : t
      );
      await this.writeDb(db);
    });
  }

  // Content Categories
  async listContentCategories(): Promise<ContentCategoryRecord[]> {
    const db = await this.readDb();
    return [...db.contentCategories].sort((a, b) => a.sortOrder - b.sortOrder);
  }

  async findContentCategoryBySlug(slug: string): Promise<ContentCategoryRecord | null> {
    const db = await this.readDb();
    return db.contentCategories.find((c) => c.slug === slug) ?? null;
  }

  async upsertContentCategories(cats: ContentCategoryRecord[]): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      const map = new Map(db.contentCategories.map((c) => [c.slug, c]));
      for (const c of cats) {
        const existing = map.get(c.slug);
        map.set(c.slug, existing ? { ...c, id: existing.id, createdAt: existing.createdAt } : c);
      }
      db.contentCategories = [...map.values()].sort((a, b) => a.sortOrder - b.sortOrder);
      await this.writeDb(db);
    });
  }

  // Topic Clusters & Topics
  async listTopicClusters(): Promise<TopicClusterRecord[]> {
    const db = await this.readDb();
    return [...db.topicClusters].sort((a, b) => a.title.localeCompare(b.title));
  }

  async findTopicClusterBySlug(slug: string): Promise<TopicClusterRecord | null> {
    const db = await this.readDb();
    return db.topicClusters.find((c) => c.slug === slug) ?? null;
  }

  async upsertTopicCluster(cluster: TopicClusterRecord): Promise<TopicClusterRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.topicClusters.findIndex((c) => c.slug === cluster.slug);
      if (idx === -1) {
        db.topicClusters.push(cluster);
        await this.writeDb(db);
        return cluster;
      }
      const merged = {
        ...db.topicClusters[idx]!,
        ...cluster,
        id: db.topicClusters[idx]!.id,
        createdAt: db.topicClusters[idx]!.createdAt,
      };
      db.topicClusters[idx] = merged;
      await this.writeDb(db);
      return merged;
    });
  }

  async listTopics(filter?: {
    status?: string;
    categorySlug?: string;
    clusterId?: string;
  }): Promise<TopicRecord[]> {
    const db = await this.readDb();
    let out = db.topics;
    if (filter?.status) out = out.filter((t) => t.status === filter.status);
    if (filter?.categorySlug) out = out.filter((t) => t.categorySlug === filter.categorySlug);
    if (filter?.clusterId) out = out.filter((t) => t.clusterId === filter.clusterId);
    return [...out].sort(
      (a, b) => b.priority - a.priority || b.createdAt.localeCompare(a.createdAt)
    );
  }

  async findTopicById(id: string): Promise<TopicRecord | null> {
    const db = await this.readDb();
    return db.topics.find((t) => t.id === id) ?? null;
  }

  async findTopicByDedupeKey(dedupeKey: string): Promise<TopicRecord | null> {
    const db = await this.readDb();
    return db.topics.find((t) => t.dedupeKey === dedupeKey) ?? null;
  }

  async createTopic(topic: TopicRecord): Promise<TopicRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      if (db.topics.some((t) => t.dedupeKey === topic.dedupeKey || t.slug === topic.slug)) {
        throw new Error("TOPIC_DUPLICATE");
      }
      db.topics.push(topic);
      await this.writeDb(db);
      return topic;
    });
  }

  async updateTopic(id: string, patch: Partial<TopicRecord>): Promise<TopicRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.topics.findIndex((t) => t.id === id);
      if (idx === -1) return null;
      const updated = { ...db.topics[idx]!, ...patch };
      db.topics[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  // Articles & Revisions
  async listArticles(filter?: ArticleFilter): Promise<ArticleRecord[]> {
    const db = await this.readDb();
    return filterArticlesInMemory(db.articles, filter);
  }

  async countArticles(filter?: ArticleFilter): Promise<number> {
    const db = await this.readDb();
    return filterArticlesInMemory(db.articles, { ...filter, limit: undefined, offset: undefined })
      .length;
  }

  async findArticleById(id: string): Promise<ArticleRecord | null> {
    const db = await this.readDb();
    return db.articles.find((a) => a.id === id) ?? null;
  }

  async findArticleBySlug(slug: string): Promise<ArticleRecord | null> {
    const db = await this.readDb();
    return db.articles.find((a) => a.slug === slug) ?? null;
  }

  async createArticle(
    article: ArticleRecord,
    initialRevision?: ArticleRevisionRecord
  ): Promise<ArticleRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      if (db.articles.some((a) => a.slug === article.slug)) {
        throw new Error("ARTICLE_SLUG_EXISTS");
      }
      db.articles.push(article);
      this.ensureTags(db, article.tags, article.createdAt);
      if (initialRevision) db.articleRevisions.push(initialRevision);
      await this.writeDb(db);
      return article;
    });
  }

  async updateArticle(
    id: string,
    patch: Partial<ArticleRecord>,
    revision?: ArticleRevisionRecord
  ): Promise<ArticleRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.articles.findIndex((a) => a.id === id);
      if (idx === -1) return null;
      const updated = { ...db.articles[idx]!, ...patch };
      db.articles[idx] = updated;
      if (patch.tags) this.ensureTags(db, patch.tags, updated.updatedAt);
      if (revision) db.articleRevisions.push(revision);
      await this.writeDb(db);
      return updated;
    });
  }

  async deleteArticle(id: string): Promise<boolean> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const before = db.articles.length;
      db.articles = db.articles.filter((a) => a.id !== id);
      if (db.articles.length === before) return false;
      db.articleRevisions = db.articleRevisions.filter((r) => r.articleId !== id);
      db.internalLinks = db.internalLinks.filter((l) => l.sourceArticleId !== id);
      db.editorialReviews = db.editorialReviews.filter((r) => r.articleId !== id);
      db.publicationSchedules = db.publicationSchedules.filter((s) => s.articleId !== id);
      db.contentUpdateHistory = db.contentUpdateHistory.filter((h) => h.articleId !== id);
      await this.writeDb(db);
      return true;
    });
  }

  async listArticleRevisions(articleId: string): Promise<ArticleRevisionRecord[]> {
    const db = await this.readDb();
    return db.articleRevisions
      .filter((r) => r.articleId === articleId)
      .sort((a, b) => b.version - a.version);
  }

  async listTags(): Promise<TagRecord[]> {
    const db = await this.readDb();
    return [...db.tags].sort((a, b) => a.name.localeCompare(b.name));
  }

  // AI Jobs & Logs
  async listAiJobs(filter?: {
    status?: JobStatus;
    limit?: number;
  }): Promise<AiGenerationJobRecord[]> {
    const db = await this.readDb();
    let out = db.aiJobs;
    if (filter?.status) out = out.filter((j) => j.status === filter.status);
    out = [...out].sort(
      (a, b) => b.priority - a.priority || b.createdAt.localeCompare(a.createdAt)
    );
    if (filter?.limit) out = out.slice(0, filter.limit);
    return out;
  }

  async findAiJobByDedupeKey(dedupeKey: string): Promise<AiGenerationJobRecord | null> {
    const db = await this.readDb();
    return db.aiJobs.find((j) => j.dedupeKey === dedupeKey) ?? null;
  }

  async createAiJob(job: AiGenerationJobRecord): Promise<AiGenerationJobRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const existing = db.aiJobs.find((j) => j.dedupeKey === job.dedupeKey);
      if (existing) {
        if (existing.status === "failed" || existing.status === "cancelled") {
          const reset: AiGenerationJobRecord = {
            ...existing,
            status: "pending",
            attempts: 0,
            lastError: null,
            scheduledFor: job.scheduledFor,
            payload: job.payload,
            updatedAt: job.updatedAt,
          };
          const idx = db.aiJobs.findIndex((j) => j.id === existing.id);
          db.aiJobs[idx] = reset;
          await this.writeDb(db);
          return reset;
        }
        throw new Error("JOB_DUPLICATE");
      }
      db.aiJobs.push(job);
      await this.writeDb(db);
      return job;
    });
  }

  async claimNextPendingJobs(
    workerId: string,
    limit: number,
    nowIso: string,
    lockUntilIso: string
  ): Promise<AiGenerationJobRecord[]> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const candidates = db.aiJobs
        .filter((j) => {
          if (j.status === "pending" && j.scheduledFor <= nowIso) return true;
          if (j.status === "processing" && j.lockedUntil && j.lockedUntil < nowIso) return true;
          return false;
        })
        .sort((a, b) => b.priority - a.priority || a.scheduledFor.localeCompare(b.scheduledFor))
        .slice(0, limit);

      const claimed: AiGenerationJobRecord[] = [];
      for (const job of candidates) {
        const idx = db.aiJobs.findIndex((j) => j.id === job.id);
        if (idx === -1) continue;
        const updated: AiGenerationJobRecord = {
          ...job,
          status: "processing",
          lockedBy: workerId,
          lockedUntil: lockUntilIso,
          attempts: job.attempts + 1,
          updatedAt: nowIso,
        };
        db.aiJobs[idx] = updated;
        claimed.push(updated);
      }
      if (claimed.length > 0) await this.writeDb(db);
      return claimed;
    });
  }

  async updateAiJob(
    id: string,
    patch: Partial<AiGenerationJobRecord>
  ): Promise<AiGenerationJobRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.aiJobs.findIndex((j) => j.id === id);
      if (idx === -1) return null;
      const updated = { ...db.aiJobs[idx]!, ...patch };
      db.aiJobs[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  async listAiLogs(limit = 100): Promise<AiGenerationLogRecord[]> {
    const db = await this.readDb();
    return [...db.aiLogs].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  }

  async getAiTokensUsedSince(sinceIso: string): Promise<number> {
    const db = await this.readDb();
    return db.aiLogs
      .filter((l) => l.createdAt >= sinceIso && l.status === "success")
      .reduce((sum, l) => sum + l.totalTokens, 0);
  }

  async createAiLog(log: AiGenerationLogRecord): Promise<AiGenerationLogRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.aiLogs.push(log);
      await this.writeDb(db);
      return log;
    });
  }

  // Editorial Reviews
  async listEditorialReviews(articleId?: string): Promise<EditorialReviewRecord[]> {
    const db = await this.readDb();
    let out = db.editorialReviews;
    if (articleId) out = out.filter((r) => r.articleId === articleId);
    return [...out].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createEditorialReview(review: EditorialReviewRecord): Promise<EditorialReviewRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.editorialReviews.push(review);
      await this.writeDb(db);
      return review;
    });
  }

  // Publication Schedules
  async listPublicationSchedules(
    status?: "scheduled" | "published" | "cancelled"
  ): Promise<PublicationScheduleRecord[]> {
    const db = await this.readDb();
    let out = db.publicationSchedules;
    if (status) out = out.filter((s) => s.status === status);
    return [...out].sort((a, b) => a.publishAt.localeCompare(b.publishAt));
  }

  async createPublicationSchedule(
    schedule: PublicationScheduleRecord
  ): Promise<PublicationScheduleRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.publicationSchedules.push(schedule);
      await this.writeDb(db);
      return schedule;
    });
  }

  async updatePublicationSchedule(
    id: string,
    patch: Partial<PublicationScheduleRecord>
  ): Promise<PublicationScheduleRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.publicationSchedules.findIndex((s) => s.id === id);
      if (idx === -1) return null;
      const updated = { ...db.publicationSchedules[idx]!, ...patch };
      db.publicationSchedules[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  // Asset Licences
  async listAssetLicences(): Promise<AssetLicenceRecord[]> {
    const db = await this.readDb();
    return [...db.assetLicences].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  async createAssetLicence(asset: AssetLicenceRecord): Promise<AssetLicenceRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.assetLicences.push(asset);
      await this.writeDb(db);
      return asset;
    });
  }

  async updateAssetLicence(
    id: string,
    patch: Partial<AssetLicenceRecord>
  ): Promise<AssetLicenceRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.assetLicences.findIndex((a) => a.id === id);
      if (idx === -1) return null;
      const updated = { ...db.assetLicences[idx]!, ...patch };
      db.assetLicences[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  async deleteAssetLicence(id: string): Promise<boolean> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const before = db.assetLicences.length;
      db.assetLicences = db.assetLicences.filter((a) => a.id !== id);
      if (db.assetLicences.length === before) return false;
      await this.writeDb(db);
      return true;
    });
  }

  // Internal Links
  async listInternalLinks(sourceArticleId?: string): Promise<InternalLinkRecord[]> {
    const db = await this.readDb();
    let out = db.internalLinks;
    if (sourceArticleId) out = out.filter((l) => l.sourceArticleId === sourceArticleId);
    return [...out].sort((a, b) => a.targetUrl.localeCompare(b.targetUrl));
  }

  async replaceArticleInternalLinks(
    sourceArticleId: string,
    links: InternalLinkRecord[]
  ): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      db.internalLinks = [
        ...db.internalLinks.filter((l) => l.sourceArticleId !== sourceArticleId),
        ...links,
      ];
      await this.writeDb(db);
    });
  }

  async updateInternalLink(
    id: string,
    patch: Partial<InternalLinkRecord>
  ): Promise<InternalLinkRecord | null> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.internalLinks.findIndex((l) => l.id === id);
      if (idx === -1) return null;
      const updated = { ...db.internalLinks[idx]!, ...patch };
      db.internalLinks[idx] = updated;
      await this.writeDb(db);
      return updated;
    });
  }

  // Content Update History
  async listContentUpdateHistory(
    articleId?: string,
    limit = 100
  ): Promise<ContentUpdateHistoryRecord[]> {
    const db = await this.readDb();
    let out = db.contentUpdateHistory;
    if (articleId) out = out.filter((h) => h.articleId === articleId);
    return [...out].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, limit);
  }

  async addContentUpdateHistory(
    entry: ContentUpdateHistoryRecord
  ): Promise<ContentUpdateHistoryRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      db.contentUpdateHistory.push(entry);
      await this.writeDb(db);
      return entry;
    });
  }

  // Analytics
  async recordAnalyticsEvent(event: AnalyticsEventRecord): Promise<void> {
    await this.runExclusive(async () => {
      const db = await this.readDb();
      db.analyticsEvents.push(event);
      if (db.analyticsEvents.length > 10000) {
        db.analyticsEvents = db.analyticsEvents.slice(-8000);
      }
      await this.writeDb(db);
    });
  }

  async getAnalyticsSummary(sinceIso?: string): Promise<AnalyticsSummary> {
    const db = await this.readDb();
    const events = sinceIso
      ? db.analyticsEvents.filter((e) => e.createdAt >= sinceIso)
      : db.analyticsEvents;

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
    const topArticles = [...articleKeys]
      .map((slug) => ({
        slug,
        views: articleViews.get(slug) ?? 0,
        toolClicks: articleClicks.get(slug) ?? 0,
      }))
      .sort((a, b) => b.views - a.views || b.toolClicks - a.toolClicks)
      .slice(0, 15);

    return {
      totalViews,
      totalToolClicks,
      conversionRatePercent:
        totalViews > 0 ? Math.round((totalToolClicks / totalViews) * 1000) / 10 : 0,
      topArticles,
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
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const before = db.analyticsEvents.length;
      db.analyticsEvents = db.analyticsEvents.filter((e) => e.createdAt >= beforeIso);
      const removed = before - db.analyticsEvents.length;
      if (removed > 0) await this.writeDb(db);
      return removed;
    });
  }

  // System Settings
  async listSystemSettings(): Promise<SystemSettingRecord[]> {
    const db = await this.readDb();
    return [...db.systemSettings].sort((a, b) => a.key.localeCompare(b.key));
  }

  async getSystemSetting(key: string): Promise<string | null> {
    const db = await this.readDb();
    return db.systemSettings.find((s) => s.key === key)?.value ?? null;
  }

  async upsertSystemSetting(setting: SystemSettingRecord): Promise<SystemSettingRecord> {
    return this.runExclusive(async () => {
      const db = await this.readDb();
      const idx = db.systemSettings.findIndex((s) => s.key === setting.key);
      if (idx === -1) db.systemSettings.push(setting);
      else db.systemSettings[idx] = setting;
      await this.writeDb(db);
      return setting;
    });
  }

  async countActiveOwners(): Promise<number> {
    const db = await this.readDb();
    return db.adminUsers.filter((u) => u.active && u.role === "owner").length;
  }

  async hasRole(userId: string, allowed: AdminRole[]): Promise<boolean> {
    const user = await this.findAdminById(userId);
    return Boolean(user && user.active && allowed.includes(user.role));
  }
}
