/** What the Study tab shows. */

export type StudySelection = {
  subjectName: string;
  /** Null when only a subject is chosen. */
  topicName: string | null;
};

export type TodaySession = {
  id: string;
  /** "Matematik, Fonksiyonlar" */
  title: string;
  startedAt: number;
  endedAt: number;
  durationMs: number;
  questionCount: number;
};

export type StudyHome = {
  selection: StudySelection | null;
  /** Newest first. */
  todaySessions: TodaySession[];
};

/**
 * Data for the Study tab.
 * There is no database yet, so this returns an empty state. When the database
 * step is done, only this hook changes; the screen stays the same.
 */
export function useStudyHome(): StudyHome {
  return { selection: null, todaySessions: [] };
}
