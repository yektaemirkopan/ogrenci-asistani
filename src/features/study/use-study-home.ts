import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { AppState } from 'react-native';

import { loadStudyHome, type StudyHome } from '@/db/study';

/**
 * Data for the Study tab, or null until the first load finishes.
 * Reloads when the tab opens and when the app comes back to the front, so
 * "Today" is right after midnight too.
 */
export function useStudyHome(): StudyHome | null {
  const db = useSQLiteContext();
  const [home, setHome] = useState<StudyHome | null>(null);
  const [error, setError] = useState<unknown>(null);

  useFocusEffect(
    useCallback(() => {
      let latest = 0;
      const load = () => {
        const request = ++latest;
        loadStudyHome(db, Date.now()).then(
          (result) => {
            if (request === latest) setHome(result);
          },
          (reason: unknown) => {
            if (request === latest) setError(reason);
          },
        );
      };

      load();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') load();
      });
      return () => {
        latest = -1;
        subscription.remove();
      };
    }, [db]),
  );

  // Show the error screen instead of an empty day that looks like lost data.
  if (error !== null) throw error;
  return home;
}
