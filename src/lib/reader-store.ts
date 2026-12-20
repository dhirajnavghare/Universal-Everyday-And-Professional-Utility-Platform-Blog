export interface SavedGuideEntry {
  slug: string;
  routePrefix: string;
  title: string;
  categoryName: string;
  readingTimeMinutes: number;
  savedAt: string;
}

export type ReaderFontSize = "sm" | "md" | "lg";

const BOOKMARKS_KEY = "dhiraj_blog_bookmarks_v1";
const HISTORY_KEY = "dhiraj_blog_history_v1";
const FONT_SIZE_KEY = "dhiraj_blog_font_size_v1";
export const READER_STORE_EVENT = "dhiraj-blog-reader-store";

function emitChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(READER_STORE_EVENT));
  }
}

export function readBookmarksRaw(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(BOOKMARKS_KEY) || "[]";
  } catch {
    return "[]";
  }
}

export function parseEntries(raw: string): SavedGuideEntry[] {
  try {
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed)
      ? parsed.filter(
          (x): x is SavedGuideEntry =>
            Boolean(x) &&
            typeof x === "object" &&
            typeof (x as SavedGuideEntry).slug === "string" &&
            typeof (x as SavedGuideEntry).title === "string"
        )
      : [];
  } catch {
    return [];
  }
}

export function getBookmarks(): SavedGuideEntry[] {
  return parseEntries(readBookmarksRaw());
}

export function toggleBookmark(entry: Omit<SavedGuideEntry, "savedAt">): boolean {
  const current = getBookmarks();
  const exists = current.some((b) => b.slug === entry.slug);
  const next = exists
    ? current.filter((b) => b.slug !== entry.slug)
    : [{ ...entry, savedAt: new Date().toISOString() }, ...current].slice(0, 50);
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(next));
  } catch {
    return exists;
  }
  emitChange();
  return !exists;
}

export function readHistoryRaw(): string {
  if (typeof window === "undefined") return "[]";
  try {
    return window.localStorage.getItem(HISTORY_KEY) || "[]";
  } catch {
    return "[]";
  }
}

export function recordReadingHistory(entry: Omit<SavedGuideEntry, "savedAt">): void {
  if (typeof window === "undefined") return;
  const current = parseEntries(readHistoryRaw());
  const next = [
    { ...entry, savedAt: new Date().toISOString() },
    ...current.filter((item) => item.slug !== entry.slug),
  ].slice(0, 12);
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  emitChange();
}

export function clearReadingHistory(): void {
  try {
    window.localStorage.removeItem(HISTORY_KEY);
  } catch {
    // ignore
  }
  emitChange();
}

export function clearBookmarks(): void {
  try {
    window.localStorage.removeItem(BOOKMARKS_KEY);
  } catch {
    // ignore
  }
  emitChange();
}

export function getReaderFontSize(): ReaderFontSize {
  if (typeof window === "undefined") return "md";
  try {
    const val = window.localStorage.getItem(FONT_SIZE_KEY);
    return val === "sm" || val === "lg" ? val : "md";
  } catch {
    return "md";
  }
}

export function setReaderFontSize(size: ReaderFontSize): void {
  try {
    window.localStorage.setItem(FONT_SIZE_KEY, size);
  } catch {
    // ignore
  }
  emitChange();
}
