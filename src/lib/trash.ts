const DAY = 24 * 60 * 60_000;

/** How long a deleted question can be restored. */
export const TRASH_DAYS = 30;

/** Days until a deleted question's photo is removed, 0 when the time is up. */
export function trashDaysLeft(deletedAt: number, now: number): number {
  return Math.max(0, Math.ceil((deletedAt + TRASH_DAYS * DAY - now) / DAY));
}
