import { codePrefix, questionCode } from './question-code';

describe('codePrefix', () => {
  it.each([
    ['Matematik', 'MAT'],
    ['Fizik', 'FIZ'],
    ['Türkçe', 'TUR'],
    ['İngilizce', 'ING'],
    ['ışık', 'ISI'],
    ['AP Physics 1', 'APP'],
    ['C', 'C'],
    ['物理 2', 'SOR'],
  ])('shortens %s to %s', (subject, prefix) => {
    expect(codePrefix(subject)).toBe(prefix);
  });
});

describe('questionCode', () => {
  it('pads the number', () => {
    expect(questionCode('MAT', 125)).toBe('MAT-000125');
  });
});
