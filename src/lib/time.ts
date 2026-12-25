/**
 * Time calculations. Durations always come from timestamps, never from a
 * running counter, so closing the app cannot lose time.
 * All timestamps are milliseconds since 1970 (Date.now()).
 */

const SECOND = 1000;
const MINUTE = 60 * SECOND;

/** A stretch of time. `endedAt` is null while it is still going on. */
export type TimeSpan = {
  startedAt: number;
  endedAt: number | null;
};

/**
 * Study time of a session: end − start − pauses and rests.
 * Parts of breaks outside the session and overlaps between breaks are
 * counted once at most.
 */
export function workDurationMs(session: TimeSpan, breaks: readonly TimeSpan[], now: number): number {
  const start = session.startedAt;
  const end = session.endedAt ?? now;
  if (end <= start) return 0;

  const clipped = breaks
    .map((b) => ({ from: Math.max(b.startedAt, start), to: Math.min(b.endedAt ?? now, end) }))
    .filter((b) => b.to > b.from)
    .sort((a, b) => a.from - b.from);

  let breakTotal = 0;
  let coveredUntil = start;
  for (const b of clipped) {
    const from = Math.max(b.from, coveredUntil);
    if (b.to > from) {
      breakTotal += b.to - from;
      coveredUntil = b.to;
    }
  }

  return end - start - breakTotal;
}

/** The local day around `now`: from its midnight up to, not including, the next one. */
export function dayBounds(now: number): { start: number; end: number } {
  const d = new Date(now);
  const midnight = (addDays: number) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + addDays).getTime();
  return { start: midnight(0), end: midnight(1) };
}

/** Calendar days between `timestamp` and today: 0 is today, 1 is yesterday. */
export function daysAgo(timestamp: number, now: number): number {
  // Rounding covers days that are an hour shorter or longer.
  return Math.round((dayBounds(now).start - dayBounds(timestamp).start) / (24 * 60 * MINUTE));
}

export type DurationUnits = {
  second: string;
  minute: string;
  hour: string;
};

/** "42 sn", "50 dk", "1 sa 25 dk". Minutes are rounded to the nearest one. */
export function formatDuration(ms: number, units: DurationUnits): string {
  const safe = Math.max(0, ms);
  if (safe < MINUTE) return `${Math.floor(safe / SECOND)} ${units.second}`;

  const totalMinutes = Math.round(safe / MINUTE);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} ${units.minute}`;
  return minutes === 0 ? `${hours} ${units.hour}` : `${hours} ${units.hour} ${minutes} ${units.minute}`;
}

const twoDigits = (n: number) => String(n).padStart(2, '0');

/** Running clock: "32:14", or "1:05:09" from one hour on. */
export function formatTimer(ms: number): string {
  const total = Math.max(0, Math.floor(ms / SECOND));
  const hours = Math.floor(total / 3600);
  const rest = `${twoDigits(Math.floor(total / 60) % 60)}:${twoDigits(total % 60)}`;
  return hours > 0 ? `${hours}:${rest}` : rest;
}

/** Local wall-clock time, "07:05". */
export function formatClock(timestamp: number): string {
  const d = new Date(timestamp);
  return `${twoDigits(d.getHours())}:${twoDigits(d.getMinutes())}`;
}

/** "17:29–18:25" */
export function formatClockRange(start: number, end: number): string {
  return `${formatClock(start)}–${formatClock(end)}`;
}
