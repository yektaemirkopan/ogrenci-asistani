/** Result counts entered after a session. Blank is derived, never typed by the student. */
export type SessionResult = {
  correct: number;
  wrong: number;
  blank: number;
};

/** Questions solved in a session. Archive questions linked to it do not add to this. */
export function questionCount(result: SessionResult): number {
  return result.correct + result.wrong + result.blank;
}

export type SessionTotals = {
  durationMs: number;
  questionCount: number;
};

/** A session before its result is entered has no question count yet. */
export type SessionAmounts = {
  durationMs: number;
  questionCount: number | null;
};

/** Totals for a list of sessions, for example today's. */
export function summarizeSessions(sessions: readonly SessionAmounts[]): SessionTotals {
  return sessions.reduce(
    (sum: SessionTotals, s) => ({
      durationMs: sum.durationMs + s.durationMs,
      questionCount: sum.questionCount + (s.questionCount ?? 0),
    }),
    { durationMs: 0, questionCount: 0 },
  );
}
