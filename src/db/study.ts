import { dayBounds } from '@/lib/time';
import { topicPath, type TopicPath } from '@/lib/topics';

import type { Db } from './db';
import { loadReportSessions } from './report';
import { loadTopicNodes } from './topics';

export type StudySelection = Pick<TopicPath, 'subjectName' | 'topicName'> & {
  /** The topic's id, or the subject's when no topic is chosen. */
  topicId: string;
};

export type TodaySession = {
  id: string;
  /** "Matematik, Fonksiyonlar" */
  title: string;
  subjectName: string;
  topicName: string | null;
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

const LAST_TOPIC = 'last_topic_id';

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

  const sessions = await loadReportSessions(db, start, end);
  const live = await db.getFirstAsync<{ id: string }>(
    'SELECT id FROM sessions WHERE ended_at IS NULL AND deleted_at IS NULL LIMIT 1',
    [],
  );

  return {
    selection: await loadLastSelection(db),
    hasLiveSession: live !== null,
    todaySessions: sessions.map(({ id, title, subjectName, topicName, startedAt, endedAt, durationMs, questionCount }) => ({
      id,
      title,
      subjectName,
      topicName,
      startedAt,
      endedAt,
      durationMs,
      questionCount,
    })),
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
