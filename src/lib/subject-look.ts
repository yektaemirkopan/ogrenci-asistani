import { searchKey } from './archive';

export type SubjectIconName = 'math' | 'book' | 'leaf' | 'atom' | 'flask' | 'globe' | 'column';
export type SubjectTone = 'green' | 'purple' | 'yellow' | 'blue' | 'orange';

type Look = { icon: SubjectIconName; tone: SubjectTone };

/** Starts of words, in Turkish and English, without accents. */
const KNOWN: readonly (Look & { words: readonly string[] })[] = [
  { icon: 'math', tone: 'green', words: ['mat', 'geometri', 'geometry', 'problem'] },
  { icon: 'leaf', tone: 'yellow', words: ['biyoloji', 'biolog'] },
  { icon: 'atom', tone: 'blue', words: ['fizik', 'physic'] },
  { icon: 'flask', tone: 'orange', words: ['kimya', 'chemi'] },
  { icon: 'globe', tone: 'blue', words: ['cografya', 'geograph'] },
  { icon: 'column', tone: 'orange', words: ['tarih', 'histor', 'inkilap'] },
  { icon: 'book', tone: 'purple', words: ['turk', 'edebiyat', 'paragraf', 'ingiliz', 'english', 'literature'] },
];

const TONES: readonly SubjectTone[] = ['green', 'purple', 'yellow', 'blue', 'orange'];

/** Icon and color for a subject the student typed. Decoration only, the name is always beside it. */
export function subjectLook(name: string): Look {
  const key = searchKey(name).trim();
  const words = key.split(/\s+/);
  const known = KNOWN.find((k) => k.words.some((start) => words.some((word) => word.startsWith(start))));
  if (known) return { icon: known.icon, tone: known.tone };

  let sum = 0;
  for (const letter of key) sum += letter.charCodeAt(0);
  return { icon: 'book', tone: TONES[sum % TONES.length] };
}
