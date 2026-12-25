import { workDurationMs, type TimeSpan } from './time';

export type BreakKind = 'pause' | 'rest';

export type LiveBreak = TimeSpan & { kind: BreakKind };

export type LiveClock = {
  mode: 'run' | BreakKind;
  /** Study time without pauses and rests. */
  studiedMs: number;
  /** How long the current pause or rest has lasted, 0 while running. */
  stoppedMs: number;
  /** All rests together, without pauses. */
  restMs: number;
};

/** What the session screen shows at `now`, worked out from timestamps only. */
export function liveClock(session: TimeSpan, breaks: readonly LiveBreak[], now: number): LiveClock {
  const lengthOf = (b: LiveBreak) => Math.max(0, (b.endedAt ?? now) - b.startedAt);
  const open = breaks.find((b) => b.endedAt === null);

  return {
    mode: open?.kind ?? 'run',
    studiedMs: workDurationMs(session, breaks, now),
    stoppedMs: open ? lengthOf(open) : 0,
    restMs: breaks.filter((b) => b.kind === 'rest').reduce((sum, b) => sum + lengthOf(b), 0),
  };
}
