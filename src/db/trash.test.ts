import { migrate } from './migrations';
import { addAttempt, addQuestion, deleteQuestion, loadQuestion, loadQuestions } from './questions';
import { createTestDb } from './test-db';
import { addTopic } from './topics';
import { cleanTrash, loadDeletedQuestions, purgeQuestion, restoreQuestion } from './trash';

const DAY = 24 * 60 * 60_000;

async function setup() {
  const db = createTestDb();
  await migrate(db);
  await addTopic(db, { id: 'mat', name: 'Matematik', parentId: null, now: 1 });
  const files = new Set<string>();
  for (const id of ['q1', 'q2', 'q3']) {
    files.add(`${id}.jpg`);
    await addQuestion(db, {
      id,
      newId: () => `${id}-first-${Math.random()}`,
      topicId: 'mat',
      imagePath: `${id}.jpg`,
      difficulty: 'easy',
      result: 'wrong',
      sessionId: null,
      now: 10,
    });
  }
  const photos = { exists: (p: string) => files.has(p), delete: (p: string) => void files.delete(p) };
  const trash = async () => (await loadDeletedQuestions(db)).map((q) => q.id);
  return { db, files, photos, trash };
}

it('lists deleted questions, the last deleted first', async () => {
  const { db, trash } = await setup();
  expect(await trash()).toEqual([]);
  await deleteQuestion(db, { id: 'q1', now: 100 });
  await deleteQuestion(db, { id: 'q2', now: 200 });
  expect(await trash()).toEqual(['q2', 'q1']);
  expect((await loadDeletedQuestions(db))[0]).toMatchObject({ deletedAt: 200, imagePath: 'q2.jpg', attempts: ['wrong'] });
});

it('restores a question exactly as it was', async () => {
  const { db, trash } = await setup();
  await addAttempt(db, { id: 'a', questionId: 'q1', result: 'correct', now: 20 });
  const before = await loadQuestion(db, 'q1');
  await deleteQuestion(db, { id: 'q1', now: 100 });
  await restoreQuestion(db, { id: 'q1', now: 200 });
  expect(await loadQuestion(db, 'q1')).toEqual(before);
  expect(await trash()).toEqual([]);
});

it('deletes one question for good: the photo goes, the marked record stays', async () => {
  const { db, files, photos, trash } = await setup();
  await deleteQuestion(db, { id: 'q1', now: 100 });
  const [question] = await loadDeletedQuestions(db);
  await purgeQuestion(db, photos, question, 200);
  expect(await trash()).toEqual([]);
  expect([...files]).toEqual(['q2.jpg', 'q3.jpg']);
  expect(await db.getFirstAsync('SELECT deleted_at, image_uri FROM questions WHERE id = ?', ['q1'])).toEqual({
    deleted_at: 100,
    image_uri: null,
  });
  await restoreQuestion(db, { id: 'q1', now: 300 });
  expect(await loadQuestion(db, 'q1')).toBeNull();
});

it('cleans only questions past 30 days or without a photo', async () => {
  const { db, files, photos, trash } = await setup();
  await deleteQuestion(db, { id: 'q1', now: 100 });
  await deleteQuestion(db, { id: 'q2', now: 100 + DAY });
  await cleanTrash(db, photos, 100 + 30 * DAY);
  expect(await trash()).toEqual(['q2']);
  expect([...files]).toEqual(['q2.jpg', 'q3.jpg']);

  files.delete('q2.jpg');
  await cleanTrash(db, photos, 100 + 30 * DAY);
  expect(await trash()).toEqual([]);
  expect((await loadQuestions(db)).map((q) => q.id)).toEqual(['q3']);
});

it('keeps a question in the trash when its photo cannot be deleted, and cleans the others', async () => {
  const { db, photos, trash } = await setup();
  await deleteQuestion(db, { id: 'q1', now: 100 });
  await deleteQuestion(db, { id: 'q2', now: 100 });
  const failing = {
    ...photos,
    delete: (p: string) => {
      if (p === 'q2.jpg') throw new Error('busy');
      photos.delete(p);
    },
  };
  await cleanTrash(db, failing, 100 + 31 * DAY);
  expect(await trash()).toEqual(['q2']);
});
