import type { BookmarkNode, BackupManifest } from '@/shared/types';
import { getTree, collectAllBookmarks, createFolder, moveBookmark, getChildren, findInFolder, removeTree } from './bookmarks';
import { getStorageItem, setStorageItem } from './storage';
import { BACKUP_FOLDER_PREFIX, TRASH_FOLDER_NAME, OTHER_BOOKMARKS_ID } from '@/shared/constants';

/**
 * Create a dual-layer backup before execution
 * Layer A: Visible folder with flattened bookmark copies
 * Layer B: Full bookmark tree JSON snapshot in chrome.storage
 */
export async function createBackup(): Promise<BackupManifest> {
  const tree = await getTree();
  const root = tree[0];
  const allBookmarks = collectAllBookmarks(root);
  const timestamp = Date.now();
  const dateStr = new Date(timestamp).toISOString().split('T')[0];
  const backupName = `${BACKUP_FOLDER_PREFIX}${dateStr}`;

  // Layer A: Create backup folder with flattened copies
  const backupFolder = await createFolder(OTHER_BOOKMARKS_ID, backupName);

  for (const bm of allBookmarks) {
    if (!bm.url) continue;
    try {
      await chrome.bookmarks.create({
        parentId: backupFolder.id,
        title: bm.title,
        url: bm.url,
      });
    } catch {
      // Skip failures silently
    }
  }

  // Layer B: Save full tree snapshot to storage
  const manifest: BackupManifest = {
    id: `backup-${timestamp}`,
    folderId: backupFolder.id,
    timestamp,
    bookmarkCount: allBookmarks.length,
    snapshot: JSON.parse(JSON.stringify(root.children || [])),
  };

  // Save manifest
  const existingManifests = (await getStorageItem<BackupManifest[]>('tidymarks-backups')) || [];
  existingManifests.push(manifest);
  await setStorageItem('tidymarks-backups', existingManifests);

  return manifest;
}

/**
 * Restore bookmarks from a backup manifest
 */
export async function restoreFromBackup(manifest: BackupManifest): Promise<{ restored: number; errors: string[] }> {
  const errors: string[] = [];
  let restored = 0;

  // Get current tree to build ID map
  const currentTree = await getTree();
  const currentBookmarks = collectAllBookmarks(currentTree[0]);
  const urlToIds = new Map<string, string>();
  for (const bm of currentBookmarks) {
    if (bm.url) urlToIds.set(bm.url, bm.id);
  }

  // Rebuild folder structure from snapshot
  async function restoreNode(snapshotNode: BookmarkNode, parentId: string) {
    if (snapshotNode.url) {
      // It's a bookmark - find and move it back
      const currentId = urlToIds.get(snapshotNode.url);
      if (currentId) {
        try {
          await moveBookmark(currentId, { parentId });
          restored++;
        } catch (err) {
          errors.push(`Failed to restore: ${snapshotNode.title}`);
        }
      }
    } else if (snapshotNode.children) {
      // It's a folder - create or find it
      let folderId: string;
      const existing = await findInFolder(parentId, snapshotNode.title);
      if (existing) {
        folderId = existing.id;
      } else {
        try {
          const folder = await createFolder(parentId, snapshotNode.title);
          folderId = folder.id;
        } catch {
          errors.push(`Failed to create folder: ${snapshotNode.title}`);
          return;
        }
      }

      for (const child of snapshotNode.children) {
        await restoreNode(child, folderId);
      }
    }
  }

  // Restore each top-level node
  for (const topNode of manifest.snapshot) {
    if (topNode.id) {
      await restoreNode(topNode, topNode.parentId || '0');
    }
  }

  return { restored, errors };
}

/**
 * List all backup manifests
 */
export async function listBackups(): Promise<BackupManifest[]> {
  return (await getStorageItem<BackupManifest[]>('tidymarks-backups')) || [];
}

/**
 * Delete a backup (both folder and manifest)
 */
export async function deleteBackup(backupId: string): Promise<void> {
  const manifests = await listBackups();
  const manifest = manifests.find(m => m.id === backupId);

  if (manifest) {
    // Remove folder
    try {
      await removeTree(manifest.folderId);
    } catch {
      // Folder might already be gone
    }

    // Remove from manifests
    const updated = manifests.filter(m => m.id !== backupId);
    await setStorageItem('tidymarks-backups', updated);
  }
}

/**
 * Get or create the TidyMarks Trash folder
 */
export async function getOrCreateTrashFolder(): Promise<string> {
  const children = await getChildren(OTHER_BOOKMARKS_ID);
  const existing = children.find(c => c.title === TRASH_FOLDER_NAME && !c.url);
  if (existing) return existing.id;

  const folder = await createFolder(OTHER_BOOKMARKS_ID, TRASH_FOLDER_NAME);
  return folder.id;
}
