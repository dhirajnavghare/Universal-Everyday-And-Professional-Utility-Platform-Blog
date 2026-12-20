#!/usr/bin/env node
/**
 * Post-deployment HTTP smoke test for Dhiraj.blog.
 * Usage: node scripts/smoke-test.mjs https://dhiraj.blog
 */
const baseUrl = (process.argv[2] || "http://127.0.0.1:3000").replace(/\/+$/, "");

const checks = [
  { path: "/api/health", expected: 200 },
  { path: "/api/ready", expected: 200 },
  { path: "/", expected: 200 },
  { path: "/guides", expected: 200 },
  { path: "/categories", expected: 200 },
  { path: "/saved", expected: 200 },
  { path: "/tools", expected: 200 },
  { path: "/guides/how-emi-works", expected: 200 },
  { path: "/guides/what-is-json", expected: 200 },
  { path: "/technology/json-vs-xml", expected: 200 },
  { path: "/technology/hash-generator-explained", expected: 200 },
  { path: "/finance/small-business-and-freelancers-guide", expected: 200 },
  { path: "/marathi/digital-technology-basics", expected: 200 },
  { path: "/sitemap.xml", expected: 200 },
  { path: "/robots.txt", expected: 200 },
  { path: "/feed.xml", expected: 200 },
  { path: "/llms.txt", expected: 200 },
  { path: "/admin/login", expected: 200 },
  { path: "/admin", expected: 307, redirect: "manual" },
  { path: "/guides/does-not-exist-smoke-404", expected: 404 },
  { path: "/api/admin/topics", expected: 401 },
];

let failed = 0;

for (const c of checks) {
  const res = await fetch(`${baseUrl}${c.path}`, {
    redirect: c.redirect ?? "follow",
    signal: AbortSignal.timeout(10_000),
  });
  const ok = res.status === c.expected;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"} ${res.status} (expected ${c.expected}) ${c.path}`);
  if (c.path === "/") {
    const csp = res.headers.get("content-security-policy") || "";
    const hasNoEval = !csp.includes("unsafe-eval");
    const hasHsts = Boolean(res.headers.get("strict-transport-security"));
    console.log(`${hasNoEval ? "PASS" : "FAIL"} CSP excludes unsafe-eval`);
    console.log(`${hasHsts ? "PASS" : "FAIL"} HSTS header present`);
    if (!hasNoEval || !hasHsts) failed++;
  }
}

if (failed > 0) {
  console.error(`Smoke test failed with ${failed} issue(s).`);
  process.exit(1);
}
console.log("All smoke checks passed.");
