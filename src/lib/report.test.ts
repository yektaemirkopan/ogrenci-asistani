import { addDays, buildReport, customRange, reportRange, type ReportSession } from './report';

const MIN = 60_000;
const day = (d: number, h = 0, m = 0) => new Date(2026, 11, d, h, m).getTime();
const NOW = day(25, 20);

const session = (
  startedAt: number,
  minutes: number,
  result: [number, number, number] | null = null,
  [subjectId, topicId]: [string, string] = ['mat', 'trig'],
): ReportSession => ({
  id: `${startedAt}`,
  subjectId,
  subjectName: subjectId,
  topicId,
  topicName: topicId === subjectId ? null : topicId,
  startedAt,
  durationMs: minutes * MIN,
  result: result && { correct: result[0], wrong: result[1], blank: result[2] },
});

const week = reportRange('week', NOW);

describe('ranges', () => {
  it('covers today, 7 and 30 days up to midnight tonight', () => {
    expect(reportRange('day', NOW)).toEqual({ start: day(25), end: day(26), days: 1 });
    expect(week).toEqual({ start: day(19), end: day(26), days: 7 });
    expect(reportRange('month', NOW)).toEqual({ start: day(-4), end: day(26), days: 30 });
  });

  it('includes both ends of a custom range in either order', () => {
    const expected = { start: day(10), end: day(13), days: 3 };
    expect(customRange(day(10, 15), day(12, 9))).toEqual(expected);
    expect(customRange(day(12, 9), day(10, 15))).toEqual(expected);
  });

  it('adds days across a month end at the same local time', () => {
    expect(addDays(day(30, 8), 3)).toBe(new Date(2027, 0, 2, 8).getTime());
  });
});

describe('buildReport', () => {
  it('is empty without sessions in the range', () => {
    const report = buildReport([session(day(18, 23, 59), 30)], week);
    expect(report).toMatchObject({ durationMs: 0, previousMs: 30 * MIN, questionCount: 0, rate: null, subjects: [] });
  });

  it('compares with the equally long time before', () => {
    const list = [session(day(11, 23), 99), session(day(12), 10), session(day(19), 20), session(day(25, 19), 40)];
    expect(buildReport(list, week)).toMatchObject({ durationMs: 60 * MIN, previousMs: 10 * MIN });
  });

  it('adds up results and leaves out sessions without one', () => {
    const list = [session(day(20), 10, [80, 15, 5]), session(day(21), 10, [10, 5, 0]), session(day(22), 10)];
    expect(buildReport(list, week)).toMatchObject({ questionCount: 115, correct: 90, wrong: 20, blank: 5, rate: 82 });
  });

  it('has one bar for every day, empty days too', () => {
    const { bars } = buildReport([session(day(19, 9), 10), session(day(19, 23, 50), 30), session(day(21), 5)], week);
    expect(bars.map((b) => b.durationMs / MIN)).toEqual([40, 0, 5, 0, 0, 0, 0]);
    expect(bars[6]).toEqual({ start: day(25), end: day(26), durationMs: 0 });
  });

  it('groups long ranges into weeks and never draws more than 31 bars', () => {
    const forty = customRange(day(1), addDays(day(1), 39));
    const { bars } = buildReport([session(addDays(day(1), 39), 15)], forty);
    expect(bars).toHaveLength(6);
    expect(bars[5]).toEqual({ start: addDays(day(1), 35), end: forty.end, durationMs: 15 * MIN });
    expect(buildReport([], customRange(day(1), addDays(day(1), 1100))).bars.length).toBeLessThanOrEqual(31);
  });

  it('lists subjects and their topics by study time', () => {
    const list = [
      session(day(20), 30, [3, 1, 0], ['fiz', 'optik']),
      session(day(20), 20, [1, 1, 2], ['mat', 'trig']),
      session(day(21), 25, null, ['mat', 'mat']),
    ];
    expect(buildReport(list, week).subjects).toEqual([
      {
        id: 'mat',
        name: 'mat',
        durationMs: 45 * MIN,
        questionCount: 4,
        rate: 50,
        topics: [
          { id: 'mat', name: null, durationMs: 25 * MIN, questionCount: 0, rate: null },
          { id: 'trig', name: 'trig', durationMs: 20 * MIN, questionCount: 4, rate: 50 },
        ],
      },
      {
        id: 'fiz',
        name: 'fiz',
        durationMs: 30 * MIN,
        questionCount: 4,
        rate: 75,
        topics: [{ id: 'optik', name: 'optik', durationMs: 30 * MIN, questionCount: 4, rate: 75 }],
      },
    ]);
  });
});
