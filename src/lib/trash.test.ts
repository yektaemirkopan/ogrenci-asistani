import { trashDaysLeft } from './trash';

const DAY = 24 * 60 * 60_000;

it('counts down from 30 days to 0 and stays there', () => {
  expect(trashDaysLeft(0, 0)).toBe(30);
  expect(trashDaysLeft(0, 1)).toBe(30);
  expect(trashDaysLeft(0, 29 * DAY)).toBe(1);
  expect(trashDaysLeft(0, 30 * DAY - 1)).toBe(1);
  expect(trashDaysLeft(0, 30 * DAY)).toBe(0);
  expect(trashDaysLeft(0, 90 * DAY)).toBe(0);
});
