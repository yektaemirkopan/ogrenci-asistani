import type { Db } from './db';

/** Columns every record has. Deleting a record only fills `deleted_at`. */
const RECORD = `
  id TEXT PRIMARY KEY NOT NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  deleted_at INTEGER`;

/**
 * Schema steps in order. The database remembers how many it has run.
 * Never edit or remove a step that has reached a phone; add a new one.
 * Times are milliseconds since 1970.
 */
export const migrations: readonly string[] = [
  // 1: first schema
  `
  CREATE TABLE topics (${RECORD},
    name TEXT NOT NULL,
    parent_id TEXT REFERENCES topics (id)
  );

  CREATE TABLE sessions (${RECORD},
    topic_id TEXT NOT NULL REFERENCES topics (id),
    group_id TEXT NOT NULL,
    started_at INTEGER NOT NULL,
    ended_at INTEGER,
    -- All three are NULL until the student saves a result.
    correct INTEGER CHECK (correct >= 0),
    wrong INTEGER CHECK (wrong >= 0),
    blank INTEGER CHECK (blank >= 0),
    CHECK ((correct IS NULL) = (wrong IS NULL) AND (wrong IS NULL) = (blank IS NULL))
  );
  CREATE INDEX sessions_started_at ON sessions (started_at);

  CREATE TABLE session_breaks (${RECORD},
    session_id TEXT NOT NULL REFERENCES sessions (id),
    kind TEXT NOT NULL CHECK (kind IN ('pause', 'rest')),
    started_at INTEGER NOT NULL,
    ended_at INTEGER
  );
  CREATE INDEX session_breaks_session_id ON session_breaks (session_id);

  CREATE TABLE questions (${RECORD},
    code TEXT NOT NULL,
    image_uri TEXT,
    difficulty TEXT CHECK (difficulty IN ('easy', 'medium', 'hard')),
    note TEXT
  );

  CREATE TABLE question_topics (${RECORD},
    question_id TEXT NOT NULL REFERENCES questions (id),
    topic_id TEXT NOT NULL REFERENCES topics (id)
  );
  CREATE INDEX question_topics_question_id ON question_topics (question_id);
  CREATE INDEX question_topics_topic_id ON question_topics (topic_id);

  CREATE TABLE attempts (${RECORD},
    question_id TEXT NOT NULL REFERENCES questions (id),
    session_id TEXT REFERENCES sessions (id),
    attempted_at INTEGER NOT NULL,
    result TEXT NOT NULL CHECK (result IN ('correct', 'wrong', 'blank')),
    duration_ms INTEGER
  );
  CREATE INDEX attempts_question_id ON attempts (question_id);

  -- Choices that stay on this phone and are never synced.
  CREATE TABLE settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  `,
];

/** Brings the database up to date. Runs before any screen reads from it. */
export async function migrate(db: Db, steps: readonly string[] = migrations): Promise<void> {
  // SQLite ignores these inside a transaction, so they come first.
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version', []);
  if (row === null) throw new Error('Could not read the database version');
  const current = row.user_version;
  if (current > steps.length) throw new Error('The database was made by a newer version of the app');
  if (current === steps.length) return;

  // One transaction: if any step fails, the old data and version stay as they were.
  await db.withTransactionAsync(async () => {
    for (const step of steps.slice(current)) await db.execAsync(step);
    await db.execAsync(`PRAGMA user_version = ${steps.length}`);
  });
}
