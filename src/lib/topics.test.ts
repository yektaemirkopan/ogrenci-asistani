import { topicPath, type TopicNode } from './topics';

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
    expect(topicPath(topics, 'mat')).toEqual({ subjectName: 'Matematik', topicName: null, deleted: false });
  });

  it('names the subject and the chosen subtopic', () => {
    expect(topicPath(topics, 'ters')).toEqual({ subjectName: 'Matematik', topicName: 'Ters fonksiyon', deleted: false });
  });

  it('counts a topic as deleted when its subject is deleted', () => {
    expect(topicPath(topics, 'konu')).toEqual({ subjectName: 'Eski ders', topicName: 'Konu', deleted: true });
  });

  it('is null for an unknown topic', () => {
    expect(topicPath(topics, 'yok')).toBeNull();
  });

  it('stops when topics point at each other', () => {
    expect(topicPath(topics, 'a')).toEqual({ subjectName: 'B', topicName: 'A', deleted: false });
  });
});
