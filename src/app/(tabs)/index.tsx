import { Alert, StyleSheet, Text, View } from 'react-native';

import { Screen } from '@/components/screen';
import { SessionRow } from '@/features/study/session-row';
import { SubjectCard } from '@/features/study/subject-card';
import { useStudyHome } from '@/features/study/use-study-home';
import { useStrings } from '@/i18n';
import { summarizeSessions } from '@/lib/sessions';
import { formatDuration } from '@/lib/time';
import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

export default function StudyScreen() {
  const s = useStrings();
  const { selection, todaySessions } = useStudyHome();
  const totals = summarizeSessions(todaySessions);

  // Subject picker, session and edit screens come in week 2.
  const comingSoon = () => Alert.alert(s.common.comingSoonTitle, s.common.comingSoonBody, [{ text: s.common.ok }]);

  return (
    <Screen>
      <Text style={styles.title} accessibilityRole="header">
        {s.study.title}
      </Text>

      <SubjectCard selection={selection} onChange={comingSoon} onStart={comingSoon} />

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
