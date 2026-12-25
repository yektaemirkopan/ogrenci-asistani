import { readResult, stepResult, successRate } from './results';

describe('readResult', () => {
  it('works out the blanks', () => {
    expect(readResult({ total: '20', correct: '15', wrong: '3' })).toEqual({ total: 20, correct: 15, wrong: 3, blank: 2 });
  });

  it('is a topic study when nothing is typed', () => {
    expect(readResult({ total: '', correct: '', wrong: '' })).toEqual({ total: 0, correct: 0, wrong: 0, blank: 0 });
  });

  it('uses correct plus wrong when the total is not typed', () => {
    expect(readResult({ total: '', correct: '15', wrong: '3' })).toEqual({ total: 18, correct: 15, wrong: 3, blank: 0 });
  });

  it('gives negative blanks when the answers exceed the total', () => {
    expect(readResult({ total: '10', correct: '8', wrong: '3' }).blank).toBe(-1);
  });
});

describe('stepResult', () => {
  it('raises the total when an answer no longer fits', () => {
    expect(stepResult({ total: '18', correct: '15', wrong: '3' }, 'wrong', 1)).toEqual({
      total: '19',
      correct: '15',
      wrong: '4',
    });
  });

  it('does not touch the total while there are blanks', () => {
    expect(stepResult({ total: '20', correct: '15', wrong: '3' }, 'correct', 1).total).toBe('20');
  });

  it('starts an untyped total from the answers', () => {
    expect(stepResult({ total: '', correct: '15', wrong: '3' }, 'total', 1).total).toBe('19');
  });

  it.each([
    ['0', -1, '0'],
    ['999', 1, '999'],
  ] as const)('keeps %s stepped by %d at %s', (total, by, expected) => {
    expect(stepResult({ total, correct: '', wrong: '' }, 'total', by).total).toBe(expected);
  });

  it('does not push the answers past 999 questions', () => {
    const full = { total: '999', correct: '500', wrong: '499' };
    expect(stepResult(full, 'correct', 1)).toEqual(full);
  });
});

describe('successRate', () => {
  it('leaves blanks out', () => {
    expect(successRate(15, 3)).toBe(83);
  });

  it('is null without any answer', () => {
    expect(successRate(0, 0)).toBeNull();
  });
});
