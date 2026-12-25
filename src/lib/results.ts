import type { SessionResult } from './sessions';

/** The three number boxes as typed. Empty means not typed yet. */
export type ResultInput = {
  total: string;
  correct: string;
  wrong: string;
};

/** Most questions one session can have; the boxes hold three digits. */
const MAX = 999;

const toNumber = (typed: string) => Number.parseInt(typed, 10) || 0;

/** Blank is what remains. It is negative when correct and wrong exceed the total. */
export function readResult(input: ResultInput): SessionResult & { total: number } {
  const correct = toNumber(input.correct);
  const wrong = toNumber(input.wrong);
  const total = input.total === '' ? correct + wrong : toNumber(input.total);
  return { total, correct, wrong, blank: total - correct - wrong };
}

/** The minus and plus buttons. Adding an answer that no longer fits raises the total too. */
export function stepResult(input: ResultInput, key: keyof ResultInput, by: 1 | -1): ResultInput {
  const now = readResult(input);
  const next = { ...input, [key]: String(Math.min(MAX, Math.max(0, now[key] + by))) };
  if (key === 'total' || by < 0 || input.total === '') return next;

  const answers = now.correct + now.wrong + 1;
  if (answers <= now.total) return next;
  return answers > MAX ? input : { ...next, total: String(answers) };
}

/** Correct ÷ (correct + wrong) as a whole percentage. Null when nothing was answered. */
export function successRate(correct: number, wrong: number): number | null {
  const answered = correct + wrong;
  return answered === 0 ? null : Math.round((100 * correct) / answered);
}
