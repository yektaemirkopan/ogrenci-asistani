import { successRate } from './results';
import { questionCount, type SessionResult } from './sessions';
import { dayBounds } from './time';

/** Whole local days, `end` not included. */
export type DayRange = { start: number; end: number; days: number };

export type RangeKind = 'day' | 'week' | 'month' | 'custom';

const RANGE_DAYS = { day: 1, week: 7, month: 30 } as const;

/** More bars than this would be too thin to tap. */
const MAX_BARS = 31;

/** Moves by calendar days, so clock changes do not shift the hour. */
export function addDays(timestamp: number, days: number): number {
  const d = new Date(timestamp);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

/** Today, or the last 7 or 30 days including today. */
export function reportRange(kind: Exclude<RangeKind, 'custom'>, now: number): DayRange {
  const { start, end } = dayBounds(now);
  const days = RANGE_DAYS[kind];
  return { start: addDays(start, 1 - days), end, days };
}

/** From one day to another, both included, whichever comes first. */
export function customRange(a: number, b: number): DayRange {
  const { start } = dayBounds(Math.min(a, b));
  const { end } = dayBounds(Math.max(a, b));
  return { start, end, days: Math.round((end - start) / (24 * 60 * 60_000)) };
}

/** Start of the equally long range just before. */
export function previousStart(range: DayRange): number {
  return addDays(range.start, -range.days);
}

export type ReportSession = {
  id: string;
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicName: string | null;
  startedAt: number;
  durationMs: number;
  result: SessionResult | null;
};

export type ReportBar = { start: number; end: number; durationMs: number };

export type ReportGroup = {
  id: string;
  /** Null for time spent on a subject without choosing a topic. */
  name: string | null;
  durationMs: number;
  questionCount: number;
  rate: number | null;
};

export type ReportSubject = ReportGroup & { name: string; topics: ReportGroup[] };

export type Report = SessionResult & {
  durationMs: number;
  /** Study time of the equally long range just before. */
  previousMs: number;
  questionCount: number;
  rate: number | null;
  bars: ReportBar[];
  /** Most studied first. */
  subjects: ReportSubject[];
};

function totals(sessions: readonly ReportSession[]) {
  const sum = { durationMs: 0, correct: 0, wrong: 0, blank: 0 };
  for (const s of sessions) {
    sum.durationMs += s.durationMs;
    sum.correct += s.result?.correct ?? 0;
    sum.wrong += s.result?.wrong ?? 0;
    sum.blank += s.result?.blank ?? 0;
  }
  return { ...sum, questionCount: questionCount(sum), rate: successRate(sum.correct, sum.wrong) };
}

function groupBy(sessions: readonly ReportSession[], key: 'subjectId' | 'topicId') {
  const groups = new Map<string, ReportSession[]>();
  for (const s of sessions) groups.set(s[key], [...(groups.get(s[key]) ?? []), s]);
  return [...groups].map(([id, list]) => ({ id, list, ...totals(list) })).sort((a, b) => b.durationMs - a.durationMs);
}

function buildBars(sessions: readonly ReportSession[], range: DayRange): ReportBar[] {
  // One bar a day; longer ranges use whole weeks.
  const size = range.days <= MAX_BARS ? 1 : 7 * Math.ceil(range.days / (7 * MAX_BARS));
  const bars: ReportBar[] = [];
  for (let start = range.start; start < range.end; start = addDays(start, size)) {
    const end = Math.min(addDays(start, size), range.end);
    const inBar = sessions.filter((s) => s.startedAt >= start && s.startedAt < end);
    bars.push({ start, end, durationMs: totals(inBar).durationMs });
  }
  return bars;
}

/**
 * Everything the Report tab counts. `sessions` must also cover the range
 * before. A session belongs to the day it started.
 */
export function buildReport(sessions: readonly ReportSession[], range: DayRange): Report {
  const current = sessions.filter((s) => s.startedAt >= range.start && s.startedAt < range.end);
  const from = previousStart(range);
  const previous = sessions.filter((s) => s.startedAt >= from && s.startedAt < range.start);

  return {
    ...totals(current),
    previousMs: totals(previous).durationMs,
    bars: buildBars(current, range),
    subjects: groupBy(current, 'subjectId').map(({ id, list, durationMs, questionCount, rate }) => ({
      id,
      name: list[0].subjectName,
      durationMs,
      questionCount,
      rate,
      topics: groupBy(list, 'topicId').map((t) => ({
        id: t.id,
        name: t.list[0].topicName,
        durationMs: t.durationMs,
        questionCount: t.questionCount,
        rate: t.rate,
      })),
    })),
  };
}
