import { cleanTopicName, sameTopicName, type TopicNode } from '@/lib/topics';

import type { Db } from './db';

export type Topic = {
  id: string;
  name: string;
  /** Null for a subject. */
  parentId: string | null;
};

/** Subjects and topics the student can pick, in the order they were added. */
export function loadTopics(db: Db): Promise<Topic[]> {
  return db.getAllAsync<Topic>(
    'SELECT id, name, parent_id AS parentId FROM topics WHERE deleted_at IS NULL ORDER BY created_at, rowid',
    [],
  );
}

/** Every topic by id, deleted ones too, so old sessions keep their names. */
export async function loadTopicNodes(db: Db): Promise<Map<string, TopicNode>> {
  const rows = await db.getAllAsync<{
    id: string;
    name: string;
    parentId: string | null;
    deletedAt: number | null;
  }>('SELECT id, name, parent_id AS parentId, deleted_at AS deletedAt FROM topics', []);
  return new Map(rows.map((t) => [t.id, { name: t.name, parentId: t.parentId, deleted: t.deletedAt !== null }]));
}

/**
 * Adds a subject, or a topic under `parentId`, and returns its id.
 * When the same name is already there, returns that record's id instead.
 */
export async function addTopic(
  db: Db,
  topic: { id: string; name: string; parentId: string | null; now: number },
): Promise<string> {
  const name = cleanTopicName(topic.name);
  if (name === '') throw new Error('Topic name is empty');

  const existing = (await loadTopics(db)).find((t) => t.parentId === topic.parentId && sameTopicName(t.name, name));
  if (existing) return existing.id;

  await db.runAsync('INSERT INTO topics (id, name, parent_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)', [
    topic.id,
    name,
    topic.parentId,
    topic.now,
    topic.now,
  ]);
  return topic.id;
}
