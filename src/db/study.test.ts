import type { Db, SqlValue } from './db';
import { migrate } from './migrations';
import { loadStudyHome, saveLastTopicId } from './study';
import { createTestDb } from './test-db';

const MIN = 60_000;
const at = (hour: number, minute = 0, day = 25) => new Date(2026, 11, day, hour, minute).getTime();
const NOW = at(20);

const insert = (db: Db, table: string, row: Record<string, SqlValue>) => {
  const full: Record<string, SqlValue> = { created_at: 1, updated_at: 1, ...row };
  const keys = Object.keys(full);
  return db.runAsync(
    `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map(() => '?').join(', ')})`,
    Object.values(full),
  );
};

const session = (db: Db, id: string, row: Record<string, SqlValue>) =>
  insert(db, 'sessions', { id, topic_id: 'fonk', group_id: id, ...row });

async function setup() {
  const db = createTestDb();
  await migrate(db);
  await insert(db, 'topics', { id: 'mat', name: 'Matematik' });
  await insert(db, 'topics', { id: 'fonk', name: 'Fonksiyonlar', parent_id: 'mat' });
  return db;
}

const todayIds = async (db: Db) => (await loadStudyHome(db, NOW)).todaySessions.map((s) => s.id);

describe('loadStudyHome', () => {
  it('is empty for a new student', async () => {
    const db = createTestDb();
    await migrate(db);
    expect(await loadStudyHome(db, NOW)).toEqual({ selection: null, hasLiveSession: false, todaySessions: [] });
  });

  it('subtracts breaks and adds up the questions', async () => {
    const db = await setup();
    await session(db, 's1', { started_at: at(17), ended_at: at(18), correct: 15, wrong: 3, blank: 2 });
    const pause = { session_id: 's1', kind: 'pause' };
    await insert(db, 'session_breaks', { ...pause, id: 'b1', started_at: at(17, 10), ended_at: at(17, 20) });
    await insert(db, 'session_breaks', { ...pause, id: 'b2', started_at: at(17, 30), ended_at: at(17, 40), deleted_at: 1 });
    expect((await loadStudyHome(db, NOW)).todaySessions).toEqual([
      {
        id: 's1',
        title: 'Matematik, Fonksiyonlar',
        subjectName: 'Matematik',
        topicName: 'Fonksiyonlar',
        startedAt: at(17),
        endedAt: at(18),
        durationMs: 50 * MIN,
        questionCount: 20,
      },
    ]);
  });

  it('tells a missing result from a topic study', async () => {
    const db = await setup();
    await session(db, 'none', { started_at: at(10), ended_at: at(11) });
    await session(db, 'zero', { started_at: at(9), ended_at: at(10), correct: 0, wrong: 0, blank: 0 });
    expect((await loadStudyHome(db, NOW)).todaySessions.map((s) => s.questionCount)).toEqual([null, 0]);
  });

  it('shows sessions started today, newest first', async () => {
    const db = await setup();
    await session(db, 'yesterday', { started_at: at(23, 59, 24), ended_at: at(0, 30) });
    await session(db, 'midnight', { started_at: at(0), ended_at: at(1) });
    await session(db, 'evening', { started_at: at(19), ended_at: at(20) });
    await session(db, 'tomorrow', { started_at: at(0, 0, 26), ended_at: at(1, 0, 26) });
    expect(await todayIds(db)).toEqual(['evening', 'midnight']);
  });

  it('leaves out running and deleted sessions', async () => {
    const db = await setup();
    await session(db, 'running', { started_at: at(19) });
    await session(db, 'deleted', { started_at: at(18), ended_at: at(19), deleted_at: 1 });
    expect(await todayIds(db)).toEqual([]);
  });

  it('still names a session whose topic was deleted', async () => {
    const db = await setup();
    await session(db, 's1', { started_at: at(18), ended_at: at(19) });
    await db.runAsync('UPDATE topics SET deleted_at = 1', []);
    expect((await loadStudyHome(db, NOW)).todaySessions[0].title).toBe('Matematik, Fonksiyonlar');
  });
});

describe('saveLastTopicId', () => {
  it('remembers the latest choice', async () => {
    const db = await setup();
    await saveLastTopicId(db, 'mat', 1);
    await saveLastTopicId(db, 'fonk', 2);
    expect((await loadStudyHome(db, NOW)).selection).toEqual({
      topicId: 'fonk',
      subjectName: 'Matematik',
      topicName: 'Fonksiyonlar',
    });
  });

  it('forgets a choice whose subject was deleted', async () => {
    const db = await setup();
    await saveLastTopicId(db, 'fonk', 1);
    await db.runAsync("UPDATE topics SET deleted_at = 1 WHERE id = 'mat'", []);
    expect((await loadStudyHome(db, NOW)).selection).toBeNull();
  });
});
