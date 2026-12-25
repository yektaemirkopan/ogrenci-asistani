import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { MainButton } from '@/components/main-button';
import { loadGroupResults, type FinishedSession } from '@/db/results';
import { useStrings } from '@/i18n';
import { questionCount } from '@/lib/sessions';
import { formatDuration, workDurationMs } from '@/lib/time';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** Short summary after the last result of a sitting is saved. */
export default function SavedScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const { groupId } = useLocalSearchParams<{ groupId: string }>();
  const [sessions, setSessions] = useState<FinishedSession[]>([]);
  const [error, setError] = useState<unknown>(null);

  useEffect(() => {
    loadGroupResults(db, groupId).then(setSessions, setError);
  }, [db, groupId]);

  if (error !== null) throw error;

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.heading}>
          <View style={styles.badge}>
            <Svg width={28} height={28} viewBox="0 0 28 28" fill="none">
              <Path
                d="M6 14.5 11.5 20 22 8.5"
                stroke={colors.card}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </Svg>
          </View>
          <Text style={styles.title} accessibilityRole="header">
            {s.saved.title}
          </Text>
          <Text style={styles.muted}>{s.saved.onPhone}</Text>
        </View>

        <View style={styles.card}>
          {sessions.map((x) => (
            <View key={x.id} style={styles.item} accessible>
              <View style={styles.itemTop}>
                <Text style={[styles.strong, styles.itemTitle]}>{x.title}</Text>
                <Text style={styles.strong}>{formatDuration(workDurationMs(x, x.breaks, x.endedAt), s.units)}</Text>
              </View>
              <Text style={styles.muted}>
                {x.result === null
                  ? s.study.noResult
                  : questionCount(x.result) === 0
                    ? s.study.topicStudy
                    : s.saved.line(questionCount(x.result), x.result.correct, x.result.wrong, x.result.blank)}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.done}>
          <MainButton label={s.saved.done} onPress={() => router.dismissTo('/')} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: layout.screenPadding,
    paddingTop: 40,
    paddingBottom: 24,
    gap: layout.sectionGap,
  },
  heading: {
    gap: 12,
  },
  badge: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.correct,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    ...text.title,
    color: colors.primary,
  },
  muted: {
    ...text.body,
    color: colors.textSecondary,
  },
  strong: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 16,
  },
  item: {
    paddingVertical: 12,
    gap: 2,
  },
  itemTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  itemTitle: {
    flexShrink: 1,
  },
  done: {
    marginTop: 'auto',
  },
});
