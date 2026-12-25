import type { BreakKind, LiveBreak } from '@/lib/live';
import { workDurationMs, type TimeSpan } from '@/lib/time';
import { pathTitle, topicPath } from '@/lib/topics';

import type { Db } from './db';
import { saveLastTopicId } from './study';
import { loadTopicNodes } from './topics';

/** A subject finished earlier in the same sitting. */
export type SittingPart = {
  id: string;
  title: string;
  durationMs: number;
};

export type LiveSession = TimeSpan & {
  id: string;
  /** Shared by every subject of the same sitting. */
  groupId: string;
  topicId: string;
  subjectName: string;
  topicName: string | null;
  breaks: LiveBreak[];
  /** Oldest first. */
  parts: SittingPart[];
};

type SessionRow = TimeSpan & { id: string; topicId: string };

const SESSION = 'id, topic_id AS topicId, started_at AS startedAt, ended_at AS endedAt';

export function loadBreaks(db: Db, sessionId: string): Promise<LiveBreak[]> {
  return db.getAllAsync<LiveBreak>(
    `SELECT kind, started_at AS startedAt, ended_at AS endedAt FROM session_breaks
     WHERE session_id = ? AND deleted_at IS NULL ORDER BY started_at, rowid`,
    [sessionId],
  );
}

/** The session that is still going on, also after the app was closed. */
export async function loadLiveSession(db: Db): Promise<LiveSession | null> {
  const row = await db.getFirstAsync<SessionRow & { groupId: string }>(
    `SELECT ${SESSION}, group_id AS groupId FROM sessions
     WHERE ended_at IS NULL AND deleted_at IS NULL ORDER BY started_at DESC, rowid DESC LIMIT 1`,
    [],
  );
  if (row === null) return null;

  const topics = await loadTopicNodes(db);
  const finished = await db.getAllAsync<SessionRow>(
    `SELECT ${SESSION} FROM sessions
     WHERE group_id = ? AND ended_at IS NOT NULL AND deleted_at IS NULL ORDER BY started_at, rowid`,
    [row.groupId],
  );
  const parts: SittingPart[] = [];
  for (const s of finished) {
    parts.push({
      id: s.id,
      title: pathTitle(topicPath(topics, s.topicId)),
      durationMs: workDurationMs(s, await loadBreaks(db, s.id), s.startedAt),
    });
  }

  const path = topicPath(topics, row.topicId);
  return {
    id: row.id,
    groupId: row.groupId,
    topicId: row.topicId,
    subjectName: path?.subjectName ?? '',
    topicName: path?.topicName ?? null,
    startedAt: row.startedAt,
    endedAt: null,
    breaks: await loadBreaks(db, row.id),
    parts,
  };
}

function insertSession(db: Db, s: { id: string; groupId: string; topicId: string; now: number }) {
  return db.runAsync(
    'INSERT INTO sessions (id, topic_id, group_id, started_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [s.id, s.topicId, s.groupId, s.now, s.now, s.now],
  );
}

/** Writes the session the moment Start is pressed. Does nothing if one is already running. */
export async function startSession(db: Db, s: { id: string; topicId: string; now: number }): Promise<void> {
  if ((await loadLiveSession(db)) !== null) return;
  await insertSession(db, { ...s, groupId: s.id });
}

/** Starts a pause or rest. Does nothing if one is already open. */
export async function startBreak(
  db: Db,
  b: { id: string; sessionId: string; kind: BreakKind; now: number },
): Promise<void> {
  if ((await loadBreaks(db, b.sessionId)).some((x) => x.endedAt === null)) return;
  await db.runAsync(
    'INSERT INTO session_breaks (id, session_id, kind, started_at, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
    [b.id, b.sessionId, b.kind, b.now, b.now, b.now],
  );
}

/** Back to work. MAX keeps the end after the start if the phone's clock was moved back. */
export async function endBreak(db: Db, b: { sessionId: string; now: number }): Promise<void> {
  await db.runAsync(
    `UPDATE session_breaks SET ended_at = MAX(started_at, ?), updated_at = ?
     WHERE session_id = ? AND ended_at IS NULL AND deleted_at IS NULL`,
    [b.now, b.now, b.sessionId],
  );
}

async function closeSession(db: Db, s: { sessionId: string; now: number }) {
  await endBreak(db, s);
  await db.runAsync(
    'UPDATE sessions SET ended_at = MAX(started_at, ?), updated_at = ? WHERE id = ? AND ended_at IS NULL',
    [s.now, s.now, s.sessionId],
  );
}

/** Ends the session and any open break. The result stays empty until it is entered. */
export async function finishSession(db: Db, s: { sessionId: string; now: number }): Promise<void> {
  await db.withTransactionAsync(() => closeSession(db, s));
}

/**
 * Undoes the finish, from the result screen. The session comes back stopped:
 * the break that was open goes on, otherwise a pause starts at the old end.
 */
export async function reopenSession(db: Db, s: { groupId: string; breakId: string; now: number }): Promise<void> {
  if ((await loadLiveSession(db)) !== null) return;
  const last = await db.getFirstAsync<{ id: string; endedAt: number }>(
    `SELECT id, ended_at AS endedAt FROM sessions
     WHERE group_id = ? AND deleted_at IS NULL ORDER BY started_at DESC, rowid DESC LIMIT 1`,
    [s.groupId],
  );
  if (last === null) return;
  const stoppedAtEnd = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM session_breaks WHERE session_id = ? AND ended_at = ? AND deleted_at IS NULL ORDER BY rowid DESC LIMIT 1',
    [last.id, last.endedAt],
  );

  await db.withTransactionAsync(async () => {
    await db.runAsync('UPDATE sessions SET ended_at = NULL, updated_at = ? WHERE id = ?', [s.now, last.id]);
    if (stoppedAtEnd) {
      await db.runAsync('UPDATE session_breaks SET ended_at = NULL, updated_at = ? WHERE id = ?', [
        s.now,
        stoppedAtEnd.id,
      ]);
    } else {
      await startBreak(db, { id: s.breakId, sessionId: last.id, kind: 'pause', now: last.endedAt });
    }
  });
}

/** Ends the current subject and starts another in the same sitting, both or neither. */
export async function switchTopic(
  db: Db,
  s: { sessionId: string; newId: string; topicId: string; now: number },
): Promise<void> {
  const current = await db.getFirstAsync<{ topicId: string; groupId: string }>(
    'SELECT topic_id AS topicId, group_id AS groupId FROM sessions WHERE id = ? AND ended_at IS NULL',
    [s.sessionId],
  );
  if (current === null || current.topicId === s.topicId) return;

  await db.withTransactionAsync(async () => {
    await closeSession(db, s);
    await insertSession(db, { id: s.newId, groupId: current.groupId, topicId: s.topicId, now: s.now });
    await saveLastTopicId(db, s.topicId, s.now);
  });
}
