import { randomUUID } from 'expo-crypto';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

import {
  endBreak,
  finishSession,
  loadLiveSession,
  startBreak,
  switchTopic,
  type LiveSession,
} from '@/db/live-session';
import { useStrings } from '@/i18n';
import type { BreakKind } from '@/lib/live';

/**
 * The running session and what can be done with it. `onMissing` runs when
 * there is none, `onFinished` after Finish with the sitting's group id.
 */
export function useLiveSession(onMissing: () => void, onFinished: (groupId: string) => void) {
  const db = useSQLiteContext();
  const s = useStrings();
  const [session, setSession] = useState<LiveSession | null>(null);
  const [error, setError] = useState<unknown>(null);
  const busy = useRef(false);

  const show = useCallback(
    (live: LiveSession | null) => {
      if (live) setSession(live);
      else onMissing();
    },
    [onMissing],
  );

  useEffect(() => {
    loadLiveSession(db).then(show, setError);
  }, [db, show]);

  if (error !== null) throw error;

  /** One write at a time, so a double tap counts once. */
  const write = async (task: (sessionId: string) => Promise<void>, after?: (groupId: string) => void) => {
    if (busy.current || session === null) return;
    busy.current = true;
    try {
      await task(session.id);
      if (after) after(session.groupId);
      else show(await loadLiveSession(db));
    } catch {
      Alert.alert(s.common.errorTitle, s.common.saveError);
    }
    busy.current = false;
  };

  return {
    session,
    stop: (kind: BreakKind) =>
      write((sessionId) => startBreak(db, { id: randomUUID(), sessionId, kind, now: Date.now() })),
    resume: () => write((sessionId) => endBreak(db, { sessionId, now: Date.now() })),
    changeTopic: (topicId: string) =>
      write((sessionId) => switchTopic(db, { sessionId, newId: randomUUID(), topicId, now: Date.now() })),
    finish: () => write((sessionId) => finishSession(db, { sessionId, now: Date.now() }), onFinished),
  };
}
