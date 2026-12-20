"use client";

export function readCsrfCookie(): string {
  if (typeof document === "undefined") return "";
  const m = /(?:^|;\s*)dhiraj_blog_csrf=([^;]+)/.exec(document.cookie);
  return m ? decodeURIComponent(m[1]!) : "";
}

export async function adminFetch(url: string, init?: RequestInit): Promise<Response> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type") && init?.body) {
    headers.set("Content-Type", "application/json");
  }
  const csrf = readCsrfCookie();
  if (csrf) headers.set("X-CSRF-Token", csrf);
  return fetch(url, { ...init, headers, credentials: "same-origin" });
}
