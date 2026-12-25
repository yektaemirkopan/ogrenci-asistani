import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, View } from 'react-native';

import { reopenSession } from '@/db/live-session';
import { deleteSession, loadGroupResults, loadSessionResult, saveResult, type FinishedSession } from '@/db/results';
import { ResultForm } from '@/features/result/result-form';
import { useStrings } from '@/i18n';
import type { FinishedTimes } from '@/lib/edit-times';
import type { SessionResult } from '@/lib/sessions';
import { colors } from '@/theme/colors';

/**
 * Result entry. With `groupId` it goes through every subject of a sitting that
 * just ended; with `sessionId` it corrects one earlier session.
 */
export default function ResultScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const { groupId, sessionId } = useLocalSearchParams<{ groupId?: string; sessionId?: string }>();
  const [sessions, setSessions] = useState<FinishedSession[] | null>(null);
  const [index, setIndex] = useState(0);
  const [error, setError] = useState<unknown>(null);
  const busy = useRef(false);

  useEffect(() => {
    const load = async () => {
      if (groupId) return loadGroupResults(db, groupId);
      const one = sessionId ? await loadSessionResult(db, sessionId) : null;
      return one ? [one] : [];
    };
    load().then((list) => {
      if (list.length > 0) setSessions(list);
      else router.dismissTo('/');
    }, setError);
  }, [db, groupId, sessionId]);

  if (error !== null) throw error;
  if (sessions === null) return <View style={styles.empty} />;

  const session = sessions[index];
  const last = index === sessions.length - 1;

  /** One write at a time, so a double tap cannot skip a subject. */
  const write = async (task: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await task();
    } catch {
      Alert.alert(s.common.errorTitle, s.common.saveError);
    }
    busy.current = false;
  };

  // Editing starts from Study or Report; go back to that one.
  const leaveEdit = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const next = async () => {
    if (!groupId) leaveEdit();
    else if (!last) setIndex(index + 1);
    else if ((await loadGroupResults(db, groupId)).length === 0) router.dismissTo('/');
    else router.replace({ pathname: '/saved', params: { groupId } });
  };

  const save = (times: FinishedTimes, result: SessionResult) =>
    write(async () => {
      await saveResult(db, { sessionId: session.id, ...times, result, now: Date.now() });
      await next();
    });

  const confirmDelete = () =>
    Alert.alert(s.result.deleteTitle, s.result.deleteBody(session.title), [
      { text: s.result.cancel, style: 'cancel' },
      {
        text: s.result.deleteConfirm,
        style: 'destructive',
        onPress: () =>
          void write(async () => {
            await deleteSession(db, { sessionId: session.id, now: Date.now() });
            await next();
          }),
      },
    ]);

  const backToSession = (group: string) =>
    write(async () => {
      await reopenSession(db, { groupId: group, breakId: randomUUID(), now: Date.now() });
      router.replace('/session');
    });

  const back = !groupId
    ? { label: s.result.cancel, onPress: leaveEdit }
    : index === 0
      ? { label: s.result.backToSession, onPress: () => backToSession(groupId) }
      : null;

  return (
    <ResultForm
      key={session.id}
      session={session}
      step={sessions.length > 1 ? s.result.step(index + 1, sessions.length) : null}
      back={back}
      saveLabel={last ? s.result.save : s.result.saveAndNext}
      onSave={save}
      onDelete={confirmDelete}
    />
  );
}

const styles = StyleSheet.create({
  empty: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
