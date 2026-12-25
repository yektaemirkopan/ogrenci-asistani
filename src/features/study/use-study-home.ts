import { useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { loadStudyHome, type StudyHome } from '@/db/study';

/**
 * Data for the Study tab. `home` is null until the first load finishes.
 * Reloads when the tab opens and when the app comes back to the front, so
 * "Today" is right after midnight too. Call `reload` after a change.
 */
export function useStudyHome(): { home: StudyHome | null; reload: () => Promise<void> } {
  const db = useSQLiteContext();
  const [home, setHome] = useState<StudyHome | null>(null);
  const [error, setError] = useState<unknown>(null);
  const latest = useRef(0);

  const reload = useCallback(async () => {
    // Only the newest request may update the screen.
    const request = ++latest.current;
    try {
      const result = await loadStudyHome(db, Date.now());
      if (request === latest.current) setHome(result);
    } catch (reason) {
      if (request === latest.current) setError(reason);
    }
  }, [db]);

  useFocusEffect(
    useCallback(() => {
      void reload();
      const subscription = AppState.addEventListener('change', (state) => {
        if (state === 'active') void reload();
      });
      return () => subscription.remove();
    }, [reload]),
  );

  // Show the error screen instead of an empty day that looks like lost data.
  if (error !== null) throw error;
  return { home, reload };
}
