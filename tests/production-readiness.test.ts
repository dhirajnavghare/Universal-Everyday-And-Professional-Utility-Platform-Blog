import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { validateEnv } from "@/lib/env";
import { getOrCreateRequestId, logEvent } from "@/lib/logger";
import { FileBlogRepository } from "@/lib/repository/file-repo";
import { runSeed } from "@/lib/seed-data/seed-runner";
import { createCompressedBackup, restoreCompressedBackup } from "@/scripts/backup-data";

const tempDirs: string[] = [];

afterEach(async () => {
  vi.restoreAllMocks();
  while (tempDirs.length > 0) {
    await fs.rm(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe("Production Readiness: Env, Logger, Request ID & Backup/Restore", () => {
  it("validates production env rules without exposing secret values", () => {
    const orig = { ...process.env };
    try {
      delete process.env.SESSION_SECRET;
      process.env.DB_MODE = "mysql";
      delete process.env.MYSQL_HOST;
      delete process.env.MYSQL_DATABASE;
      delete process.env.MYSQL_USER;
      delete process.env.MYSQL_PASSWORD;
      const bad = validateEnv({ strictProduction: true });
      expect(bad.valid).toBe(false);
      expect(bad.errors.some((e) => e.includes("SESSION_SECRET"))).toBe(true);
      expect(bad.errors.some((e) => e.includes("MYSQL_HOST"))).toBe(true);

      process.env.SESSION_SECRET = "a".repeat(40);
      process.env.CRON_SECRET = "b".repeat(24);
      process.env.MYSQL_HOST = "db.hostinger.local";
      process.env.MYSQL_DATABASE = "dhiraj_blog";
      process.env.MYSQL_USER = "dhiraj_app";
      process.env.MYSQL_PASSWORD = "super-secret-db-password";
      const good = validateEnv({ strictProduction: true });
      expect(good.valid).toBe(true);
      expect(good.mode).toBe("mysql");
    } finally {
      for (const k of Object.keys(process.env)) {
        if (!(k in orig)) delete process.env[k];
      }
      Object.assign(process.env, orig);
    }
  });

  it("emits structured JSON logs and redacts sensitive keys and secret values", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const origKey = process.env.GEMINI_API_KEY;
    process.env.GEMINI_API_KEY = "AIzaSySecretLogRedactionTestValue999";
    try {
      logEvent("error", "test_failure", {
        requestId: "req-12345678",
        durationMs: 42.6,
        meta: {
          password: "never-log-password",
          detail: "echoed AIzaSySecretLogRedactionTestValue999 in error",
        },
      });
      expect(spy).toHaveBeenCalledTimes(1);
      const parsed = JSON.parse(String(spy.mock.calls[0]?.[0])) as {
        level: string;
        service: string;
        requestId: string;
        durationMs: number;
        meta: Record<string, string>;
      };
      expect(parsed.level).toBe("error");
      expect(parsed.service).toBe("dhiraj-blog");
      expect(parsed.requestId).toBe("req-12345678");
      expect(parsed.durationMs).toBe(43);
      expect(parsed.meta.password).toBe("[REDACTED]");
      expect(parsed.meta.detail).not.toContain("AIzaSySecretLogRedactionTestValue999");
    } finally {
      process.env.GEMINI_API_KEY = origKey;
    }
  });

  it("accepts safe x-request-id headers and replaces malformed ones", () => {
    const good = new Request("https://dhiraj.blog/api/ready", {
      headers: { "x-request-id": "trace_abc12345" },
    });
    expect(getOrCreateRequestId(good)).toBe("trace_abc12345");

    const bad = new Request("https://dhiraj.blog/api/ready", {
      headers: { "x-request-id": "bad id <script>" },
    });
    expect(getOrCreateRequestId(bad)).not.toContain("<script>");
  });

  it("creates compressed SHA-256 verified backup, restores cleanly, and rejects tampered backups", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dhiraj-blog-bak-"));
    tempDirs.push(dir);
    const dataDir = path.join(dir, "data");
    const repo = new FileBlogRepository(dataDir);
    await runSeed(repo, { silent: true });

    const source = path.join(dataDir, "dhiraj-blog-db.json");
    const bakDir = path.join(dir, "backups");
    const { backupFile, manifestFile, manifest } = await createCompressedBackup(source, bakDir);
    expect(manifest.compressedBytes).toBeGreaterThan(0);
    expect(manifest.compressedBytes).toBeLessThan(manifest.originalBytes);

    const restoredPath = path.join(dir, "restored", "dhiraj-blog-db.json");
    const res = await restoreCompressedBackup(backupFile, manifestFile, restoredPath);
    expect(res.verifiedSha256).toBe(manifest.sha256);

    const restoredRepo = new FileBlogRepository(path.join(dir, "restored"));
    expect((await restoredRepo.listArticles({ status: "PUBLISHED" })).length).toBe(101);

    // Tampered manifest must fail checksum verification
    const badManifest = path.join(dir, "backups", "bad-manifest.json");
    await fs.writeFile(
      badManifest,
      JSON.stringify({ ...manifest, sha256: "0".repeat(64) }),
      "utf8"
    );
    await expect(
      restoreCompressedBackup(backupFile, badManifest, path.join(dir, "bad", "db.json"))
    ).rejects.toThrow(/Checksum mismatch/);

    // Tampered originalBytes must fail size verification
    const badSizeManifest = path.join(dir, "backups", "bad-size-manifest.json");
    await fs.writeFile(
      badSizeManifest,
      JSON.stringify({ ...manifest, originalBytes: manifest.originalBytes + 10 }),
      "utf8"
    );
    await expect(
      restoreCompressedBackup(backupFile, badSizeManifest, path.join(dir, "bad-size", "db.json"))
    ).rejects.toThrow(/Size mismatch/);
  });

  it("hides internal error messages and sets no-store + X-Request-Id via handleApiError", async () => {
    const { handleApiError } = await import("@/lib/api-error");
    const errRes = handleApiError(
      new Request("https://dhiraj.blog/api/test", { headers: { "x-request-id": "req-test-42" } }),
      "test_error",
      new Error("SUPER_SECRET_SQL_PASSWORD_LEAK")
    );
    expect(errRes.status).toBe(500);
    expect(errRes.headers.get("cache-control")).toBe("no-store");
    expect(errRes.headers.get("x-request-id")).toBe("req-test-42");
    const body = (await errRes.json()) as { error: string; requestId: string };
    expect(body.error).toBe("Internal server error.");
    expect(JSON.stringify(body)).not.toContain("SUPER_SECRET_SQL_PASSWORD_LEAK");
    expect(body.requestId).toBe("req-test-42");
  });
});
