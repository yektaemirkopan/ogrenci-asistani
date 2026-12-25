import type { LiveBreak } from '@/lib/live';
import type { SessionResult } from '@/lib/sessions';
import { pathTitle, topicPath } from '@/lib/topics';

import type { Db, SqlValue } from './db';
import { loadBreaks } from './live-session';
import { loadTopicNodes } from './topics';

/** A finished session as the result screens need it. */
export type FinishedSession = {
  id: string;
  title: string;
  startedAt: number;
  endedAt: number;
  breaks: LiveBreak[];
  /** Null until the student saves one. */
  result: SessionResult | null;
};

type Row = {
  id: string;
  topicId: string;
  startedAt: number;
  endedAt: number;
  correct: number | null;
  wrong: number | null;
  blank: number | null;
};

async function loadFinished(db: Db, where: string, params: SqlValue[]): Promise<FinishedSession[]> {
  const rows = await db.getAllAsync<Row>(
    `SELECT id, topic_id AS topicId, started_at AS startedAt, ended_at AS endedAt, correct, wrong, blank
     FROM sessions
     WHERE ${where} AND ended_at IS NOT NULL AND deleted_at IS NULL ORDER BY started_at, rowid`,
    params,
  );
  const topics = await loadTopicNodes(db);

  const sessions: FinishedSession[] = [];
  for (const { id, topicId, startedAt, endedAt, correct, wrong, blank } of rows) {
    sessions.push({
      id,
      title: pathTitle(topicPath(topics, topicId)),
      startedAt,
      endedAt,
      breaks: await loadBreaks(db, id),
      result: correct === null || wrong === null || blank === null ? null : { correct, wrong, blank },
    });
  }
  return sessions;
}

/** Every subject of one sitting, oldest first. */
export function loadGroupResults(db: Db, groupId: string): Promise<FinishedSession[]> {
  return loadFinished(db, 'group_id = ?', [groupId]);
}

export async function loadSessionResult(db: Db, sessionId: string): Promise<FinishedSession | null> {
  return (await loadFinished(db, 'id = ?', [sessionId]))[0] ?? null;
}

/** Saves the counts together with the times, which may have been corrected. */
export async function saveResult(
  db: Db,
  s: { sessionId: string; startedAt: number; endedAt: number; result: SessionResult; now: number },
): Promise<void> {
  await db.runAsync(
    `UPDATE sessions SET started_at = ?, ended_at = ?, correct = ?, wrong = ?, blank = ?, updated_at = ?
     WHERE id = ?`,
    [s.startedAt, s.endedAt, s.result.correct, s.result.wrong, s.result.blank, s.now, s.sessionId],
  );
}
