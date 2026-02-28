import type {
  DiagnosisResult,
  DiagnosisScores,
  PersonaTag,
  Finding,
  FunInsight,
  BookmarkNode,
} from '@/shared/types';
import {
  SCORE_WEIGHTS,
  PERSONA_TAGS,
  PERSONA_THRESHOLDS,
  BOOKMARK_BAR_ID,
  OTHER_BOOKMARKS_ID,
} from '@/shared/constants';
import {
  getTree,
  collectAllBookmarks,
  collectAllFolders,
  countDuplicates,
  getMaxDepth,
  countDomains,
} from './bookmarks';
import { detectCategory } from './cleanTitle';

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

/** Regex for garbled titles: control characters, excessive special chars */
const GARBLED_PATTERN =
  /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]|[^\w\s\u4e00-\u9fff\u3400-\u4dbf\uFF00-\uFFEF\u3000-\u303F\u0080-\u024F\-_.,:;!?@#$%&()[\]{}'"<>/\\|+=~`^]{5,}/;

/** CJK Unicode ranges for language detection */
const CJK_PATTERN = /[\u4e00-\u9fff\u3400-\u4dbf\uF900-\uFAFF]/;

/** Latin alphabet range */
const LATIN_PATTERN = /[a-zA-Z]/;

// ---------------------------------------------------------------------------
// Helper: title quality detection
// ---------------------------------------------------------------------------

/**
 * Check if a title contains garbled or heavily corrupted characters.
 *
 * A title is considered garbled if it contains control characters or
 * a run of 5+ consecutive non-standard special characters.
 */
export function isGarbled(title: string): boolean {
  return GARBLED_PATTERN.test(title);
}

/**
 * Check if a title is meaningless.
 *
 * Covers: "New Tab", "Untitled", single-character titles, pure URLs
 * (starts with http/https), "javascript:..." bookmarklets, and blank titles.
 */
export function isMeaningless(title: string): boolean {
  const t = title.trim();

  if (t.length === 0) return true;
  if (t.length === 1) return true;

  const lower = t.toLowerCase();
  if (lower === 'new tab' || lower === 'untitled') return true;
  if (/^https?:\/\//i.test(t)) return true;
  if (/^javascript:/i.test(t)) return true;

  return false;
}

/**
 * Detect the primary language of a title by counting CJK vs Latin characters.
 *
 * Returns 'zh' if CJK characters dominate, 'en' if Latin characters dominate,
 * or 'other' if neither has a clear majority.
 */
export function detectLanguage(title: string): 'zh' | 'en' | 'other' {
  let cjk = 0;
  let latin = 0;

  for (const ch of title) {
    if (CJK_PATTERN.test(ch)) cjk++;
    else if (LATIN_PATTERN.test(ch)) latin++;
  }

  const total = cjk + latin;
  if (total === 0) return 'other';

  if (cjk / total >= 0.3) return 'zh';
  if (latin / total >= 0.3) return 'en';
  return 'other';
}

// ---------------------------------------------------------------------------
// Score calculators
// ---------------------------------------------------------------------------

/**
 * Structure score (max 30).
 *
 * Formula: `30 * (1 - scatter_rate) * depth_penalty * empty_penalty`
 *
 * - scatter_rate: fraction of bookmarks sitting directly under Bookmark Bar
 *   (id '1') or Other Bookmarks (id '2') with no sub-folder.
 * - depth_penalty: 1.0 when max depth <= 4, otherwise 0.9^(depth - 4).
 * - empty_penalty: 1.0 when no empty folders, else max(0.7, 1 - emptyCount * 0.05).
 */
export function calculateStructureScore(
  bookmarks: BookmarkNode[],
  folders: BookmarkNode[],
  tree: BookmarkNode[],
): number {
  const total = bookmarks.length;
  if (total === 0) return SCORE_WEIGHTS.structure;

  // Scatter: bookmarks whose parentId is one of the two root folders
  const rootIds = new Set([BOOKMARK_BAR_ID, OTHER_BOOKMARKS_ID]);
  const scatterCount = bookmarks.filter((bm) => bm.parentId != null && rootIds.has(bm.parentId)).length;
  const scatterRate = scatterCount / total;

  // Depth penalty
  let maxDepth = 0;
  for (const root of tree) {
    const d = getMaxDepth(root);
    if (d > maxDepth) maxDepth = d;
  }
  const depthPenalty = maxDepth <= 4 ? 1.0 : Math.pow(0.9, maxDepth - 4);

  // Empty folders: folders with no children or all children are also folders (no bookmarks)
  const emptyCount = folders.filter((f) => {
    if (!f.children || f.children.length === 0) return true;
    return false;
  }).length;
  const emptyPenalty = emptyCount === 0 ? 1.0 : Math.max(0.7, 1 - emptyCount * 0.05);

  const raw = SCORE_WEIGHTS.structure * (1 - scatterRate) * depthPenalty * emptyPenalty;
  return clamp(raw, 0, SCORE_WEIGHTS.structure);
}

/**
 * Naming score (max 25).
 *
 * Formula: `25 * (1 - problem_name_rate)`
 *
 * problem_name_rate = (garbled + too_long + meaningless) / total
 * Note: a title can match multiple categories but is only counted once.
 */
export function calculateNamingScore(bookmarks: BookmarkNode[]): {
  score: number;
  garbledCount: number;
  longNameCount: number;
  meaninglessCount: number;
  problemNameRate: number;
} {
  const total = bookmarks.length;
  if (total === 0) {
    return { score: SCORE_WEIGHTS.naming, garbledCount: 0, longNameCount: 0, meaninglessCount: 0, problemNameRate: 0 };
  }

  let garbledCount = 0;
  let longNameCount = 0;
  let meaninglessCount = 0;
  const problemSet = new Set<string>();

  for (const bm of bookmarks) {
    const title = bm.title ?? '';

    if (isGarbled(title)) {
      garbledCount++;
      problemSet.add(bm.id);
    }
    if (title.length > 40) {
      longNameCount++;
      problemSet.add(bm.id);
    }
    if (isMeaningless(title)) {
      meaninglessCount++;
      problemSet.add(bm.id);
    }
  }

  const problemNameRate = problemSet.size / total;
  const raw = SCORE_WEIGHTS.naming * (1 - problemNameRate);
  return {
    score: clamp(raw, 0, SCORE_WEIGHTS.naming),
    garbledCount,
    longNameCount,
    meaninglessCount,
    problemNameRate,
  };
}

/**
 * Duplication score (max 20).
 *
 * Formula: `20 * (1 - min(duplicate_rate * 5, 1))`
 */
export function calculateDuplicationScore(bookmarks: BookmarkNode[]): {
  score: number;
  duplicateCount: number;
  duplicateRate: number;
} {
  const total = bookmarks.length;
  if (total === 0) {
    return { score: SCORE_WEIGHTS.duplication, duplicateCount: 0, duplicateRate: 0 };
  }

  const duplicateCount = countDuplicates(bookmarks);
  const duplicateRate = duplicateCount / total;
  const raw = SCORE_WEIGHTS.duplication * (1 - Math.min(duplicateRate * 5, 1));
  return {
    score: clamp(raw, 0, SCORE_WEIGHTS.duplication),
    duplicateCount,
    duplicateRate,
  };
}

/**
 * Classification score (max 25).
 *
 * Formula: `25 * classified_rate`
 *
 * classified_rate = bookmarks inside folders that contain >= 2 bookmark children / total
 */
export function calculateClassificationScore(
  bookmarks: BookmarkNode[],
  _folders: BookmarkNode[],
): {
  score: number;
  classifiedRate: number;
} {
  const total = bookmarks.length;
  if (total === 0) {
    return { score: SCORE_WEIGHTS.classification, classifiedRate: 1 };
  }

  // Build a map: folderId -> count of bookmark children
  const folderBookmarkCount = new Map<string, number>();
  for (const bm of bookmarks) {
    if (bm.parentId) {
      folderBookmarkCount.set(bm.parentId, (folderBookmarkCount.get(bm.parentId) ?? 0) + 1);
    }
  }

  // A bookmark is "classified" if its parent folder has >= 2 bookmark children
  let classifiedCount = 0;
  for (const bm of bookmarks) {
    if (bm.parentId && (folderBookmarkCount.get(bm.parentId) ?? 0) >= 2) {
      classifiedCount++;
    }
  }

  const classifiedRate = classifiedCount / total;
  const raw = SCORE_WEIGHTS.classification * classifiedRate;
  return {
    score: clamp(raw, 0, SCORE_WEIGHTS.classification),
    classifiedRate,
  };
}

// ---------------------------------------------------------------------------
// Persona detection
// ---------------------------------------------------------------------------

/**
 * Detect the user's collector persona based on bookmark URL categorization.
 *
 * For each bookmark, calls detectCategory(url) to get a category tag.
 * If any category exceeds its threshold in PERSONA_THRESHOLDS, that persona wins.
 * Personas are checked in priority order (highest threshold first).
 * Falls back to the generic "百变收藏家" persona.
 */
export function detectPersona(
  bookmarks: BookmarkNode[],
): {
  persona: PersonaTag;
  categoryDistribution: Map<string, number>;
} {
  const categoryCounts = new Map<string, number>();
  let categorizedCount = 0;

  for (const bm of bookmarks) {
    if (!bm.url) continue;
    const cat = detectCategory(bm.url);
    if (cat) {
      categoryCounts.set(cat, (categoryCounts.get(cat) ?? 0) + 1);
      categorizedCount++;
    }
  }

  const total = bookmarks.length;
  const fallback = PERSONA_TAGS.find((p) => p.tag === '百变收藏家')!;

  if (total === 0) {
    return { persona: fallback, categoryDistribution: categoryCounts };
  }

  // Check each persona threshold in the order defined in PERSONA_THRESHOLDS.
  // PERSONA_THRESHOLDS keys map persona tags to { category, threshold }.
  for (const [tag, { category, threshold }] of Object.entries(PERSONA_THRESHOLDS)) {
    const count = categoryCounts.get(category) ?? 0;
    if (count / total >= threshold) {
      const matched = PERSONA_TAGS.find((p) => p.tag === tag);
      if (matched) {
        return { persona: matched, categoryDistribution: categoryCounts };
      }
    }
  }

  return { persona: fallback, categoryDistribution: categoryCounts };
}

// ---------------------------------------------------------------------------
// Findings generation
// ---------------------------------------------------------------------------

/**
 * Generate human-readable findings from the diagnosis data.
 *
 * Each finding uses emotionally engaging Chinese copy from the PRD.
 * Only findings with count > 0 are included.
 */
export function generateFindings(data: {
  scatterCount: number;
  duplicateCount: number;
  longNameCount: number;
  emptyFolderCount: number;
  meaninglessCount: number;
}): Finding[] {
  const findings: Finding[] = [];

  if (data.scatterCount > 0) {
    findings.push({
      type: 'scatter',
      icon: 'map',
      message: `${data.scatterCount} 条书签散落在根目录`,
      count: data.scatterCount,
    });
  }

  if (data.duplicateCount > 0) {
    findings.push({
      type: 'duplicate',
      icon: 'copy',
      message: `${data.duplicateCount} 条重复书签`,
      count: data.duplicateCount,
    });
  }

  if (data.longNameCount > 0) {
    findings.push({
      type: 'longName',
      icon: 'ruler',
      message: `${data.longNameCount} 条书签名字过长`,
      count: data.longNameCount,
    });
  }

  if (data.emptyFolderCount > 0) {
    findings.push({
      type: 'emptyFolder',
      icon: 'package',
      message: `${data.emptyFolderCount} 个空文件夹`,
      count: data.emptyFolderCount,
    });
  }

  if (data.meaninglessCount > 0) {
    findings.push({
      type: 'meaningless',
      icon: 'ghost',
      message: `${data.meaninglessCount} 条书签缺少有效名称`,
      count: data.meaninglessCount,
    });
  }

  return findings;
}

// ---------------------------------------------------------------------------
// Fun insights generation
// ---------------------------------------------------------------------------

/**
 * Generate fun insights for the diagnosis report.
 *
 * Produces up to 4 insights:
 * - Oldest bookmark (by dateAdded)
 * - Top domain by bookmark count
 * - Category distribution summary
 * - Language ratio (zh/en)
 */
export function generateFunInsights(
  bookmarks: BookmarkNode[],
  domainCounts: Map<string, number>,
  categoryDistribution: Map<string, number>,
  langRatio: { zh: number; en: number; other: number },
): FunInsight[] {
  const insights: FunInsight[] = [];

  // 1. Oldest bookmark
  const withDate = bookmarks.filter((bm) => bm.dateAdded != null && bm.dateAdded > 0);
  if (withDate.length > 0) {
    const oldest = withDate.reduce((a, b) => (a.dateAdded! < b.dateAdded! ? a : b));
    const date = new Date(oldest.dateAdded!);
    const yearsAgo = Math.floor((Date.now() - oldest.dateAdded!) / (365.25 * 24 * 60 * 60 * 1000));
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    insights.push({
      type: 'oldest',
      icon: 'calendar',
      label: '最早的书签',
      value: yearsAgo > 0
        ? `"${truncate(oldest.title, 20)}" (${dateStr})，已经陪伴你 ${yearsAgo} 年了`
        : `"${truncate(oldest.title, 20)}" (${dateStr})`,
    });
  }

  // 2. Top domain
  if (domainCounts.size > 0) {
    let topDomain = '';
    let topCount = 0;
    for (const [domain, count] of domainCounts) {
      if (count > topCount) {
        topDomain = domain;
        topCount = count;
      }
    }
    insights.push({
      type: 'topDomain',
      icon: 'trophy',
      label: '收藏最多的网站',
      value: `${topDomain} (${topCount} 条)`,
    });
  }

  // 3. Category distribution
  if (categoryDistribution.size > 0) {
    const sorted = [...categoryDistribution.entries()].sort((a, b) => b[1] - a[1]);
    const topCategories = sorted
      .slice(0, 3)
      .map(([cat, count]) => `${categoryLabel(cat)} ${count}`)
      .join('、');
    insights.push({
      type: 'distribution',
      icon: 'bar-chart',
      label: '书签类型分布',
      value: topCategories,
    });
  }

  // 4. Language ratio
  const langTotal = langRatio.zh + langRatio.en + langRatio.other;
  if (langTotal > 0) {
    const zhPct = Math.round((langRatio.zh / langTotal) * 100);
    const enPct = Math.round((langRatio.en / langTotal) * 100);
    insights.push({
      type: 'langRatio',
      icon: 'languages',
      label: '中英文比例',
      value: `中文 ${zhPct}% / 英文 ${enPct}%`,
    });
  }

  return insights;
}

// ---------------------------------------------------------------------------
// Main entry point
// ---------------------------------------------------------------------------

/**
 * Run the full bookmark diagnosis algorithm.
 *
 * This is the main entry point called from the UI. It reads the bookmark tree
 * via the Chrome API, filters out excluded folders, calculates all four
 * dimension scores, detects the user persona, and generates findings and
 * fun insights.
 *
 * @param excludedFolderIds - Folder IDs to exclude from analysis (e.g. backup folders).
 * @param excludedBookmarkIds - Individual bookmark IDs to exclude from analysis.
 * @returns A complete DiagnosisResult ready for the story-flow UI.
 */
export async function runDiagnosis(
  excludedFolderIds: string[] = [],
  excludedBookmarkIds: string[] = [],
): Promise<DiagnosisResult> {
  const tree = await getTree();
  const folderExcludeSet = new Set(excludedFolderIds);
  const bookmarkExcludeSet = new Set(excludedBookmarkIds);

  // Filter out excluded folder subtrees and individual bookmarks by pruning the
  // tree before collection. We work on a shallow-copied tree so that we do not
  // mutate the Chrome API result.
  const filteredTree = pruneExcluded(tree, folderExcludeSet, bookmarkExcludeSet);

  // Collect bookmarks and folders from the filtered tree
  const bookmarks: BookmarkNode[] = [];
  const folders: BookmarkNode[] = [];
  for (const root of filteredTree) {
    collectAllBookmarks(root, bookmarks);
    collectAllFolders(root, folders);
  }

  // Edge case: no bookmarks at all
  if (bookmarks.length === 0) {
    const emptyScores: DiagnosisScores = {
      structure: SCORE_WEIGHTS.structure,
      naming: SCORE_WEIGHTS.naming,
      duplication: SCORE_WEIGHTS.duplication,
      classification: SCORE_WEIGHTS.classification,
    };
    const defaultPersona = PERSONA_TAGS.find((p) => p.tag === '百变收藏家')!;
    return {
      totalBookmarks: 0,
      totalFolders: folders.length,
      totalDomains: 0,
      scores: emptyScores,
      totalScore: 100,
      persona: defaultPersona,
      findings: [],
      funInsights: [],
      oldestBookmark: undefined,
      topDomains: [],
      categoryDistribution: [],
      langRatio: { zh: 0, en: 0, other: 0 },
      scatterCount: 0,
      duplicateCount: 0,
      longNameCount: 0,
      emptyFolderCount: 0,
      meaninglessCount: 0,
      problemNameRate: 0,
      duplicateRate: 0,
      classifiedRate: 1,
      timestamp: Date.now(),
    };
  }

  // --- Score calculations ---
  const structureScore = calculateStructureScore(bookmarks, folders, filteredTree);

  const namingResult = calculateNamingScore(bookmarks);

  const duplicationResult = calculateDuplicationScore(bookmarks);

  const classificationResult = calculateClassificationScore(bookmarks, folders);

  const scores: DiagnosisScores = {
    structure: round2(structureScore),
    naming: round2(namingResult.score),
    duplication: round2(duplicationResult.score),
    classification: round2(classificationResult.score),
  };

  const totalScore = Math.round(scores.structure + scores.naming + scores.duplication + scores.classification);

  // --- Scatter count (bookmarks directly under root folders) ---
  const rootIds = new Set([BOOKMARK_BAR_ID, OTHER_BOOKMARKS_ID]);
  const scatterCount = bookmarks.filter((bm) => bm.parentId != null && rootIds.has(bm.parentId)).length;

  // --- Empty folder count ---
  const emptyFolderCount = folders.filter((f) => !f.children || f.children.length === 0).length;

  // --- Persona detection ---
  const { persona, categoryDistribution: catDistMap } = detectPersona(bookmarks);

  // --- Domain counts ---
  const domainCounts = countDomains(bookmarks);

  // --- Language ratio ---
  const langRatio = { zh: 0, en: 0, other: 0 };
  for (const bm of bookmarks) {
    const lang = detectLanguage(bm.title ?? '');
    langRatio[lang]++;
  }

  // --- Category distribution as sorted array ---
  const categoryDistribution = [...catDistMap.entries()]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count);

  // --- Top domains as sorted array ---
  const topDomains = [...domainCounts.entries()]
    .map(([domain, count]) => ({ domain, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // --- Oldest bookmark ---
  const withDate = bookmarks.filter((bm) => bm.dateAdded != null && bm.dateAdded > 0);
  let oldestBookmark: { title: string; dateAdded: number } | undefined;
  if (withDate.length > 0) {
    const oldest = withDate.reduce((a, b) => (a.dateAdded! < b.dateAdded! ? a : b));
    oldestBookmark = { title: oldest.title, dateAdded: oldest.dateAdded! };
  }

  // --- Findings ---
  const findings = generateFindings({
    scatterCount,
    duplicateCount: duplicationResult.duplicateCount,
    longNameCount: namingResult.longNameCount,
    emptyFolderCount,
    meaninglessCount: namingResult.meaninglessCount,
  });

  // --- Fun insights ---
  const funInsights = generateFunInsights(bookmarks, domainCounts, catDistMap, langRatio);

  return {
    totalBookmarks: bookmarks.length,
    totalFolders: folders.length,
    totalDomains: domainCounts.size,
    scores,
    totalScore: clamp(totalScore, 0, 100),
    persona,
    findings,
    funInsights,
    oldestBookmark,
    topDomains,
    categoryDistribution,
    langRatio,
    scatterCount,
    duplicateCount: duplicationResult.duplicateCount,
    longNameCount: namingResult.longNameCount,
    emptyFolderCount,
    meaninglessCount: namingResult.meaninglessCount,
    problemNameRate: round2(namingResult.problemNameRate),
    duplicateRate: round2(duplicationResult.duplicateRate),
    classifiedRate: round2(classificationResult.classifiedRate),
    timestamp: Date.now(),
  };
}

// ---------------------------------------------------------------------------
// Internal utilities
// ---------------------------------------------------------------------------

/**
 * Recursively prune excluded folder subtrees and individual bookmarks from the
 * bookmark tree.
 *
 * - If a node's ID is in `folderExcludeSet`, the entire subtree is removed.
 * - If a node's ID is in `bookmarkExcludeSet`, only that node is removed.
 *
 * Returns a new tree structure (shallow copies of nodes). Does not mutate the input.
 */
function pruneExcluded(
  nodes: BookmarkNode[],
  folderExcludeSet: Set<string>,
  bookmarkExcludeSet: Set<string>,
): BookmarkNode[] {
  if (folderExcludeSet.size === 0 && bookmarkExcludeSet.size === 0) return nodes;

  return nodes
    .filter((node) => !folderExcludeSet.has(node.id) && !bookmarkExcludeSet.has(node.id))
    .map((node) => {
      if (!node.children) return node;
      return {
        ...node,
        children: pruneExcluded(node.children, folderExcludeSet, bookmarkExcludeSet),
      };
    });
}

/** Clamp a number to [min, max]. */
function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/** Round to 2 decimal places. */
function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Truncate a string with ellipsis if it exceeds maxLen. */
function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen) + '...';
}

/** Map category keys to human-readable Chinese labels. */
function categoryLabel(category: string): string {
  const labels: Record<string, string> = {
    ai: 'AI 工具',
    dev: '编程开发',
    content: '内容创作',
    design: '设计',
    resource: '资源下载',
    tool: '实用工具',
  };
  return labels[category] ?? category;
}
