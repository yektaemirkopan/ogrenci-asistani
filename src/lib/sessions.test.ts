import { questionCount, summarizeSessions } from './sessions';

describe('questionCount', () => {
  it('adds correct, wrong and blank', () => {
    expect(questionCount({ correct: 80, wrong: 15, blank: 5 })).toBe(100);
  });

  it('is zero for a topic study without questions', () => {
    expect(questionCount({ correct: 0, wrong: 0, blank: 0 })).toBe(0);
  });
});

describe('summarizeSessions', () => {
  it('returns zeros for an empty day', () => {
    expect(summarizeSessions([])).toEqual({ durationMs: 0, questionCount: 0 });
  });

  it('adds durations and question counts', () => {
    const sessions = [
      { durationMs: 50 * 60_000, questionCount: 24 },
      { durationMs: 35 * 60_000, questionCount: 20 },
    ];
    expect(summarizeSessions(sessions)).toEqual({ durationMs: 85 * 60_000, questionCount: 44 });
  });

  it('counts the time of a session without a result', () => {
    expect(summarizeSessions([{ durationMs: 60_000, questionCount: null }])).toEqual({
      durationMs: 60_000,
      questionCount: 0,
    });
  });
});
