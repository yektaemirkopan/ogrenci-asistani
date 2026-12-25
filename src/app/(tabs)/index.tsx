import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { saveLastTopicId } from '@/db/study';
import { SessionRow } from '@/features/study/session-row';
import { SubjectCard } from '@/features/study/subject-card';
import { useStudyHome } from '@/features/study/use-study-home';
import { TopicPicker } from '@/features/topics/topic-picker';
import { useStrings } from '@/i18n';
import { summarizeSessions } from '@/lib/sessions';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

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

  // Session and edit screens come next.
  const comingSoon = () => Alert.alert(s.common.comingSoonTitle, s.common.comingSoonBody, [{ text: s.common.ok }]);

  // The database answers within a moment. Until then show nothing, not an empty day.
  if (home === null) return <Screen>{null}</Screen>;

  const { selection, todaySessions } = home;
  const totals = summarizeSessions(todaySessions);

  return (
    <Screen>
      <Text style={styles.title} accessibilityRole="header">
        {s.study.title}
      </Text>

      <SubjectCard selection={selection} onChange={() => setPicking(true)} onStart={comingSoon} />

      <View style={styles.today}>
        <View style={styles.todayHeader}>
          <Text style={styles.sectionTitle} accessibilityRole="header">
            {s.study.today}
          </Text>
          {todaySessions.length > 0 ? (
            <Text style={styles.summary}>
              {s.study.todaySummary(formatDuration(totals.durationMs, s.units), totals.questionCount)}
            </Text>
          ) : null}
        </View>

        {todaySessions.length === 0 ? (
          <Text style={styles.empty}>{s.study.emptyToday}</Text>
        ) : (
          todaySessions.map((session) => <SessionRow key={session.id} session={session} onPress={comingSoon} />)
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
  title: {
    ...text.title,
    color: colors.primary,
  },
  today: {
    gap: 12,
  },
  todayHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    columnGap: 12,
    rowGap: 4,
  },
  sectionTitle: {
    ...text.sectionTitle,
    color: colors.primary,
  },
  summary: {
    ...text.body,
    color: colors.textSecondary,
  },
  empty: {
    ...text.body,
    color: colors.textSecondary,
  },
});
