import type { Db } from './db';
import { migrate, migrations } from './migrations';
import { createTestDb } from './test-db';

const version = async (db: Db) => (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []))?.user_version;

const columns = async (db: Db, table: string) =>
  (await db.getAllAsync<{ name: string }>('SELECT name FROM pragma_table_info(?)', [table])).map((c) => c.name);

const addTopic = (db: Db, id: string, name: string) =>
  db.runAsync('INSERT INTO topics (id, name, created_at, updated_at) VALUES (?, ?, 1, 1)', [id, name]);

const addSession = (db: Db, id: string, topicId: string, result: (number | null)[]) =>
  db.runAsync(
    `INSERT INTO sessions (id, topic_id, group_id, started_at, correct, wrong, blank, created_at, updated_at)
     VALUES (?, ?, 'g', 1, ?, ?, ?, 1, 1)`,
    [id, topicId, ...result],
  );

describe('migrate', () => {
  it.each(['topics', 'sessions', 'session_breaks', 'questions', 'question_topics', 'attempts'])(
    'creates %s with the shared record columns',
    async (table) => {
      const db = createTestDb();
      await migrate(db);
      expect(await columns(db, table)).toEqual(
        expect.arrayContaining(['id', 'created_at', 'updated_at', 'deleted_at']),
      );
    },
  );

  it('keeps records when the app opens again', async () => {
    const db = createTestDb();
    await migrate(db);
    await addTopic(db, 't1', "İlker'in dersi");
    await migrate(db);
    expect(await db.getAllAsync('SELECT name FROM topics', [])).toEqual([{ name: "İlker'in dersi" }]);
    expect(await version(db)).toBe(migrations.length);
  });

  it('runs only the missing steps and keeps old records', async () => {
    const db = createTestDb();
    await migrate(db);
    await addTopic(db, 't1', 'Fizik');
    await migrate(db, [...migrations, 'ALTER TABLE topics ADD COLUMN color TEXT']);
    expect(await db.getAllAsync('SELECT name, color FROM topics', [])).toEqual([{ name: 'Fizik', color: null }]);
    expect(await version(db)).toBe(migrations.length + 1);
  });

  it('undoes everything when a step fails', async () => {
    const db = createTestDb();
    await migrate(db);
    await addTopic(db, 't1', 'Fizik');
    const broken = [...migrations, 'DELETE FROM topics; ALTER TABLE missing ADD COLUMN x TEXT'];
    await expect(migrate(db, broken)).rejects.toThrow(/missing/);
    expect(await db.getAllAsync('SELECT name FROM topics', [])).toEqual([{ name: 'Fizik' }]);
    expect(await version(db)).toBe(migrations.length);
  });

  it('refuses a database from a newer app', async () => {
    const db = createTestDb();
    await db.execAsync(`PRAGMA user_version = ${migrations.length + 1}`);
    await expect(migrate(db)).rejects.toThrow(/newer/);
  });

  it('refuses a session whose topic does not exist', async () => {
    const db = createTestDb();
    await migrate(db);
    await expect(addSession(db, 's1', 'nope', [null, null, null])).rejects.toThrow(/FOREIGN KEY/);
  });

  it('refuses a half-entered result', async () => {
    const db = createTestDb();
    await migrate(db);
    await addTopic(db, 't1', 'Fizik');
    await addSession(db, 's1', 't1', [null, null, null]);
    await addSession(db, 's2', 't1', [0, 0, 0]);
    await expect(addSession(db, 's3', 't1', [5, null, null])).rejects.toThrow(/CHECK/);
  });
});
