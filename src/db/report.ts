import type { ReportSession } from '@/lib/report';
import { questionCount } from '@/lib/sessions';
import { workDurationMs, type TimeSpan } from '@/lib/time';
import { pathTitle, topicPath } from '@/lib/topics';

import type { Db } from './db';
import { loadTopicNodes } from './topics';

/** A finished session with everything lists and totals need. */
export type SessionSummary = ReportSession & {
  /** "Matematik, Fonksiyonlar" */
  title: string;
  endedAt: number;
  /** Null until a result is entered, 0 for a topic study. */
  questionCount: number | null;
};

const IN_RANGE = 'deleted_at IS NULL AND ended_at IS NOT NULL AND started_at >= ? AND started_at < ?';

/** Finished sessions that started in the range, newest first. */
export async function loadReportSessions(db: Db, start: number, end: number): Promise<SessionSummary[]> {
  const rows = await db.getAllAsync<{
    id: string;
    topicId: string;
    startedAt: number;
    endedAt: number;
    correct: number | null;
    wrong: number | null;
    blank: number | null;
  }>(
    `SELECT id, topic_id AS topicId, started_at AS startedAt, ended_at AS endedAt, correct, wrong, blank
     FROM sessions WHERE ${IN_RANGE} ORDER BY started_at DESC, rowid DESC`,
    [start, end],
  );
  const breakRows = await db.getAllAsync<TimeSpan & { sessionId: string }>(
    `SELECT session_id AS sessionId, started_at AS startedAt, ended_at AS endedAt
     FROM session_breaks
     WHERE deleted_at IS NULL AND session_id IN (SELECT id FROM sessions WHERE ${IN_RANGE})`,
    [start, end],
  );
  const breaks = new Map<string, TimeSpan[]>();
  for (const b of breakRows) {
    const list = breaks.get(b.sessionId);
    if (list) list.push(b);
    else breaks.set(b.sessionId, [b]);
  }
  const topics = await loadTopicNodes(db);

  return rows.map(({ id, topicId, startedAt, endedAt, correct, wrong, blank }) => {
    const path = topicPath(topics, topicId);
    const result = correct === null || wrong === null || blank === null ? null : { correct, wrong, blank };
    return {
      id,
      title: pathTitle(path),
      subjectId: path?.subjectId ?? topicId,
      subjectName: path?.subjectName ?? '',
      topicId,
      topicName: path?.topicName ?? null,
      startedAt,
      endedAt,
      durationMs: workDurationMs({ startedAt, endedAt }, breaks.get(id) ?? [], endedAt),
      result,
      questionCount: result && questionCount(result),
    };
  });
}

export type ArchiveSummary = {
  /** Different questions tried in the range. */
  questions: number;
  attempts: number;
  /** Attempts that were not the question's first. */
  repeats: number;
};

/** Archive activity, kept apart from the questions solved in sessions. */
export async function loadArchiveSummary(db: Db, start: number, end: number): Promise<ArchiveSummary> {
  const row = await db.getFirstAsync<ArchiveSummary>(
    `WITH numbered AS (
       SELECT a.question_id, a.attempted_at,
         ROW_NUMBER() OVER (PARTITION BY a.question_id ORDER BY a.attempted_at, a.rowid) AS n
       FROM attempts a JOIN questions q ON q.id = a.question_id
       WHERE a.deleted_at IS NULL AND q.deleted_at IS NULL
     )
     SELECT COUNT(DISTINCT question_id) AS questions, COUNT(*) AS attempts, COALESCE(SUM(n > 1), 0) AS repeats
     FROM numbered WHERE attempted_at >= ? AND attempted_at < ?`,
    [start, end],
  );
  return row ?? { questions: 0, attempts: 0, repeats: 0 };
}
