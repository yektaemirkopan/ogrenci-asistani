import { trashDaysLeft } from '@/lib/trash';

import type { Db } from './db';
import { listQuestions, type ArchivedQuestion } from './questions';

export type DeletedQuestion = ArchivedQuestion & { deletedAt: number };

/** The photo files, passed in so this can be tested without a phone. */
export type PhotoFiles = { exists: (path: string) => boolean; delete: (path: string) => void };

/** Questions that can still be restored, the last deleted first. Without a photo path they are gone for good. */
export async function loadDeletedQuestions(db: Db): Promise<DeletedQuestion[]> {
  const list = await listQuestions(db, 'deleted_at IS NOT NULL AND image_uri IS NOT NULL');
  return list
    .map(({ deletedAt, ...q }) => ({ ...q, deletedAt: deletedAt ?? 0 }))
    .sort((a, b) => b.deletedAt - a.deletedAt);
}

/** Puts the question back in the archive with all its attempts. */
export async function restoreQuestion(db: Db, q: { id: string; now: number }): Promise<void> {
  await db.runAsync(
    'UPDATE questions SET deleted_at = NULL, updated_at = ? WHERE id = ? AND image_uri IS NOT NULL',
    [q.now, q.id],
  );
}

/** Deletes the photo for good. The record stays, marked as deleted. */
export async function purgeQuestion(
  db: Db,
  photos: PhotoFiles,
  q: Pick<DeletedQuestion, 'id' | 'imagePath'>,
  now: number,
): Promise<void> {
  // The file first: if this fails, the question stays in the list and can be tried again.
  if (q.imagePath && photos.exists(q.imagePath)) photos.delete(q.imagePath);
  await db.runAsync(
    'UPDATE questions SET image_uri = NULL, updated_at = ? WHERE id = ? AND deleted_at IS NOT NULL',
    [now, q.id],
  );
}

/** Purges questions whose time is up or whose photo is already gone. */
export async function cleanTrash(db: Db, photos: PhotoFiles, now: number): Promise<void> {
  for (const q of await loadDeletedQuestions(db)) {
    try {
      if (trashDaysLeft(q.deletedAt, now) === 0 || !q.imagePath || !photos.exists(q.imagePath)) {
        await purgeQuestion(db, photos, q, now);
      }
    } catch {
      // Tried again the next time the app opens.
    }
  }
}
