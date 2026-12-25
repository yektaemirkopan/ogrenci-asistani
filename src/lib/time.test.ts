import { dayBounds, daysAgo, formatTimer, formatClockRange, formatDuration, workDurationMs } from './time';

const MIN = 60_000;
const HOUR = 60 * MIN;
const T0 = new Date(2026, 11, 22, 17, 0).getTime();

describe('workDurationMs', () => {
  it('returns end minus start when there are no breaks', () => {
    expect(workDurationMs({ startedAt: T0, endedAt: T0 + 50 * MIN }, [], T0 + 2 * HOUR)).toBe(50 * MIN);
  });

  it('subtracts pauses and rests', () => {
    const session = { startedAt: T0, endedAt: T0 + HOUR };
    const breaks = [
      { startedAt: T0 + 10 * MIN, endedAt: T0 + 15 * MIN },
      { startedAt: T0 + 30 * MIN, endedAt: T0 + 40 * MIN },
    ];
    expect(workDurationMs(session, breaks, T0 + 2 * HOUR)).toBe(45 * MIN);
  });

  it('uses now for a session that is still running', () => {
    expect(workDurationMs({ startedAt: T0, endedAt: null }, [], T0 + 20 * MIN)).toBe(20 * MIN);
  });

  it('uses now for a break that is still running', () => {
    const breaks = [{ startedAt: T0 + 15 * MIN, endedAt: null }];
    expect(workDurationMs({ startedAt: T0, endedAt: null }, breaks, T0 + 20 * MIN)).toBe(15 * MIN);
  });

  it('ignores the part of a break outside the session', () => {
    const session = { startedAt: T0, endedAt: T0 + 30 * MIN };
    const breaks = [{ startedAt: T0 + 20 * MIN, endedAt: T0 + 50 * MIN }];
    expect(workDurationMs(session, breaks, T0 + 2 * HOUR)).toBe(20 * MIN);
  });

  it('does not count overlapping breaks twice', () => {
    const session = { startedAt: T0, endedAt: T0 + HOUR };
    const breaks = [
      { startedAt: T0 + 10 * MIN, endedAt: T0 + 30 * MIN },
      { startedAt: T0 + 20 * MIN, endedAt: T0 + 40 * MIN },
    ];
    expect(workDurationMs(session, breaks, T0 + 2 * HOUR)).toBe(30 * MIN);
  });

  it('works across midnight', () => {
    const start = new Date(2026, 11, 22, 23, 30).getTime();
    expect(workDurationMs({ startedAt: start, endedAt: start + HOUR }, [], start + 2 * HOUR)).toBe(HOUR);
  });

  it('never returns a negative duration', () => {
    expect(workDurationMs({ startedAt: T0, endedAt: T0 - MIN }, [], T0)).toBe(0);
  });
});

describe('formatDuration', () => {
  const units = { second: 'sn', minute: 'dk', hour: 'sa' };

  it('shows seconds under one minute', () => {
    expect(formatDuration(0, units)).toBe('0 sn');
    expect(formatDuration(42_500, units)).toBe('42 sn');
  });

  it('shows minutes rounded to the nearest minute', () => {
    expect(formatDuration(50 * MIN, units)).toBe('50 dk');
    expect(formatDuration(50 * MIN + 31_000, units)).toBe('51 dk');
  });

  it('shows hours and minutes', () => {
    expect(formatDuration(85 * MIN, units)).toBe('1 sa 25 dk');
  });

  it('leaves out zero minutes', () => {
    expect(formatDuration(2 * HOUR, units)).toBe('2 sa');
  });

  it('carries a rounded minute into the hour', () => {
    expect(formatDuration(HOUR - 20_000, units)).toBe('1 sa');
  });

  it('treats negative values as zero', () => {
    expect(formatDuration(-5000, units)).toBe('0 sn');
  });
});

describe('formatClockRange', () => {
  it('formats two local times with leading zeros', () => {
    const start = new Date(2026, 11, 22, 7, 5).getTime();
    const end = new Date(2026, 11, 22, 18, 25).getTime();
    expect(formatClockRange(start, end)).toBe('07:05–18:25');
  });
});

describe('dayBounds', () => {
  it('runs from local midnight to the next one', () => {
    const noon = new Date(2026, 11, 31, 12).getTime();
    expect(dayBounds(noon)).toEqual({
      start: new Date(2026, 11, 31).getTime(),
      end: new Date(2027, 0, 1).getTime(),
    });
  });
});

describe('formatTimer', () => {
  it.each([
    [0, '00:00'],
    [59_999, '00:59'],
    [32 * MIN + 14_000, '32:14'],
    [HOUR + 5 * MIN + 9_000, '1:05:09'],
    [-1, '00:00'],
  ])('shows %d ms as %s', (ms, expected) => {
    expect(formatTimer(ms)).toBe(expected);
  });
});

describe('daysAgo', () => {
  const now = new Date(2027, 0, 1, 0, 5).getTime();

  it.each([
    [new Date(2027, 0, 1, 0, 1), 0],
    [new Date(2026, 11, 31, 23, 59), 1],
    [new Date(2026, 11, 25, 12), 7],
  ])('counts calendar days for %s', (date, expected) => {
    expect(daysAgo(date.getTime(), now)).toBe(expected);
  });
});
