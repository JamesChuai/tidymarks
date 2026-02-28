import type { BookmarkNode } from '@/shared/types';

/**
 * Get the full bookmark tree
 */
export async function getTree(): Promise<BookmarkNode[]> {
  return chrome.bookmarks.getTree() as Promise<BookmarkNode[]>;
}

/**
 * Recursively collect all bookmark nodes (with URLs, no folders)
 */
export function collectAllBookmarks(node: BookmarkNode, results: BookmarkNode[] = []): BookmarkNode[] {
  if (node.url) {
    results.push(node);
  }
  if (node.children) {
    for (const child of node.children) {
      collectAllBookmarks(child, results);
    }
  }
  return results;
}

/**
 * Recursively collect all folder nodes (without URLs)
 */
export function collectAllFolders(node: BookmarkNode, results: BookmarkNode[] = []): BookmarkNode[] {
  if (!node.url && node.id) {
    results.push(node);
  }
  if (node.children) {
    for (const child of node.children) {
      collectAllFolders(child, results);
    }
  }
  return results;
}

/**
 * Normalize a URL for deduplication: lowercase, strip trailing slashes, strip protocol, strip www.
 */
export function normalizeUrl(url: string): string {
  try {
    const u = new URL(url);
    let normalized = u.hostname.toLowerCase().replace(/^www\./, '') + u.pathname.replace(/\/+$/, '') + u.search;
    return normalized.toLowerCase();
  } catch {
    return url.toLowerCase().replace(/\/+$/, '');
  }
}

/**
 * Find duplicate bookmarks by normalized URL.
 * Returns a Map of normalized URL → array of BookmarkNodes (only entries with >1 bookmark).
 */
export function findDuplicates(bookmarks: BookmarkNode[]): Map<string, BookmarkNode[]> {
  const urlMap = new Map<string, BookmarkNode[]>();
  for (const bm of bookmarks) {
    if (!bm.url) continue;
    const key = normalizeUrl(bm.url);
    const existing = urlMap.get(key);
    if (existing) {
      existing.push(bm);
    } else {
      urlMap.set(key, [bm]);
    }
  }

  // Only return entries with duplicates
  const duplicates = new Map<string, BookmarkNode[]>();
  for (const [key, nodes] of urlMap) {
    if (nodes.length > 1) {
      duplicates.set(key, nodes);
    }
  }
  return duplicates;
}

/**
 * Count total duplicate bookmarks (the extras, not the originals)
 */
export function countDuplicates(bookmarks: BookmarkNode[]): number {
  const dupes = findDuplicates(bookmarks);
  let count = 0;
  for (const nodes of dupes.values()) {
    count += nodes.length - 1; // subtract 1 for the "original"
  }
  return count;
}

/**
 * Create a bookmark folder
 */
export async function createFolder(parentId: string, title: string, index?: number): Promise<BookmarkNode> {
  return chrome.bookmarks.create({ parentId, title, index }) as Promise<BookmarkNode>;
}

/**
 * Move a bookmark to a new parent folder
 */
export async function moveBookmark(id: string, destination: { parentId: string; index?: number }): Promise<BookmarkNode> {
  return chrome.bookmarks.move(id, destination) as Promise<BookmarkNode>;
}

/**
 * Update a bookmark's title or URL
 */
export async function updateBookmark(id: string, changes: { title?: string; url?: string }): Promise<BookmarkNode> {
  return chrome.bookmarks.update(id, changes) as Promise<BookmarkNode>;
}

/**
 * Remove a bookmark or empty folder
 */
export async function removeBookmark(id: string): Promise<void> {
  return chrome.bookmarks.remove(id);
}

/**
 * Remove a folder and all its contents
 */
export async function removeTree(id: string): Promise<void> {
  return chrome.bookmarks.removeTree(id);
}

/**
 * Get children of a folder
 */
export async function getChildren(id: string): Promise<BookmarkNode[]> {
  return chrome.bookmarks.getChildren(id) as Promise<BookmarkNode[]>;
}

/**
 * Check if a bookmark with given title exists in a folder
 */
export async function findInFolder(parentId: string, title: string): Promise<BookmarkNode | undefined> {
  const children = await getChildren(parentId);
  return children.find((c) => c.title === title && !c.url);
}

/**
 * Get the maximum folder depth from a node
 */
export function getMaxDepth(node: BookmarkNode, currentDepth = 0): number {
  if (!node.children || node.children.length === 0) {
    return currentDepth;
  }
  let max = currentDepth;
  for (const child of node.children) {
    const childDepth = getMaxDepth(child, currentDepth + 1);
    if (childDepth > max) max = childDepth;
  }
  return max;
}

/**
 * Extract domain from a URL
 */
export function extractDomain(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

/**
 * Count domain frequencies from a list of bookmarks
 */
export function countDomains(bookmarks: BookmarkNode[]): Map<string, number> {
  const counts = new Map<string, number>();
  for (const bm of bookmarks) {
    if (!bm.url) continue;
    const domain = extractDomain(bm.url);
    counts.set(domain, (counts.get(domain) ?? 0) + 1);
  }
  return counts;
}
