export type ArchiveItem = {
  code: string;
  subjectName: string;
  topicName: string | null;
  /** Oldest first. */
  attempts: readonly ('correct' | 'wrong' | 'blank')[];
};

/** Pending until the last attempt is correct. */
export type ArchiveState = 'pending' | 'solved' | 'all';

export type ArchiveFilter = {
  query: string;
  state: ArchiveState;
  /** Subject name, or null for all. */
  subject: string | null;
};

/** Ignores case and accents, so "turkce" finds "Türkçe" and "TRİGO" finds "Trigonometri". */
export const searchKey = (s: string) =>
  s
    .replace(/[İIı]/g, 'i')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

const inState = (item: ArchiveItem, state: ArchiveState) =>
  state === 'all' || (state === 'solved') === (item.attempts[item.attempts.length - 1] === 'correct');

/** The questions to list, and how many each state has in the chosen subject. */
export function filterArchive<T extends ArchiveItem>(items: readonly T[], { query, state, subject }: ArchiveFilter) {
  const inSubject = items.filter((x) => subject === null || x.subjectName === subject);
  const words = searchKey(query).split(/\s+/).filter(Boolean);
  const matches = (x: T) => {
    const searched = searchKey(`${x.code} ${x.subjectName} ${x.topicName ?? ''}`);
    return words.every((word) => searched.includes(word));
  };
  const count = (s: ArchiveState) => inSubject.filter((x) => inState(x, s)).length;

  return {
    list: inSubject.filter((x) => inState(x, state) && matches(x)),
    counts: { pending: count('pending'), solved: count('solved'), all: inSubject.length },
  };
}
