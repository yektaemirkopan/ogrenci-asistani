import type { Db } from './db';
import { migrate } from './migrations';
import { createTestDb } from './test-db';
import { addTopic, loadTopics } from './topics';

async function setup() {
  const db = createTestDb();
  await migrate(db);
  return db;
}

const add = (db: Db, id: string, name: string, parentId: string | null = null) =>
  addTopic(db, { id, name, parentId, now: 5 });

const remove = (db: Db, id: string) => db.runAsync('UPDATE topics SET deleted_at = 1 WHERE id = ?', [id]);

describe('addTopic', () => {
  it('saves a subject and a topic under it, oldest first', async () => {
    const db = await setup();
    expect(await add(db, 'fiz', '  AP   Physics 1 ')).toBe('fiz');
    expect(await add(db, 'dalga', 'Dalgalar', 'fiz')).toBe('dalga');
    expect(await loadTopics(db)).toEqual([
      { id: 'fiz', name: 'AP Physics 1', parentId: null },
      { id: 'dalga', name: 'Dalgalar', parentId: 'fiz' },
    ]);
  });

  it('returns the existing subject instead of adding it twice', async () => {
    const db = await setup();
    await add(db, 'fiz', 'Fizik');
    expect(await add(db, 'fiz2', 'FİZİK')).toBe('fiz');
    expect(await loadTopics(db)).toHaveLength(1);
  });

  it('allows the same topic name under another subject', async () => {
    const db = await setup();
    await add(db, 'fiz', 'Fizik');
    await add(db, 'kim', 'Kimya');
    await add(db, 'f1', 'Enerji', 'fiz');
    expect(await add(db, 'k1', 'Enerji', 'kim')).toBe('k1');
  });

  it('adds a new record when the old one was deleted', async () => {
    const db = await setup();
    await add(db, 'fiz', 'Fizik');
    await remove(db, 'fiz');
    expect(await add(db, 'fiz2', 'Fizik')).toBe('fiz2');
  });

  it('refuses an empty name', async () => {
    const db = await setup();
    await expect(add(db, 'x', '   ')).rejects.toThrow(/empty/);
  });
});

describe('loadTopics', () => {
  it('leaves out deleted topics', async () => {
    const db = await setup();
    await add(db, 'fiz', 'Fizik');
    await add(db, 'dalga', 'Dalgalar', 'fiz');
    await remove(db, 'dalga');
    expect((await loadTopics(db)).map((t) => t.id)).toEqual(['fiz']);
  });
});
