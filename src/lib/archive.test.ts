import { filterArchive, type ArchiveItem } from './archive';

const item = (code: string, subjectName: string, topicName: string | null, attempts: ArchiveItem['attempts']) => ({
  code,
  subjectName,
  topicName,
  attempts,
});

const items = [
  item('MAT-000125', 'Matematik', 'Trigonometri', ['wrong', 'correct']),
  item('MAT-000126', 'Matematik', 'Işık hızı', ['correct', 'wrong']),
  item('TUR-000001', 'Türkçe', null, ['blank']),
];

const codes = (filter: Partial<Parameters<typeof filterArchive>[1]>) =>
  filterArchive(items, { query: '', state: 'all', subject: null, ...filter }).list.map((x) => x.code);

describe('filterArchive', () => {
  it('decides by the last attempt only', () => {
    expect(codes({ state: 'solved' })).toEqual(['MAT-000125']);
    expect(codes({ state: 'pending' })).toEqual(['MAT-000126', 'TUR-000001']);
  });

  it.each([
    ['TRİGO', ['MAT-000125']],
    ['turkce', ['TUR-000001']],
    ['ışık mat', ['MAT-000126']],
    ['125', ['MAT-000125']],
    ['  ', ['MAT-000125', 'MAT-000126', 'TUR-000001']],
    ['fizik', []],
  ])('searches for "%s"', (query, expected) => {
    expect(codes({ query })).toEqual(expected);
  });

  it('counts the chosen subject without the search', () => {
    expect(filterArchive(items, { query: 'yok', state: 'all', subject: 'Matematik' })).toEqual({
      list: [],
      counts: { pending: 1, solved: 1, all: 2 },
    });
  });
});
