import { questionCount } from '@/lib/sessions';
import { dayBounds, workDurationMs, type TimeSpan } from '@/lib/time';
import { pathTitle, topicPath, type TopicPath } from '@/lib/topics';

import type { Db } from './db';
import { loadTopicNodes } from './topics';

export type StudySelection = Pick<TopicPath, 'subjectName' | 'topicName'> & {
  /** The topic's id, or the subject's when no topic is chosen. */
  topicId: string;
};

export type TodaySession = {
  id: string;
  /** "Matematik, Fonksiyonlar" */
  title: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  /** Null until a result is entered, 0 for a topic study. */
  questionCount: number | null;
};

export type StudyHome = {
  selection: StudySelection | null;
  /** True when a session is running, also after the app was closed. */
  hasLiveSession: boolean;
  /** Finished sessions that started today, newest first. */
  todaySessions: TodaySession[];
};

type SessionRow = {
  id: string;
  topicId: string;
  startedAt: number;
  endedAt: number;
  correct: number | null;
  wrong: number | null;
  blank: number | null;
};

const LAST_TOPIC = 'last_topic_id';

const TODAY = 'deleted_at IS NULL AND ended_at IS NOT NULL AND started_at >= ? AND started_at < ?';

/** Names for a chosen topic. Null when it or its subject was deleted. */
export async function loadSelection(db: Db, topicId: string): Promise<StudySelection | null> {
  const path = topicPath(await loadTopicNodes(db), topicId);
  return path && !path.deleted ? { topicId, subjectName: path.subjectName, topicName: path.topicName } : null;
}

/** The subject and topic chosen last. */
export async function loadLastSelection(db: Db): Promise<StudySelection | null> {
  const last = await db.getFirstAsync<{ value: string }>('SELECT value FROM settings WHERE key = ?', [LAST_TOPIC]);
  return last ? loadSelection(db, last.value) : null;
}

/** Everything the Study tab shows. */
export async function loadStudyHome(db: Db, now: number): Promise<StudyHome> {
  const { start, end } = dayBounds(now);

  const topics = await loadTopicNodes(db);

  const sessions = await db.getAllAsync<SessionRow>(
    `SELECT id, topic_id AS topicId, started_at AS startedAt, ended_at AS endedAt, correct, wrong, blank
     FROM sessions WHERE ${TODAY} ORDER BY started_at DESC`,
    [start, end],
  );

  const breakRows = await db.getAllAsync<TimeSpan & { sessionId: string }>(
    `SELECT session_id AS sessionId, started_at AS startedAt, ended_at AS endedAt
     FROM session_breaks
     WHERE deleted_at IS NULL AND session_id IN (SELECT id FROM sessions WHERE ${TODAY})`,
    [start, end],
  );

  const live = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM sessions WHERE ended_at IS NULL AND deleted_at IS NULL LIMIT 1',
    [],
  );

  return {
    selection: await loadLastSelection(db),
    hasLiveSession: live !== null,
    todaySessions: sessions.map((s) => {
      const { correct, wrong, blank } = s;
      return {
        id: s.id,
        title: pathTitle(topicPath(topics, s.topicId)),
        startedAt: s.startedAt,
        endedAt: s.endedAt,
        durationMs: workDurationMs(
          s,
          breakRows.filter((b) => b.sessionId === s.id),
          now,
        ),
        questionCount:
          correct === null || wrong === null || blank === null ? null : questionCount({ correct, wrong, blank }),
      };
    }),
  };
}

/** Remembers the chosen subject or topic, even if no session is started. */
export async function saveLastTopicId(db: Db, topicId: string, now: number): Promise<void> {
  await db.runAsync(
    `INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)
     ON CONFLICT (key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at`,
    [LAST_TOPIC, topicId, now],
  );
}
