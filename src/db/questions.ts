import { codePrefix, questionCode } from '@/lib/question-code';
import { topicPath, type TopicPath } from '@/lib/topics';

import type { Db } from './db';
import { loadTopicNodes } from './topics';

export type AttemptResult = 'correct' | 'wrong' | 'blank';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type NewQuestion = {
  id: string;
  /** Makes ids for the records that go with the question. */
  newId: () => string;
  topicId: string;
  /** Path inside the app's own folder, see question-images.ts. */
  imagePath: string;
  difficulty: Difficulty;
  /** How the question went the first time. */
  result: AttemptResult;
  sessionId: string | null;
  now: number;
};

/** Archives a question with its topic and first attempt, all or nothing. */
export async function addQuestion(db: Db, q: NewQuestion): Promise<void> {
  const path = topicPath(await loadTopicNodes(db), q.topicId);
  if (path === null) throw new Error('Unknown topic');

  await db.withTransactionAsync(async () => {
    // Deleted questions count too, so a number is never used twice.
    const prefix = codePrefix(path.subjectName);
    const last = await db.getFirstAsync<{ n: number | null }>(
      'SELECT MAX(CAST(SUBSTR(code, ?) AS INTEGER)) AS n FROM questions WHERE SUBSTR(code, 1, ?) = ?',
      [prefix.length + 2, prefix.length + 1, `${prefix}-`],
    );

    await db.runAsync(
      'INSERT INTO questions (id, code, image_uri, difficulty, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [q.id, questionCode(prefix, (last?.n ?? 0) + 1), q.imagePath, q.difficulty, q.now, q.now],
    );
    await db.runAsync(
      'INSERT INTO question_topics (id, question_id, topic_id, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
      [q.newId(), q.id, q.topicId, q.now, q.now],
    );
    await db.runAsync(
      `INSERT INTO attempts (id, question_id, session_id, attempted_at, result, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [q.newId(), q.id, q.sessionId, q.now, q.result, q.now, q.now],
    );
  });
}

export type ArchivedQuestion = Pick<TopicPath, 'subjectName' | 'topicName'> & {
  id: string;
  code: string;
  imagePath: string | null;
  /** Oldest first. */
  attempts: AttemptResult[];
  lastAttemptAt: number;
};

/** Every archived question, the most recently attempted first. */
export async function loadQuestions(db: Db): Promise<ArchivedQuestion[]> {
  const list = await listQuestions(db, 'deleted_at IS NULL');
  return list.map(({ deletedAt: _, ...q }) => q).sort((a, b) => b.lastAttemptAt - a.lastAttemptAt);
}

/** Questions with their names and attempts. `where` is fixed SQL, never something the user typed. */
export async function listQuestions(
  db: Db,
  where: 'deleted_at IS NULL' | 'deleted_at IS NOT NULL AND image_uri IS NOT NULL',
): Promise<(ArchivedQuestion & { deletedAt: number | null })[]> {
  const topics = await loadTopicNodes(db);
  const questions = await db.getAllAsync<{
    id: string;
    code: string;
    imagePath: string | null;
    createdAt: number;
    deletedAt: number | null;
    topicId: string | null;
  }>(
    `SELECT id, code, image_uri AS imagePath, created_at AS createdAt, deleted_at AS deletedAt,
       (SELECT topic_id FROM question_topics t
        WHERE t.question_id = questions.id AND t.deleted_at IS NULL ORDER BY t.rowid LIMIT 1) AS topicId
     FROM questions WHERE ${where}`,
    [],
  );
  const attempts = await db.getAllAsync<{ questionId: string; result: AttemptResult; at: number }>(
    `SELECT question_id AS questionId, result, attempted_at AS at
     FROM attempts WHERE deleted_at IS NULL ORDER BY attempted_at, rowid`,
    [],
  );

  const byQuestion = new Map<string, { results: AttemptResult[]; lastAt: number }>();
  for (const a of attempts) {
    const entry = byQuestion.get(a.questionId) ?? { results: [], lastAt: 0 };
    entry.results.push(a.result);
    entry.lastAt = a.at;
    byQuestion.set(a.questionId, entry);
  }

  return questions.map((q) => {
    const path = q.topicId ? topicPath(topics, q.topicId) : null;
    const tries = byQuestion.get(q.id);
    return {
      id: q.id,
      code: q.code,
      imagePath: q.imagePath,
      subjectName: path?.subjectName ?? '',
      topicName: path?.topicName ?? null,
      attempts: tries?.results ?? [],
      lastAttemptAt: tries?.lastAt ?? q.createdAt,
      deletedAt: q.deletedAt,
    };
  });
}

export type Attempt = { id: string; result: AttemptResult; at: number };

export type QuestionDetail = Omit<ArchivedQuestion, 'attempts' | 'lastAttemptAt'> & {
  difficulty: Difficulty | null;
  /** Oldest first. */
  attempts: Attempt[];
};

/** One question with every attempt. Null when it does not exist. */
export async function loadQuestion(db: Db, id: string): Promise<QuestionDetail | null> {
  const row = await db.getFirstAsync<{
    code: string;
    imagePath: string | null;
    difficulty: Difficulty | null;
    topicId: string | null;
  }>(
    `SELECT code, image_uri AS imagePath, difficulty,
       (SELECT topic_id FROM question_topics t
        WHERE t.question_id = questions.id AND t.deleted_at IS NULL ORDER BY t.rowid LIMIT 1) AS topicId
     FROM questions WHERE id = ? AND deleted_at IS NULL`,
    [id],
  );
  if (row === null) return null;

  const path = row.topicId ? topicPath(await loadTopicNodes(db), row.topicId) : null;
  return {
    id,
    code: row.code,
    imagePath: row.imagePath,
    difficulty: row.difficulty,
    subjectName: path?.subjectName ?? '',
    topicName: path?.topicName ?? null,
    attempts: await db.getAllAsync<Attempt>(
      `SELECT id, result, attempted_at AS at FROM attempts
       WHERE question_id = ? AND deleted_at IS NULL ORDER BY attempted_at, rowid`,
      [id],
    ),
  };
}

/** Trying a question again is always a new record; earlier attempts stay. */
export async function addAttempt(
  db: Db,
  a: { id: string; questionId: string; result: AttemptResult; now: number },
): Promise<void> {
  await db.runAsync(
    'INSERT INTO attempts (id, question_id, attempted_at, result, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [a.id, a.questionId, a.now, a.result, a.now, a.now],
  );
}

export async function undoAttempt(db: Db, a: { id: string; now: number }): Promise<void> {
  await db.runAsync('UPDATE attempts SET deleted_at = ?, updated_at = ? WHERE id = ?', [a.now, a.now, a.id]);
}

/** Marks the question as deleted, see trash.ts for restoring it. Its attempts are no longer counted, session totals stay. */
export async function deleteQuestion(db: Db, q: { id: string; now: number }): Promise<void> {
  await db.runAsync('UPDATE questions SET deleted_at = ?, updated_at = ? WHERE id = ?', [q.now, q.now, q.id]);
}
