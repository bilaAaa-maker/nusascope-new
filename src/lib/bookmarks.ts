const STORAGE_KEY = "nusascope_bookmarks";

export function getBookmarkedIds(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(String) : [];
  } catch {
    return [];
  }
}

export function isIssueBookmarked(issueId: string): boolean {
  return getBookmarkedIds().includes(String(issueId));
}

export function toggleBookmarkId(issueId: string): { bookmarked: boolean; ids: string[] } {
  const idStr = String(issueId);
  const current = getBookmarkedIds();
  const exists = current.includes(idStr);
  const next = exists ? current.filter((x) => x !== idStr) : [...current, idStr];

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event("bookmarks-updated"));
  } catch {
    // Abaikan jika storage penuh/diblokir
  }

  return { bookmarked: !exists, ids: next };
}