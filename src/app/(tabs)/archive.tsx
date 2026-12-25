import { router, useFocusEffect } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { HeroCard } from '@/components/hero-card';
import { Icon } from '@/components/icon';
import { PageHeader } from '@/components/page-header';
import { Segmented } from '@/components/segmented';
import { loadQuestions, type ArchivedQuestion } from '@/db/questions';
import { loadDeletedQuestions } from '@/db/trash';
import { QuestionRow } from '@/features/archive/question-row';
import { useStrings } from '@/i18n';
import { filterArchive, type ArchiveState } from '@/lib/archive';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** Archived questions with search and filters. */
export default function ArchiveScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const [data, setData] = useState<{ questions: ArchivedQuestion[]; deleted: number; now: number } | null>(null);
  const [query, setQuery] = useState('');
  const [state, setState] = useState<ArchiveState>('pending');
  const [subject, setSubject] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);

  useFocusEffect(
    useCallback(() => {
      let active = true;
      Promise.all([loadQuestions(db), loadDeletedQuestions(db)]).then(
        ([questions, deleted]) => {
          if (active) setData({ questions, deleted: deleted.length, now: Date.now() });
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

  const questions = data?.questions ?? [];
  const subjects = [...new Set(questions.map((q) => q.subjectName))].sort((a, b) => a.localeCompare(b, s.locale));
  const total = filterArchive(questions, { query: '', state: 'all', subject: null }).counts;
  const { list, counts } = filterArchive(questions, { query, state, subject });

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <FlatList
        data={list}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        keyExtractor={(q) => q.id}
        renderItem={({ item }) => (
          <QuestionRow
            question={item}
            now={data?.now ?? item.lastAttemptAt}
            onPress={() => router.push({ pathname: '/question', params: { id: item.id } })}
          />
        )}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.top}>
            <PageHeader eyebrow={s.archive.eyebrow} title={s.archive.title}>
              <Pressable
                onPress={() => router.push('/add-question')}
                accessibilityRole="button"
                style={({ pressed }) => [styles.add, pressed && styles.pressed]}>
                <Icon name="plus" color={colors.textOnBrand} size={18} />
                <Text style={styles.addLabel}>{s.archive.add}</Text>
              </Pressable>
            </PageHeader>
            {questions.length > 0 ? (
              <>
                <HeroCard
                  label={s.archive.toRetry}
                  value={s.study.questionCount(total.pending)}
                  note={s.archive.solvedOf(total.solved, total.all)}
                  done={total.solved > 0}
                  art="jar"
                />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  accessibilityLabel={s.archive.searchLabel}
                  placeholder={s.archive.search}
                  placeholderTextColor={colors.textSecondarySmall}
                  returnKeyType="search"
                  autoCorrect={false}
                  clearButtonMode="while-editing"
                  style={styles.search}
                />
                <Segmented
                  options={[
                    { value: 'pending', label: `${s.archive.pending} ${counts.pending}` },
                    { value: 'solved', label: `${s.archive.solved} ${counts.solved}` },
                    { value: 'all', label: `${s.archive.all} ${counts.all}` },
                  ]}
                  value={state}
                  onChange={setState}
                />
                {subjects.length > 1 ? (
                  <View style={styles.subjects}>
                    <Chip label={s.archive.allSubjects} selected={subject === null} onPress={() => setSubject(null)} />
                    {subjects.map((name) => (
                      <Chip key={name} label={name} selected={name === subject} onPress={() => setSubject(name)} />
                    ))}
                  </View>
                ) : null}
              </>
            ) : null}
          </View>
        }
        ListFooterComponent={
          data && data.deleted > 0 ? (
            <Pressable
              onPress={() => router.push('/deleted')}
              accessibilityRole="button"
              style={({ pressed }) => [styles.deleted, pressed && styles.pressed]}>
              <Text style={styles.deletedLabel}>{`${s.deleted.title} (${data.deleted})`}</Text>
              <Icon name="right" color={colors.textSecondarySmall} size={18} />
            </Pressable>
          ) : undefined
        }
        ListEmptyComponent={data ? <Text style={styles.empty}>{questions.length === 0 ? s.archive.empty : s.archive.noMatch}</Text> : undefined}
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
  top: {
    gap: 16,
  },
  search: {
    minHeight: 52,
    paddingHorizontal: 16,
    borderWidth: 1.5,
    borderColor: colors.blankChart,
    borderRadius: 16,
    backgroundColor: colors.card,
    fontFamily: text.body.fontFamily,
    fontSize: text.body.fontSize,
    color: colors.primary,
  },
  subjects: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  add: {
    minHeight: layout.minTouch,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: colors.brand,
  },
  deleted: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deletedLabel: {
    ...text.bodyStrong,
    color: colors.textSecondary,
  },
  addLabel: {
    ...text.bodyStrong,
    color: colors.textOnBrand,
  },
  empty: {
    ...text.body,
    color: colors.textSecondary,
  },
  pressed: {
    opacity: 0.85,
  },
});
