import type { Db } from './db';
import { finishSession, startSession } from './live-session';
import { migrate } from './migrations';
import { addAttempt, addQuestion, deleteQuestion, loadQuestion, loadQuestions, undoAttempt } from './questions';
import { loadArchiveSummary } from './report';
import { deleteSession, loadSessionResult, saveResult } from './results';
import { loadStudyHome } from './study';
import { createTestDb } from './test-db';
import { addTopic } from './topics';

const T0 = new Date(2026, 11, 25, 17).getTime();
const HOUR = 60 * 60_000;

async function setup() {
  const db = createTestDb();
  await migrate(db);
  await addTopic(db, { id: 'mat', name: 'Matematik', parentId: null, now: 1 });
  await addTopic(db, { id: 'trig', name: 'Trigonometri', parentId: 'mat', now: 2 });
  await addTopic(db, { id: 'fiz', name: 'Fizik', parentId: null, now: 3 });
  let next = 0;
  const add = (id: string, topicId: string, more: { sessionId?: string; now?: number } = {}) =>
    addQuestion(db, {
      id,
      newId: () => `${id}-${++next}`,
      topicId,
      imagePath: `questions/${id}.jpg`,
      difficulty: 'medium',
      result: 'wrong',
      sessionId: more.sessionId ?? null,
      now: more.now ?? T0,
    });
  return { db, add };
}

const count = async (db: Db, table: string) =>
  (await db.getFirstAsync<{ n: number }>(`SELECT COUNT(*) AS n FROM ${table}`, []))?.n;

describe('addQuestion', () => {
  it('saves the question with its topic and first attempt', async () => {
    const { db, add } = await setup();
    await add('q1', 'trig');
    expect(await loadQuestions(db)).toEqual([
      {
        id: 'q1',
        code: 'MAT-000001',
        imagePath: 'questions/q1.jpg',
        subjectName: 'Matematik',
        topicName: 'Trigonometri',
        attempts: ['wrong'],
        lastAttemptAt: T0,
      },
    ]);
  });

  it('numbers each subject on its own and never reuses a number', async () => {
    const { db, add } = await setup();
    await add('q1', 'trig');
    await add('q2', 'mat');
    await add('q3', 'fiz');
    await db.runAsync("UPDATE questions SET deleted_at = 1 WHERE id = 'q2'", []);
    await add('q4', 'mat');
    const codes = Object.fromEntries((await loadQuestions(db)).map((q) => [q.id, q.code]));
    expect(codes).toEqual({ q1: 'MAT-000001', q3: 'FIZ-000001', q4: 'MAT-000003' });
  });

  it('saves nothing when one part fails', async () => {
    const { db, add } = await setup();
    await expect(add('q1', 'missing')).rejects.toThrow();
    await expect(add('q2', 'mat', { sessionId: 'missing' })).rejects.toThrow(/FOREIGN KEY/);
    expect([await count(db, 'questions'), await count(db, 'question_topics'), await count(db, 'attempts')]).toEqual([0, 0, 0]);
  });

  it('does not add to the question count of its session', async () => {
    const { db, add } = await setup();
    await startSession(db, { id: 's1', topicId: 'mat', now: T0 });
    await finishSession(db, { sessionId: 's1', now: T0 + HOUR });
    const result = { correct: 80, wrong: 20, blank: 0 };
    await saveResult(db, { sessionId: 's1', startedAt: T0, endedAt: T0 + HOUR, result, now: T0 });
    await add('q1', 'mat', { sessionId: 's1' });
    await add('q2', 'mat', { sessionId: 's1' });
    expect((await loadStudyHome(db, T0)).todaySessions[0].questionCount).toBe(100);
    expect(await loadSessionResult(db, 's1')).toMatchObject({ result, archivedCount: 2 });
  });
});

describe('loadQuestions', () => {
  it('puts the latest attempt first and lists attempts in order', async () => {
    const { db, add } = await setup();
    await add('old', 'mat', { now: T0 });
    await add('new', 'mat', { now: T0 + HOUR });
    await db.runAsync(
      `INSERT INTO attempts (id, question_id, attempted_at, result, created_at, updated_at)
       VALUES ('x', 'old', ?, 'correct', 1, 1)`,
      [T0 + 2 * HOUR],
    );
    expect((await loadQuestions(db)).map((q) => [q.id, q.attempts])).toEqual([
      ['old', ['wrong', 'correct']],
      ['new', ['wrong']],
    ]);
  });
});

describe('trying a question again', () => {
  it('adds an attempt and keeps the earlier ones', async () => {
    const { db, add } = await setup();
    await add('q1', 'trig');
    await addAttempt(db, { id: 'a2', questionId: 'q1', result: 'correct', now: T0 + HOUR });
    expect(await loadQuestion(db, 'q1')).toEqual({
      id: 'q1',
      code: 'MAT-000001',
      imagePath: 'questions/q1.jpg',
      subjectName: 'Matematik',
      topicName: 'Trigonometri',
      difficulty: 'medium',
      attempts: [
        { id: expect.any(String), result: 'wrong', at: T0 },
        { id: 'a2', result: 'correct', at: T0 + HOUR },
      ],
    });
  });

  it('undoes an attempt without erasing its record', async () => {
    const { db, add } = await setup();
    await add('q1', 'trig');
    await addAttempt(db, { id: 'a2', questionId: 'q1', result: 'correct', now: T0 + HOUR });
    await undoAttempt(db, { id: 'a2', now: T0 + 2 * HOUR });
    expect((await loadQuestions(db))[0]).toMatchObject({ attempts: ['wrong'], lastAttemptAt: T0 });
    expect(await count(db, 'attempts')).toBe(2);
  });

  it('is null for an unknown question', async () => {
    const { db } = await setup();
    expect(await loadQuestion(db, 'nope')).toBeNull();
  });
});

describe('deleteSession', () => {
  it('hides the session but keeps its record and archived questions', async () => {
    const { db, add } = await setup();
    await startSession(db, { id: 's1', topicId: 'mat', now: T0 });
    await finishSession(db, { sessionId: 's1', now: T0 + HOUR });
    await add('q1', 'mat', { sessionId: 's1' });
    await deleteSession(db, { sessionId: 's1', now: T0 + 2 * HOUR });
    expect((await loadStudyHome(db, T0)).todaySessions).toEqual([]);
    expect(await loadSessionResult(db, 's1')).toBeNull();
    expect(await count(db, 'sessions')).toBe(1);
    expect((await loadQuestions(db)).map((q) => q.id)).toEqual(['q1']);
  });
});

describe('deleteQuestion', () => {
  it('hides only that question everywhere but keeps its record', async () => {
    const { db, add } = await setup();
    await startSession(db, { id: 's1', topicId: 'mat', now: T0 });
    await finishSession(db, { sessionId: 's1', now: T0 + HOUR });
    await add('q1', 'trig', { sessionId: 's1' });
    await add('q2', 'fiz');

    await deleteQuestion(db, { id: 'q1', now: T0 + 5 });

    expect((await loadQuestions(db)).map((q) => q.id)).toEqual(['q2']);
    expect(await loadQuestion(db, 'q1')).toBeNull();
    expect((await loadSessionResult(db, 's1'))?.archivedCount).toBe(0);
    expect(await loadArchiveSummary(db, T0, T0 + HOUR)).toEqual({ questions: 1, attempts: 1, repeats: 0 });
    expect(await db.getFirstAsync('SELECT deleted_at, updated_at FROM questions WHERE id = ?', ['q1'])).toEqual({
      deleted_at: T0 + 5,
      updated_at: T0 + 5,
    });
  });
});
