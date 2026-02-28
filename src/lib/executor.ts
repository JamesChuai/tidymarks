import type { OrganizationPlan, ExecutionProgress, ExecutionStats, ExecutionStep } from '@/shared/types';
import { getTree, collectAllBookmarks, createFolder, moveBookmark, updateBookmark, getChildren, findInFolder } from './bookmarks';
import { createBackup, getOrCreateTrashFolder } from './backup';
import { runDiagnosis } from './diagnosis';
import { BOOKMARK_BAR_ID } from '@/shared/constants';

type ProgressCallback = (progress: ExecutionProgress) => void;

/**
 * Execute an organization plan with safety measures
 */
export async function executePlan(
  plan: OrganizationPlan,
  onProgress: ProgressCallback,
): Promise<ExecutionStats> {
  const errors: string[] = [];
  let moved = 0;
  let renamed = 0;
  let deleted = 0;
  let foldersCreated = 0;

  const steps: ExecutionStep[] = ['backup', 'createFolders', 'move', 'rename', 'softDelete', 'cleanup'];
  const totalSteps = steps.length;

  function emitProgress(step: ExecutionStep, current: number, total: number, message: string) {
    onProgress({
      step,
      stepIndex: steps.indexOf(step),
      totalSteps,
      current,
      total,
      message,
      errors: [...errors],
    });
  }

  // Step 1: Backup
  emitProgress('backup', 0, 1, '正在备份书签……');
  const _backup = await createBackup();
  void _backup;
  const beforeScore = (await runDiagnosis([])).totalScore;
  emitProgress('backup', 1, 1, '备份完成');

  // Build URL → chrome bookmark ID map
  const tree = await getTree();
  const allBookmarks = collectAllBookmarks(tree[0]);
  const urlToBookmark = new Map<string, chrome.bookmarks.BookmarkTreeNode>();
  for (const bm of allBookmarks) {
    if (bm.url) urlToBookmark.set(bm.url, bm as unknown as chrome.bookmarks.BookmarkTreeNode);
  }

  // Step 2: Create folders
  const folderIdMap = new Map<string, string>(); // taxonomy id → chrome folder id
  const folderItems = plan.taxonomy;
  let folderIndex = 0;
  const totalFolderItems = countTaxonomyItems(folderItems);

  emitProgress('createFolders', 0, totalFolderItems, '正在创建文件夹……');

  async function createTaxonomyFolders(items: typeof folderItems, parentId: string) {
    for (const item of items) {
      try {
        const existing = await findInFolder(parentId, item.name);
        const folder = existing || await createFolder(parentId, item.name);
        folderIdMap.set(item.id, folder.id);
        if (!existing) foldersCreated++;
        folderIndex++;
        emitProgress('createFolders', folderIndex, totalFolderItems, `创建: ${item.name}`);

        if (item.children) {
          await createTaxonomyFolders(item.children, folder.id);
        }
      } catch (err) {
        errors.push(`创建文件夹失败: ${item.name}`);
      }
    }
  }

  await createTaxonomyFolders(folderItems, BOOKMARK_BAR_ID);

  // Step 3: Move bookmarks
  const moveAssignments = plan.assignments.filter(a => a.action === 'move' || a.action === 'move+rename');
  emitProgress('move', 0, moveAssignments.length, '正在移动书签……');

  for (let i = 0; i < moveAssignments.length; i++) {
    const assignment = moveAssignments[i];
    if (!assignment.folderId) continue;

    const chromeFolderId = folderIdMap.get(assignment.folderId);
    if (!chromeFolderId) {
      errors.push(`找不到文件夹: ${assignment.folderId}`);
      continue;
    }

    const bm = urlToBookmark.get(assignment.url);
    if (!bm) continue;

    try {
      await moveBookmark(bm.id, { parentId: chromeFolderId });
      moved++;
    } catch (err) {
      errors.push(`移动失败: ${assignment.originalTitle || assignment.url}`);
    }

    emitProgress('move', i + 1, moveAssignments.length, `移动: ${assignment.newTitle || assignment.originalTitle}`);
  }

  // Step 4: Rename bookmarks
  const renameAssignments = plan.assignments.filter(
    a => (a.action === 'rename' || a.action === 'move+rename') && a.newTitle,
  );
  emitProgress('rename', 0, renameAssignments.length, '正在重命名……');

  for (let i = 0; i < renameAssignments.length; i++) {
    const assignment = renameAssignments[i];
    const bm = urlToBookmark.get(assignment.url);
    if (!bm || !assignment.newTitle) continue;

    try {
      await updateBookmark(bm.id, { title: assignment.newTitle });
      renamed++;
    } catch (err) {
      errors.push(`重命名失败: ${assignment.originalTitle}`);
    }

    emitProgress('rename', i + 1, renameAssignments.length, `重命名: ${assignment.newTitle}`);
  }

  // Step 5: Soft delete
  const deleteAssignments = plan.assignments.filter(a => a.action === 'delete');
  emitProgress('softDelete', 0, deleteAssignments.length, '正在清理……');

  if (deleteAssignments.length > 0) {
    const trashId = await getOrCreateTrashFolder();

    for (let i = 0; i < deleteAssignments.length; i++) {
      const assignment = deleteAssignments[i];
      const bm = urlToBookmark.get(assignment.url);
      if (!bm) continue;

      try {
        await moveBookmark(bm.id, { parentId: trashId });
        deleted++;
      } catch (err) {
        errors.push(`删除失败: ${assignment.originalTitle || assignment.url}`);
      }

      emitProgress('softDelete', i + 1, deleteAssignments.length, `清理: ${assignment.originalTitle}`);
    }
  }

  // Step 6: Cleanup empty folders
  emitProgress('cleanup', 0, 1, '最后收尾……');
  await cleanEmptyFolders(BOOKMARK_BAR_ID, folderIdMap);
  emitProgress('cleanup', 1, 1, '收尾完成');

  // Calculate after score
  const afterScore = (await runDiagnosis([])).totalScore;

  return {
    moved,
    renamed,
    deleted,
    foldersCreated,
    errors,
    beforeScore,
    afterScore,
    timestamp: Date.now(),
  };
}

function countTaxonomyItems(items: OrganizationPlan['taxonomy']): number {
  let count = 0;
  for (const item of items) {
    count++;
    if (item.children) {
      count += countTaxonomyItems(item.children);
    }
  }
  return count;
}

async function cleanEmptyFolders(parentId: string, protectedIds: Map<string, string>) {
  const protectedSet = new Set(protectedIds.values());
  const children = await getChildren(parentId);

  for (const child of children) {
    if (child.url) continue; // Skip bookmarks

    await cleanEmptyFolders(child.id, protectedIds);

    const remaining = await getChildren(child.id);
    if (remaining.length === 0 && !protectedSet.has(child.id)) {
      try {
        await chrome.bookmarks.remove(child.id);
      } catch {
        // Skip
      }
    }
  }
}
