import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { hashSessionToken } from "@/lib/auth/crypto";
import { verifySameOriginAndCsrf } from "@/lib/auth/csrf";
import { checkCompositeRateLimit, clearRateLimitsForTests } from "@/lib/auth/rate-limit";
import { parseLlmsTxtCatalogue } from "@/lib/dhiraj-app/sync";
import { generateWithGemini } from "@/lib/ai/gemini";
import { FileBlogRepository } from "@/lib/repository/file-repo";
import {
  hasPrototypePollutionKey,
  isSafeRegexPattern,
  isSafeRelativePath,
  isSameOriginUrl,
  readBoundedJson,
  redactSecret,
  safeJsonLdStringify,
  validateSafeExternalUrl,
} from "@/lib/security";
import { runSeed } from "@/lib/seed-data/seed-runner";
import { runCodeChecks } from "@/lib/verification/code-validator";

const tempDirs: string[] = [];

afterEach(async () => {
  clearRateLimitsForTests();
  while (tempDirs.length > 0) {
    await fs.rm(tempDirs.pop()!, { recursive: true, force: true });
  }
});

describe("Security Regression Tests", () => {
  it("S-01: fails closed on SESSION_SECRET in production when missing or weak", () => {
    const origEnv = process.env.NODE_ENV;
    const origSecret = process.env.SESSION_SECRET;
    try {
      (process.env as Record<string, string | undefined>).NODE_ENV = "production";
      delete process.env.SESSION_SECRET;
      expect(() => hashSessionToken("abc123")).toThrow(/SESSION_SECRET/);

      process.env.SESSION_SECRET = "too-short";
      expect(() => hashSessionToken("abc123")).toThrow(/SESSION_SECRET/);

      process.env.SESSION_SECRET = "a".repeat(48);
      expect(hashSessionToken("abc123")).toMatch(/^[0-9a-f]{64}$/);
    } finally {
      (process.env as Record<string, string | undefined>).NODE_ENV = origEnv;
      process.env.SESSION_SECRET = origSecret;
    }
  });

  it("S-02: escapes </script> and line separators in JSON-LD output", () => {
    const out = safeJsonLdStringify({ title: "Hello </script><script>alert(1)</script> & \u2028" });
    expect(out).not.toContain("</script>");
    expect(out).not.toContain("<");
    expect(out).not.toContain(">");
    expect(out).toContain("\\u003c/script\\u003e");
    expect(out).toContain("\\u0026");
    expect(out).toContain("\\u2028");
  });

  it("S-03: blocks SSRF targets and prefix-spoofed origins", () => {
    expect(validateSafeExternalUrl("https://dhiraj.app/api/mcp").ok).toBe(true);
    expect(validateSafeExternalUrl("https://dhiraj.app/llms.txt").ok).toBe(true);
    expect(validateSafeExternalUrl("http://dhiraj.app/llms.txt").ok).toBe(false);
    expect(validateSafeExternalUrl("https://127.0.0.1/api").ok).toBe(false);
    expect(validateSafeExternalUrl("https://169.254.169.254/latest/meta-data/").ok).toBe(false);
    expect(validateSafeExternalUrl("https://localhost:3306/").ok).toBe(false);
    expect(validateSafeExternalUrl("https://10.0.0.5/internal").ok).toBe(false);
    expect(validateSafeExternalUrl("https://dhiraj.app.evil.com/llms.txt").ok).toBe(false);
    expect(validateSafeExternalUrl("https://user:pass@dhiraj.app/api/mcp").ok).toBe(false);

    expect(isSameOriginUrl("https://dhiraj.app.evil.com/tools/x", "https://dhiraj.app")).toBe(
      false
    );
    expect(isSameOriginUrl("https://dhiraj.app/tools/json-formatter", "https://dhiraj.app")).toBe(
      true
    );

    const spoofed = `# Title\n## Tools by Category\n### Cat (https://dhiraj.app.evil.com/categories/dev)\n- [X](https://dhiraj.app.evil.com/tools/x): desc`;
    const parsed = parseLlmsTxtCatalogue(spoofed, "https://dhiraj.app");
    expect(parsed.tools[0]?.url).toBe("https://dhiraj.app/tools/x");
  });

  it("S-04: rejects cross-site Sec-Fetch-Site, spoofed Origin, and bad CSRF tokens", () => {
    const crossSiteReq = new Request("https://dhiraj.blog/api/admin/topics", {
      method: "POST",
      headers: { "sec-fetch-site": "cross-site", host: "dhiraj.blog" },
    });
    expect(verifySameOriginAndCsrf(crossSiteReq).ok).toBe(false);

    const badOriginReq = new Request("https://dhiraj.blog/api/admin/topics", {
      method: "POST",
      headers: { origin: "https://evil.example", host: "dhiraj.blog" },
    });
    expect(verifySameOriginAndCsrf(badOriginReq).ok).toBe(false);

    const badCsrfReq = new Request("https://dhiraj.blog/api/admin/topics", {
      method: "POST",
      headers: { origin: "https://dhiraj.blog", host: "dhiraj.blog", "x-csrf-token": "wrong" },
    });
    const fakeSession = {
      sessionId: "s1",
      csrfToken: "expected-token",
      expiresAt: "2099-01-01T00:00:00Z",
      user: {
        id: "u1",
        email: "a@b.c",
        name: "A",
        role: "owner" as const,
        active: true,
        lastLoginAt: null,
        createdAt: "2026-01-01T00:00:00Z",
      },
    };
    expect(verifySameOriginAndCsrf(badCsrfReq, fakeSession).ok).toBe(false);

    const goodReq = new Request("https://dhiraj.blog/api/admin/topics", {
      method: "POST",
      headers: {
        origin: "https://dhiraj.blog",
        host: "dhiraj.blog",
        "x-csrf-token": "expected-token",
      },
    });
    expect(verifySameOriginAndCsrf(goodReq, fakeSession).ok).toBe(true);
  });

  it("S-06: blocks ReDoS nested quantifiers and XML DOCTYPE/ENTITY declarations", () => {
    const nestedQuantifierPattern = ["(a", "+)+$"].join("");
    expect(isSafeRegexPattern(nestedQuantifierPattern, "").ok).toBe(false);
    expect(isSafeRegexPattern("a".repeat(250), "").ok).toBe(false);
    expect(isSafeRegexPattern("abc", "gg").ok).toBe(false);
    const results = runCodeChecks([
      {
        type: "regex",
        label: "nested quantifier",
        input: nestedQuantifierPattern,
        expected: "aaaa!",
      },
      {
        type: "xml",
        label: "XXE entity",
        input: '<!DOCTYPE foo [<!ENTITY xxe "bad">]><foo>&xxe;</foo>',
      },
      {
        type: "xml",
        label: "nested HTML comment bypass attempt",
        input: "<!<!-- -->--><root><ok/></root>",
        shouldBeValid: false,
      },
    ]);
    expect(results[0]?.passed).toBe(false);
    expect(results[1]?.passed).toBe(false);
    expect(results[2]?.passed).toBe(true);
  });

  it("S-09: blocks prototype pollution keys and oversized JSON bodies", async () => {
    expect(hasPrototypePollutionKey(JSON.parse('{"__proto__":{"polluted":true}}'))).toBe(true);
    expect(hasPrototypePollutionKey({ nested: { constructor: {} } })).toBe(true);

    const pollutedReq = new Request("https://dhiraj.blog/api/test", {
      method: "POST",
      body: '{"__proto__":{"admin":true}}',
    });
    const r1 = await readBoundedJson(pollutedReq, 1024);
    expect(r1.ok).toBe(false);
    if (!r1.ok) expect(r1.response.status).toBe(400);

    const hugeReq = new Request("https://dhiraj.blog/api/test", {
      method: "POST",
      body: JSON.stringify({ data: "x".repeat(5000) }),
    });
    const r2 = await readBoundedJson(hugeReq, 1024);
    expect(r2.ok).toBe(false);
    if (!r2.ok) expect(r2.response.status).toBe(413);
  });

  it("S-10: enforces global cap when X-Forwarded-For is spoofed across requests", () => {
    for (let i = 0; i < 3; i++) {
      const req = new Request("https://dhiraj.blog/api/admin/auth/login", {
        headers: { "x-forwarded-for": `203.0.113.${i}` },
      });
      expect(checkCompositeRateLimit(req, "test_spoof", 10, 3, 60_000).allowed).toBe(true);
    }
    const req4 = new Request("https://dhiraj.blog/api/admin/auth/login", {
      headers: { "x-forwarded-for": "203.0.113.99" },
    });
    expect(checkCompositeRateLimit(req4, "test_spoof", 10, 3, 60_000).allowed).toBe(false);
  });

  it("S-11: sends Gemini key via header (not URL query) and redacts leaked keys", async () => {
    const dir = await fs.mkdtemp(path.join(os.tmpdir(), "dhiraj-blog-sec-"));
    tempDirs.push(dir);
    const repo = new FileBlogRepository(dir);
    await runSeed(repo, { silent: true });

    const origKey = process.env.GEMINI_API_KEY;
    const fakeKey = "AIzaSyFakeKeyForSecurityRegressionTest123456";
    process.env.GEMINI_API_KEY = fakeKey;
    try {
      let seenUrl = "";
      let seenHeader = "";
      const res = await generateWithGemini(repo, {
        prompt: "hello",
        purpose: "sec_test",
        maxRetries: 0,
        fetchImpl: (async (url: string, init?: RequestInit) => {
          seenUrl = String(url);
          seenHeader = new Headers(init?.headers).get("x-goog-api-key") ?? "";
          return new Response(`Upstream error echoing ${fakeKey}`, { status: 400 });
        }) as unknown as typeof fetch,
      });
      expect(seenUrl).not.toContain("key=");
      expect(seenUrl).not.toContain(fakeKey);
      expect(seenHeader).toBe(fakeKey);
      expect(res.errorMessage).not.toContain(fakeKey);
      expect(redactSecret(`err ${encodeURIComponent(fakeKey)}`, fakeKey)).not.toContain(fakeKey);
    } finally {
      process.env.GEMINI_API_KEY = origKey;
    }
  });

  it("blocks protocol-relative and CRLF referrer paths", () => {
    expect(isSafeRelativePath("/guides/what-is-json")).toBe(true);
    expect(isSafeRelativePath("//evil.example/phish")).toBe(false);
    expect(isSafeRelativePath("/ok\r\nInjected: yes")).toBe(false);
    expect(isSafeRelativePath("https://evil.example")).toBe(false);
  });
});
