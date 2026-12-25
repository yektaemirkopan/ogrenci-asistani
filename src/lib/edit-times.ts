import { formatClock } from './time';

const HOUR = 60 * 60_000;

/** Shapes typing into "17:30", so the number keyboard needs no colon. */
export function clockInput(typed: string): string {
  const digits = typed.replace(/\D/g, '').slice(0, 4);
  return digits.length > 2 ? `${digits.slice(0, 2)}:${digits.slice(2)}` : digits;
}

/** Minutes since midnight, or null when it is not a time like "09:05". */
function parseClock(clock: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(clock);
  return match ? Number(match[1]) * 60 + Number(match[2]) : null;
}

/** That clock time on the local day of `day`, moved by whole days. */
function onDay(day: number, minutes: number, addDays = 0): number {
  const d = new Date(day);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + addDays, 0, minutes).getTime();
}

export type FinishedTimes = { startedAt: number; endedAt: number };

export type TimeError = 'format' | 'order' | 'future';

/**
 * Applies corrected clock times to a session. An end earlier than the start
 * means the next day. A time that was not changed keeps its seconds.
 */
export function editTimes(
  original: FinishedTimes,
  startClock: string,
  endClock: string,
  now: number,
): FinishedTimes | { error: TimeError } {
  const startChanged = startClock !== formatClock(original.startedAt);
  const endChanged = endClock !== formatClock(original.endedAt);
  if (!startChanged && !endChanged) return original;

  const startMinutes = parseClock(startClock);
  const endMinutes = parseClock(endClock);
  if (startMinutes === null || endMinutes === null) return { error: 'format' };

  let startedAt = original.startedAt;
  if (startChanged) {
    // A session over midnight touches two days; take the one closer to the old start.
    const first = onDay(original.startedAt, startMinutes);
    const second = onDay(original.endedAt, startMinutes);
    const distance = (t: number) => Math.abs(t - original.startedAt);
    startedAt = distance(second) < distance(first) ? second : first;
  }

  let endedAt = original.endedAt;
  if (endChanged || endedAt <= startedAt || endedAt - startedAt >= 24 * HOUR) {
    const nextDay = endMinutes < startMinutes;
    endedAt = onDay(startedAt, endMinutes, nextDay ? 1 : 0);

    // 00:10 corrected to 23:50 means the evening before, not tonight.
    if (nextDay && startChanged && endedAt > now) {
      const dayBefore = onDay(startedAt, startMinutes, -1);
      if (original.startedAt - dayBefore <= 6 * HOUR) {
        endedAt = onDay(startedAt, endMinutes);
        startedAt = dayBefore;
      }
    }
  }

  if (endedAt <= startedAt) return { error: 'order' };
  if (endedAt > now) return { error: 'future' };
  return { startedAt, endedAt };
}
