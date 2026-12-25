import { liveClock, type LiveBreak } from './live';

const MIN = 60_000;
const session = { startedAt: 0, endedAt: null };
const rest: LiveBreak = { kind: 'rest', startedAt: 10 * MIN, endedAt: 15 * MIN };
const pause: LiveBreak = { kind: 'pause', startedAt: 20 * MIN, endedAt: 22 * MIN };

describe('liveClock', () => {
  it('counts time while the app was closed', () => {
    expect(liveClock(session, [], 90 * MIN)).toEqual({ mode: 'run', studiedMs: 90 * MIN, stoppedMs: 0, restMs: 0 });
  });

  it('subtracts pauses and rests but totals only rests', () => {
    expect(liveClock(session, [rest, pause], 30 * MIN)).toEqual({
      mode: 'run',
      studiedMs: 23 * MIN,
      stoppedMs: 0,
      restMs: 5 * MIN,
    });
  });

  it('stands still during a rest', () => {
    const open: LiveBreak = { kind: 'rest', startedAt: 40 * MIN, endedAt: null };
    expect(liveClock(session, [rest, open], 43 * MIN)).toEqual({
      mode: 'rest',
      studiedMs: 35 * MIN,
      stoppedMs: 3 * MIN,
      restMs: 8 * MIN,
    });
  });

  it('never goes below zero when the phone clock moves back', () => {
    const open: LiveBreak = { kind: 'pause', startedAt: 10 * MIN, endedAt: null };
    expect(liveClock(session, [open], -MIN)).toEqual({ mode: 'pause', studiedMs: 0, stoppedMs: 0, restMs: 0 });
  });
});
