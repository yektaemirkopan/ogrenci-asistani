/** First three letters of the subject, "Türkçe" → "TUR". "SOR" when it has none. */
export function codePrefix(subjectName: string): string {
  const letters = subjectName
    .replace(/[ıİ]/g, 'I')
    .normalize('NFD')
    .toUpperCase()
    .replace(/[^A-Z]/g, '');
  return letters.slice(0, 3) || 'SOR';
}

/** "MAT-000125". Only for showing; records are linked by id. */
export function questionCode(prefix: string, n: number): string {
  return `${prefix}-${String(n).padStart(6, '0')}`;
}
