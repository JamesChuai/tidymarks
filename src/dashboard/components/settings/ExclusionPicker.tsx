import { useEffect, useMemo, useState } from 'react';
import { useSettingsStore } from '@/stores/settingsStore';
import { getTree } from '@/lib/bookmarks';
import { COPY } from '@/shared/copy';
import type { BookmarkNode } from '@/shared/types';
import { Folder, Bookmark } from '@/shared/icons';

const c = COPY.settings.exclusions;

/* ─── Tree Node ─── */

interface TreeNodeProps {
  node: BookmarkNode;
  depth: number;
  excludedFolderIds: string[];
  excludedBookmarkIds: string[];
  parentExcluded: boolean;
  toggleFolder: (id: string) => void;
  toggleBookmark: (id: string) => void;
  expandedIds: Set<string>;
  toggleExpand: (id: string) => void;
  matchIds: Set<string> | null; // null = no search active
}

function TreeNode({
  node,
  depth,
  excludedFolderIds,
  excludedBookmarkIds,
  parentExcluded,
  toggleFolder,
  toggleBookmark,
  expandedIds,
  toggleExpand,
  matchIds,
}: TreeNodeProps) {
  const isFolder = !node.url;
  const isExcludedSelf = isFolder
    ? excludedFolderIds.includes(node.id)
    : excludedBookmarkIds.includes(node.id);
  const isDisabled = parentExcluded;
  const isChecked = isExcludedSelf || parentExcluded;
  const isExpanded = expandedIds.has(node.id);

  // If search is active and this node (and its descendants) don't match, hide it
  if (matchIds && !matchIds.has(node.id)) return null;

  const children = node.children ?? [];
  const hasChildren = children.length > 0;

  return (
    <div>
      <label
        className={`flex items-center gap-1.5 py-1 pr-2 rounded-lg cursor-pointer select-none
          ${isDisabled ? 'opacity-50' : 'hover:bg-surface-50'}`}
        style={{ paddingLeft: `${depth * 20 + 8}px` }}
      >
        {/* Expand/collapse arrow */}
        {isFolder && hasChildren ? (
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              toggleExpand(node.id);
            }}
            className="w-4 h-4 flex items-center justify-center text-gray-400 hover:text-gray-600 shrink-0"
          >
            <svg
              className={`w-3 h-3 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </button>
        ) : (
          <span className="w-4 shrink-0" />
        )}

        {/* Checkbox */}
        <input
          type="checkbox"
          checked={isChecked}
          disabled={isDisabled}
          onChange={() => {
            if (isDisabled) return;
            if (isFolder) toggleFolder(node.id);
            else toggleBookmark(node.id);
          }}
          className="rounded text-primary focus:ring-primary shrink-0"
        />

        {/* Icon + title */}
        <span className="shrink-0">
          {isFolder ? <Folder size={16} className="text-gray-500" /> : <Bookmark size={16} className="text-gray-500" />}
        </span>
        <span className={`text-sm truncate ${isDisabled ? 'text-gray-400' : 'text-gray-700'}`}>
          {node.title || (node.url ? node.url : '(未命名)')}
        </span>
      </label>

      {/* Children */}
      {isFolder && isExpanded && hasChildren && (
        <div>
          {children.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              depth={depth + 1}
              excludedFolderIds={excludedFolderIds}
              excludedBookmarkIds={excludedBookmarkIds}
              parentExcluded={isChecked}
              toggleFolder={toggleFolder}
              toggleBookmark={toggleBookmark}
              expandedIds={expandedIds}
              toggleExpand={toggleExpand}
              matchIds={matchIds}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* ─── Helpers ─── */

/** Collect IDs of nodes matching the query, plus all ancestor IDs so the path is visible */
function collectMatchIds(node: BookmarkNode, query: string): Set<string> {
  const result = new Set<string>();

  function walk(n: BookmarkNode): boolean {
    const title = (n.title || '').toLowerCase();
    const url = (n.url || '').toLowerCase();
    const selfMatch = title.includes(query) || url.includes(query);

    let childMatch = false;
    if (n.children) {
      for (const child of n.children) {
        if (walk(child)) childMatch = true;
      }
    }

    if (selfMatch || childMatch) {
      result.add(n.id);
      return true;
    }
    return false;
  }

  walk(node);
  return result;
}

/* ─── Main Component ─── */

export function ExclusionPicker() {
  const excludedFolderIds = useSettingsStore((s) => s.excludedFolderIds);
  const excludedBookmarkIds = useSettingsStore((s) => s.excludedBookmarkIds);
  const toggleFolder = useSettingsStore((s) => s.toggleExcludedFolder);
  const toggleBookmark = useSettingsStore((s) => s.toggleExcludedBookmark);

  const [roots, setRoots] = useState<BookmarkNode[]>([]);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState('');

  // Load bookmark tree
  useEffect(() => {
    getTree().then((tree) => {
      const root = tree[0];
      // Show top-level children (Bookmarks Bar, Other Bookmarks, etc.)
      setRoots(root.children ?? []);
      // Auto-expand top-level folders
      const topIds = new Set((root.children ?? []).map((c) => c.id));
      setExpandedIds(topIds);
    });
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  // Search: compute matching IDs and auto-expand matching paths
  const query = search.trim().toLowerCase();

  const matchIds = useMemo(() => {
    if (!query || roots.length === 0) return null;
    const combined = new Set<string>();
    for (const root of roots) {
      for (const id of collectMatchIds(root, query)) {
        combined.add(id);
      }
    }
    return combined;
  }, [query, roots]);

  // When searching, expand all matched folders
  const effectiveExpanded = useMemo(() => {
    if (!matchIds) return expandedIds;
    const all = new Set(expandedIds);
    for (const id of matchIds) all.add(id);
    return all;
  }, [matchIds, expandedIds]);

  const excludedCount = excludedFolderIds.length + excludedBookmarkIds.length;

  return (
    <div className="card">
      <h2 className="text-lg font-bold text-gray-800 mb-1">{c.title}</h2>
      <p className="text-sm text-gray-500 mb-3">
        {c.description}
        {excludedCount > 0 && (
          <span className="ml-2 text-xs text-primary font-medium">
            已排除 {excludedCount} 项
          </span>
        )}
      </p>

      {/* Search */}
      <div className="relative mb-3">
        <svg
          className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
        </svg>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={c.searchPlaceholder}
          className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-lg
            focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
        />
      </div>

      {/* Tree */}
      <div className="max-h-80 overflow-y-auto">
        {matchIds && matchIds.size === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">{c.emptySearch}</p>
        ) : (
          roots.map((root) => (
            <TreeNode
              key={root.id}
              node={root}
              depth={0}
              excludedFolderIds={excludedFolderIds}
              excludedBookmarkIds={excludedBookmarkIds}
              parentExcluded={false}
              toggleFolder={toggleFolder}
              toggleBookmark={toggleBookmark}
              expandedIds={effectiveExpanded}
              toggleExpand={toggleExpand}
              matchIds={matchIds}
            />
          ))
        )}
      </div>
    </div>
  );
}
