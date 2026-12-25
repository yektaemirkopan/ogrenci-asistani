import { clockInput, editTimes } from './edit-times';

const at = (day: number, hour: number, minute = 0, second = 0) => new Date(2026, 11, day, hour, minute, second).getTime();
const evening = { startedAt: at(25, 17, 29, 30), endedAt: at(25, 18, 25, 10) };
const NOW = at(25, 20);

describe('clockInput', () => {
  it.each([
    ['17', '17'],
    ['173', '17:3'],
    ['17:305', '17:30'],
    ['a9', '9'],
  ])('turns %s into %s', (typed, expected) => {
    expect(clockInput(typed)).toBe(expected);
  });
});

describe('editTimes', () => {
  it('keeps the seconds of times that were not changed', () => {
    expect(editTimes(evening, '17:29', '18:25', NOW)).toEqual(evening);
    expect(editTimes(evening, '17:00', '18:25', NOW)).toEqual({ startedAt: at(25, 17), endedAt: evening.endedAt });
    expect(editTimes(evening, '17:29', '19:00', NOW)).toEqual({ startedAt: evening.startedAt, endedAt: at(25, 19) });
  });

  it('takes an earlier end as the next day', () => {
    const night = { startedAt: at(24, 22), endedAt: at(24, 23) };
    expect(editTimes(night, '22:00', '00:30', NOW)).toEqual({ startedAt: at(24, 22), endedAt: at(25, 0, 30) });
  });

  it('moves the start over midnight in both directions', () => {
    const over = { startedAt: at(24, 23, 50), endedAt: at(25, 0, 30) };
    expect(editTimes(over, '00:10', '00:30', NOW)).toEqual({ startedAt: at(25, 0, 10), endedAt: at(25, 0, 30) });
    const after = { startedAt: at(25, 0, 10), endedAt: at(25, 0, 30) };
    expect(editTimes(after, '23:50', '00:30', NOW)).toEqual({ startedAt: at(24, 23, 50), endedAt: at(25, 0, 30) });
  });

  it.each([
    ['17:2', '18:25', 'format'],
    ['25:00', '18:25', 'format'],
    ['17:60', '18:25', 'format'],
    ['18:00', '18:00', 'order'],
    ['17:29', '17:29', 'order'],
    ['17:29', '17:10', 'future'],
    ['19:00', '18:25', 'future'],
    ['17:29', '20:30', 'future'],
  ])('refuses %s to %s as %s', (start, end, error) => {
    expect(editTimes(evening, start, end, NOW)).toEqual({ error });
  });
});
