import { randomUUID } from 'expo-crypto';
import { router } from 'expo-router';
import { useSQLiteContext, type SQLiteDatabase } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { HeroCard } from '@/components/hero-card';
import { DatePill, PageHeader } from '@/components/page-header';
import { Screen } from '@/components/screen';
import { startSession } from '@/db/live-session';
import { saveLastTopicId } from '@/db/study';
import { NewSession } from '@/features/study/new-session';
import { SessionRow } from '@/features/study/session-row';
import { useStudyHome } from '@/features/study/use-study-home';
import { TopicPicker } from '@/features/topics/topic-picker';
import { useStrings } from '@/i18n';
import { summarizeSessions } from '@/lib/sessions';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

const startNow = (db: SQLiteDatabase, topicId: string) =>
  startSession(db, { id: randomUUID(), topicId, now: Date.now() });

export default function StudyScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const { home, reload } = useStudyHome();
  const [picking, setPicking] = useState(false);

  const chooseTopic = async (topicId: string) => {
    await saveLastTopicId(db, topicId, Date.now());
    await reload();
    setPicking(false);
  };

  const start = async () => {
    if (selection === null) {
      setPicking(true);
      return;
    }
    if (starting.current) return;
    starting.current = true;
    try {
      await startNow(db, selection.topicId);
      router.push('/session');
    } catch {
      Alert.alert(s.common.errorTitle, s.common.saveError);
    }
    starting.current = false;
  };

  const starting = useRef(false);

  // A session left running, for example when the app was closed, opens by itself.
  const hasLiveSession = home?.hasLiveSession ?? false;
  useEffect(() => {
    if (hasLiveSession) router.push('/session');
  }, [hasLiveSession]);

  // The database answers within a moment. Until then show nothing, not an empty day.
  if (home === null || hasLiveSession) return <Screen>{null}</Screen>;

  const { selection, todaySessions } = home;
  const totals = summarizeSessions(todaySessions);
  const count = todaySessions.length;
  const today = new Intl.DateTimeFormat(s.locale, { day: 'numeric', month: 'long' }).format(home.now);

  return (
    <Screen>
      <PageHeader eyebrow={s.study.eyebrow} title={s.study.today}>
        <DatePill label={today} />
      </PageHeader>

      <HeroCard
        label={s.study.todayTotal}
        value={formatDuration(totals.durationMs, s.units)}
        note={count > 0 ? s.study.completed(count) : s.study.noneCompleted}
        done={count > 0}
        art="clock"
      />

      <NewSession selection={selection} onChange={() => setPicking(true)} onStart={start} />

      <View style={styles.today}>
        <View style={styles.todayHeader}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {s.study.todaySessions}
          </Text>
          {count > 0 ? (
            <Text style={styles.summary}>
              {totals.questionCount > 0 ? s.study.questionCount(totals.questionCount) : s.study.sessionCount(count)}
            </Text>
          ) : null}
        </View>

        {count === 0 ? (
          <Text style={styles.empty}>{s.study.emptyToday}</Text>
        ) : (
          <View>
            {todaySessions.map((session, i) => (
              <SessionRow
                key={session.id}
                session={session}
                first={i === 0}
                last={i === count - 1}
                onPress={() => router.push({ pathname: '/result', params: { sessionId: session.id } })}
              />
            ))}
          </View>
        )}
      </View>

      <TopicPicker
        visible={picking}
        initialTopicId={selection?.topicId ?? null}
        confirmLabel={s.study.choose}
        onClose={() => setPicking(false)}
        onConfirm={chooseTopic}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  today: {
    gap: 12,
  },
  todayHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
    rowGap: 4,
  },
  sectionTitle: {
    ...text.sectionTitle,
    color: colors.primary,
  },
  summary: {
    ...text.smallStrong,
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    backgroundColor: colors.brandSoft,
    color: colors.primary,
  },
  empty: {
    ...text.body,
    color: colors.textSecondary,
  },
});
