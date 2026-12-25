import { addDays, type ReportBar } from '@/lib/report';

/** "20 Ara" */
export const shortDate = (locale: string, t: number) =>
  new Intl.DateTimeFormat(locale, { day: 'numeric', month: 'short' }).format(t);

/** "Paz" */
export const weekday = (locale: string, t: number) => new Intl.DateTimeFormat(locale, { weekday: 'short' }).format(t);

/** "20 Ara Paz" for a day, "1 Ara – 7 Ara" for a longer bar. */
export function barName(locale: string, bar: ReportBar): string {
  const last = addDays(bar.end, -1);
  return last <= bar.start
    ? `${shortDate(locale, bar.start)} ${weekday(locale, bar.start)}`
    : `${shortDate(locale, bar.start)} – ${shortDate(locale, last)}`;
}
