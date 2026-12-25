import { finishSession, startBreak, startSession } from './live-session';
import { migrate } from './migrations';
import { addAttempt, addQuestion, undoAttempt } from './questions';
import { loadArchiveSummary, loadReportSessions } from './report';
import { deleteSession, saveResult } from './results';
import { createTestDb } from './test-db';
import { addTopic } from './topics';

const MIN = 60_000;
const T0 = new Date(2026, 11, 20, 17).getTime();
const DAY = 24 * 60 * MIN;

async function setup() {
  const db = createTestDb();
  await migrate(db);
  await addTopic(db, { id: 'mat', name: 'Matematik', parentId: null, now: 1 });
  await addTopic(db, { id: 'trig', name: 'Trigonometri', parentId: 'mat', now: 2 });
  const session = async (id: string, now: number) => {
    await startSession(db, { id, topicId: 'trig', now });
    await startBreak(db, { id: `b-${id}`, sessionId: id, kind: 'rest', now: now + 20 * MIN });
    await finishSession(db, { sessionId: id, now: now + 30 * MIN });
  };
  return { db, session };
}

describe('loadReportSessions', () => {
  it('loads finished sessions of the range, newest first', async () => {
    const { db, session } = await setup();
    await session('before', T0 - DAY);
    await session('first', T0);
    await session('second', T0 + DAY);
    await session('deleted', T0 + DAY + 60 * MIN);
    await deleteSession(db, { sessionId: 'deleted', now: 1 });
    await session('after', T0 + 2 * DAY);
    await startSession(db, { id: 'running', topicId: 'mat', now: T0 + DAY + 120 * MIN });
    const result = { correct: 5, wrong: 3, blank: 2 };
    await saveResult(db, { sessionId: 'first', startedAt: T0, endedAt: T0 + 30 * MIN, result, now: 1 });

    const list = await loadReportSessions(db, T0, T0 + 2 * DAY);
    expect(list.map((x) => x.id)).toEqual(['second', 'first']);
    expect(list[1]).toEqual({
      id: 'first',
      title: 'Matematik, Trigonometri',
      subjectId: 'mat',
      subjectName: 'Matematik',
      topicId: 'trig',
      topicName: 'Trigonometri',
      startedAt: T0,
      endedAt: T0 + 30 * MIN,
      durationMs: 20 * MIN,
      result,
      questionCount: 10,
    });
    expect(list[0]).toMatchObject({ result: null, questionCount: null });
  });
});

describe('loadArchiveSummary', () => {
  it('counts questions, attempts and repeats of the range', async () => {
    const { db } = await setup();
    const add = (id: string, now: number) =>
      addQuestion(db, {
        id,
        newId: () => `${id}-${Math.random()}`,
        topicId: 'mat',
        imagePath: 'x.jpg',
        difficulty: 'easy',
        result: 'wrong',
        sessionId: null,
        now,
      });
    await add('old', T0 - DAY);
    await add('new', T0);
    await addAttempt(db, { id: 'a1', questionId: 'old', result: 'correct', now: T0 + MIN });
    await addAttempt(db, { id: 'a2', questionId: 'new', result: 'wrong', now: T0 + 2 * MIN });
    await addAttempt(db, { id: 'a3', questionId: 'new', result: 'blank', now: T0 + 3 * MIN });
    await undoAttempt(db, { id: 'a3', now: T0 + 4 * MIN });
    await addAttempt(db, { id: 'a4', questionId: 'new', result: 'wrong', now: T0 + DAY });
    expect(await loadArchiveSummary(db, T0, T0 + DAY)).toEqual({ questions: 2, attempts: 3, repeats: 2 });
    expect(await loadArchiveSummary(db, T0 + 5 * DAY, T0 + 6 * DAY)).toEqual({ questions: 0, attempts: 0, repeats: 0 });
  });
});
