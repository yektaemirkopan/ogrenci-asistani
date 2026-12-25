import { cleanTopicName, sameTopicName, topicPath, type TopicNode } from './topics';

const topics = new Map<string, TopicNode>([
  ['mat', { name: 'Matematik', parentId: null, deleted: false }],
  ['fonk', { name: 'Fonksiyonlar', parentId: 'mat', deleted: false }],
  ['ters', { name: 'Ters fonksiyon', parentId: 'fonk', deleted: false }],
  ['eski', { name: 'Eski ders', parentId: null, deleted: true }],
  ['konu', { name: 'Konu', parentId: 'eski', deleted: false }],
  ['a', { name: 'A', parentId: 'b', deleted: false }],
  ['b', { name: 'B', parentId: 'a', deleted: false }],
]);

describe('topicPath', () => {
  it('has no topic name for a subject', () => {
    expect(topicPath(topics, 'mat')).toEqual({
      subjectId: 'mat',
      subjectName: 'Matematik',
      topicName: null,
      deleted: false,
    });
  });

  it('names the subject and the chosen subtopic', () => {
    expect(topicPath(topics, 'ters')).toEqual({
      subjectId: 'mat',
      subjectName: 'Matematik',
      topicName: 'Ters fonksiyon',
      deleted: false,
    });
  });

  it('counts a topic as deleted when its subject is deleted', () => {
    expect(topicPath(topics, 'konu')).toEqual({
      subjectId: 'eski',
      subjectName: 'Eski ders',
      topicName: 'Konu',
      deleted: true,
    });
  });

  it('is null for an unknown topic', () => {
    expect(topicPath(topics, 'yok')).toBeNull();
  });

  it('stops when topics point at each other', () => {
    expect(topicPath(topics, 'a')).toEqual({ subjectId: 'b', subjectName: 'B', topicName: 'A', deleted: false });
  });
});

describe('cleanTopicName', () => {
  it('trims and joins repeated spaces', () => {
    expect(cleanTopicName('  Mol \n kavramı ')).toBe('Mol kavramı');
  });
});

describe('sameTopicName', () => {
  it.each([
    ['fizik', 'FİZİK'],
    ['Isı', 'ISI'],
    ['biology', 'BIOLOGY'],
    ['Türkçe', 'TÜRKÇE'],
    ['Türkçe', 'Tu\u0308rkc\u0327e'],
  ])('treats %s and %s as the same', (a, b) => {
    expect(sameTopicName(a, b)).toBe(true);
  });

  it('keeps different names apart', () => {
    expect(sameTopicName('AP Physics 1', 'AP Physics 2')).toBe(false);
  });
});
