import { Directory, File, Paths } from 'expo-file-system';

/**
 * Question photos live in the app's own folder and never leave the phone.
 * The database keeps only the path inside that folder, because iOS may move
 * the folder itself when the app is updated.
 */
const FOLDER = 'questions';

/** Copies a picked photo and returns the path to store with the question. */
export async function savePhoto(questionId: string, sourceUri: string): Promise<string> {
  const extension = /\.(jpe?g|png|webp|heic|gif)$/i.exec(sourceUri)?.[0].toLowerCase() ?? '.jpg';
  const path = `${FOLDER}/${questionId}${extension}`;
  new Directory(Paths.document, FOLDER).create({ intermediates: true, idempotent: true });
  await new File(sourceUri).copy(new File(Paths.document, path));
  return path;
}

export function deletePhoto(path: string): void {
  const file = new File(Paths.document, path);
  if (file.exists) file.delete();
}

export function photoUri(path: string): string {
  return new File(Paths.document, path).uri;
}
