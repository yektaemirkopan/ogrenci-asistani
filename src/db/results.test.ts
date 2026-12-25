import { finishSession, startBreak, startSession, switchTopic } from './live-session';
import { migrate } from './migrations';
import { loadGroupResults, loadSessionResult, saveResult } from './results';
import { loadStudyHome } from './study';
import { createTestDb } from './test-db';
import { addTopic } from './topics';

const MIN = 60_000;
const T0 = new Date(2026, 11, 25, 17).getTime();

async function setup() {
  const db = createTestDb();
  await migrate(db);
  await addTopic(db, { id: 'fiz', name: 'Fizik', parentId: null, now: 1 });
  await addTopic(db, { id: 'kim', name: 'Kimya', parentId: null, now: 2 });
  await startSession(db, { id: 's1', topicId: 'fiz', now: T0 });
  await startBreak(db, { id: 'b1', sessionId: 's1', kind: 'rest', now: T0 + 5 * MIN });
  await switchTopic(db, { sessionId: 's1', newId: 's2', topicId: 'kim', now: T0 + 10 * MIN });
  await finishSession(db, { sessionId: 's2', now: T0 + 30 * MIN });
  return db;
}

const first = {
  id: 's1',
  topicId: 'fiz',
  title: 'Fizik',
  startedAt: T0,
  endedAt: T0 + 10 * MIN,
  breaks: [{ kind: 'rest', startedAt: T0 + 5 * MIN, endedAt: T0 + 10 * MIN }],
  result: null,
  archivedCount: 0,
};

describe('results', () => {
  it('lists every subject of a sitting in order', async () => {
    const list = await loadGroupResults(await setup(), 's1');
    expect(list.map((x) => x.id)).toEqual(['s1', 's2']);
    expect(list[0]).toEqual(first);
  });

  it('saves counts and corrected times', async () => {
    const db = await setup();
    const result = { correct: 15, wrong: 3, blank: 2 };
    await saveResult(db, { sessionId: 's1', startedAt: T0 - 20 * MIN, endedAt: T0 + 10 * MIN, result, now: 9 });
    expect(await loadSessionResult(db, 's1')).toEqual({ ...first, startedAt: T0 - 20 * MIN, result });
    const home = await loadStudyHome(db, T0);
    expect(home.todaySessions.find((x) => x.id === 's1')).toMatchObject({ durationMs: 25 * MIN, questionCount: 20 });
    expect(home.todaySessions.find((x) => x.id === 's2')?.questionCount).toBeNull();
  });

  it('is null for an unknown session', async () => {
    expect(await loadSessionResult(await setup(), 'nope')).toBeNull();
  });
});
