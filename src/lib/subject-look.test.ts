import { subjectLook } from './subject-look';

describe('subjectLook', () => {
  it.each([
    ['Matematik', 'math'],
    ['TYT GEOMETRİ', 'math'],
    ['Türkçe', 'book'],
    ['İNGİLİZCE', 'book'],
    ['Biyoloji', 'leaf'],
    ['Fizik', 'atom'],
    ['Kimya', 'flask'],
    ['Coğrafya', 'globe'],
    ['Tarih', 'column'],
    ['History', 'column'],
  ])('gives %s the %s icon', (name, icon) => {
    expect(subjectLook(name).icon).toBe(icon);
  });

  it('gives an unknown subject a book and always the same color', () => {
    expect(subjectLook('Felsefe').icon).toBe('book');
    expect(subjectLook('Felsefe')).toEqual(subjectLook(' FELSEFE '));
  });

  it('looks at the start of words only', () => {
    expect(subjectLook('Aritmetik').icon).toBe('book');
  });
});
