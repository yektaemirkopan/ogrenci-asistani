import type { Db } from './db';
import {
  endBreak,
  finishSession,
  loadLiveSession,
  reopenSession,
  startBreak,
  startSession,
  switchTopic,
} from './live-session';
import { migrate } from './migrations';
import { loadStudyHome } from './study';
import { createTestDb } from './test-db';
import { addTopic } from './topics';

const MIN = 60_000;
const T0 = new Date(2026, 11, 25, 17).getTime();

async function setup() {
  const db = createTestDb();
  await migrate(db);
  await addTopic(db, { id: 'fiz', name: 'Fizik', parentId: null, now: 1 });
  await addTopic(db, { id: 'opt', name: 'Optik', parentId: 'fiz', now: 2 });
  await addTopic(db, { id: 'kim', name: 'Kimya', parentId: null, now: 3 });
  await startSession(db, { id: 's1', topicId: 'opt', now: T0 });
  return db;
}

const today = async (db: Db) => (await loadStudyHome(db, T0 + 60 * MIN)).todaySessions;

describe('live session', () => {
  it('is null when nothing is running', async () => {
    const db = createTestDb();
    await migrate(db);
    expect(await loadLiveSession(db)).toBeNull();
  });

  it('is found again after the app was closed', async () => {
    const db = await setup();
    expect(await loadLiveSession(db)).toEqual({
      id: 's1',
      groupId: 's1',
      topicId: 'opt',
      subjectName: 'Fizik',
      topicName: 'Optik',
      startedAt: T0,
      endedAt: null,
      breaks: [],
      parts: [],
    });
    expect((await loadStudyHome(db, T0)).hasLiveSession).toBe(true);
  });

  it('does not start a second one', async () => {
    const db = await setup();
    await startSession(db, { id: 's2', topicId: 'kim', now: T0 + MIN });
    expect((await loadLiveSession(db))?.id).toBe('s1');
    await finishSession(db, { sessionId: 's1', now: T0 + 2 * MIN });
    expect(await loadLiveSession(db)).toBeNull();
  });

  it('keeps one open break at a time', async () => {
    const db = await setup();
    await startBreak(db, { id: 'b1', sessionId: 's1', kind: 'rest', now: T0 + MIN });
    await startBreak(db, { id: 'b2', sessionId: 's1', kind: 'pause', now: T0 + 2 * MIN });
    await endBreak(db, { sessionId: 's1', now: T0 + 3 * MIN });
    expect((await loadLiveSession(db))?.breaks).toEqual([
      { kind: 'rest', startedAt: T0 + MIN, endedAt: T0 + 3 * MIN },
    ]);
  });

  it('closes the open break when it finishes', async () => {
    const db = await setup();
    await startBreak(db, { id: 'b1', sessionId: 's1', kind: 'pause', now: T0 + 10 * MIN });
    await finishSession(db, { sessionId: 's1', now: T0 + 30 * MIN });
    expect(await db.getAllAsync('SELECT ended_at AS e FROM session_breaks', [])).toEqual([{ e: T0 + 30 * MIN }]);
    expect(await today(db)).toEqual([
      expect.objectContaining({ id: 's1', durationMs: 10 * MIN, questionCount: null }),
    ]);
  });

  it('never ends before it started', async () => {
    const db = await setup();
    await finishSession(db, { sessionId: 's1', now: T0 - MIN });
    expect((await today(db))[0].endedAt).toBe(T0);
  });

  it('does not move the end of a finished session', async () => {
    const db = await setup();
    await finishSession(db, { sessionId: 's1', now: T0 + 5 * MIN });
    await finishSession(db, { sessionId: 's1', now: T0 + 50 * MIN });
    expect((await today(db))[0].endedAt).toBe(T0 + 5 * MIN);
  });
});

describe('switchTopic', () => {
  it('closes the old subject and starts the new one in the same group', async () => {
    const db = await setup();
    await startBreak(db, { id: 'b1', sessionId: 's1', kind: 'pause', now: T0 + 10 * MIN });
    await switchTopic(db, { sessionId: 's1', newId: 's2', topicId: 'kim', now: T0 + 20 * MIN });
    expect(await loadLiveSession(db)).toEqual({
      id: 's2',
      groupId: 's1',
      topicId: 'kim',
      subjectName: 'Kimya',
      topicName: null,
      startedAt: T0 + 20 * MIN,
      endedAt: null,
      breaks: [],
      parts: [{ id: 's1', title: 'Fizik, Optik', durationMs: 10 * MIN }],
    });
    expect((await loadStudyHome(db, T0)).selection?.topicId).toBe('kim');
  });

  it('changes nothing for the same topic', async () => {
    const db = await setup();
    await switchTopic(db, { sessionId: 's1', newId: 's2', topicId: 'opt', now: T0 + MIN });
    expect((await loadLiveSession(db))?.id).toBe('s1');
  });

  it('keeps the old session running when the new one cannot be saved', async () => {
    const db = await setup();
    await expect(
      switchTopic(db, { sessionId: 's1', newId: 's2', topicId: 'missing', now: T0 + MIN }),
    ).rejects.toThrow(/FOREIGN KEY/);
    expect((await loadLiveSession(db))?.id).toBe('s1');
  });
});

describe('reopenSession', () => {
  it('comes back paused, so time on the result screen is not study time', async () => {
    const db = await setup();
    await finishSession(db, { sessionId: 's1', now: T0 + 30 * MIN });
    await reopenSession(db, { groupId: 's1', breakId: 'b1', now: T0 + 40 * MIN });
    const live = await loadLiveSession(db);
    expect(live?.id).toBe('s1');
    expect(live?.breaks).toEqual([{ kind: 'pause', startedAt: T0 + 30 * MIN, endedAt: null }]);
  });

  it('continues the break that was open at the finish', async () => {
    const db = await setup();
    await startBreak(db, { id: 'b1', sessionId: 's1', kind: 'rest', now: T0 + 20 * MIN });
    await finishSession(db, { sessionId: 's1', now: T0 + 30 * MIN });
    await reopenSession(db, { groupId: 's1', breakId: 'b2', now: T0 + 40 * MIN });
    expect((await loadLiveSession(db))?.breaks).toEqual([{ kind: 'rest', startedAt: T0 + 20 * MIN, endedAt: null }]);
  });

  it('reopens the last subject of the sitting', async () => {
    const db = await setup();
    await switchTopic(db, { sessionId: 's1', newId: 's2', topicId: 'kim', now: T0 + 10 * MIN });
    await finishSession(db, { sessionId: 's2', now: T0 + 30 * MIN });
    await reopenSession(db, { groupId: 's1', breakId: 'b1', now: T0 + 31 * MIN });
    const live = await loadLiveSession(db);
    expect(live?.id).toBe('s2');
    expect(live?.parts.map((p) => p.id)).toEqual(['s1']);
  });
});
