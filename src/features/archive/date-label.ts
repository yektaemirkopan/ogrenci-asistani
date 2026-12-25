import type { Strings } from '@/i18n';
import { daysAgo } from '@/lib/time';

/** "bugün", "dün" or "20 Aralık", with the year when it is not this one. */
export function dateLabel(s: Strings, timestamp: number, now: number): string {
  const days = daysAgo(timestamp, now);
  if (days === 0) return s.archive.today;
  if (days === 1) return s.archive.yesterday;
  const sameYear = new Date(timestamp).getFullYear() === new Date(now).getFullYear();
  return new Intl.DateTimeFormat(s.locale, {
    day: 'numeric',
    month: 'long',
    year: sameYear ? undefined : 'numeric',
  }).format(timestamp);
}
