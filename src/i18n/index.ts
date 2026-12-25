import { useLocales } from 'expo-localization';

import { en } from './en';
import { tr, type Strings } from './tr';

export type { Strings };

/** Turkish phones get Turkish, every other language gets English. */
export function stringsFor(languageCode: string | null | undefined): Strings {
  return languageCode === 'tr' ? tr : en;
}

/** Texts in the phone's language. Updates when the phone language changes. */
export function useStrings(): Strings {
  const locales = useLocales();
  return stringsFor(locales[0]?.languageCode);
}
