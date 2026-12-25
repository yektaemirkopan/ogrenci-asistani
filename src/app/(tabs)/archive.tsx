import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { loadQuestions, type ArchivedQuestion } from '@/db/questions';
import { QuestionRow } from '@/features/archive/question-row';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** Archived questions. Search, filters and trying again come next. */
export default function ArchiveScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const [data, setData] = useState<{ questions: ArchivedQuestion[]; now: number } | null>(null);
  const [error, setError] = useState<unknown>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadQuestions(db).then(
        (questions) => {
          if (active) setData({ questions, now: Date.now() });
        },
        (reason: unknown) => {
          if (active) setError(reason);
        },
      );
      return () => {
        active = false;
      };
    }, [db]),
  );

  if (error !== null) throw error;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={data?.questions ?? []}
        keyExtractor={(q) => q.id}
        renderItem={({ item }) => <QuestionRow question={item} now={data?.now ?? item.lastAttemptAt} />}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              {s.archive.title}
            </Text>
            <Pressable
              onPress={() => router.push('/add-question')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
              <Text style={styles.addLabel}>{s.archive.add}</Text>
            </Pressable>
          </View>
        }
        ListEmptyComponent={data ? <Text style={styles.empty}>{s.archive.empty}</Text> : undefined}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: layout.screenPadding,
    paddingBottom: 28,
    gap: 16,
  },
  header: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  title: {
    ...text.title,
    color: colors.primary,
  },
  add: {
    minHeight: layout.minTouch,
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 22,
    backgroundColor: colors.primary,
  },
  addLabel: {
    ...text.bodyStrong,
    color: colors.textOnPrimary,
  },
  empty: {
    ...text.body,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
  },
});
