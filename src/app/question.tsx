import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import {
  addAttempt,
  deleteQuestion,
  loadQuestion,
  undoAttempt,
  type AttemptResult,
  type QuestionDetail,
} from '@/db/questions';
import { dateLabel } from '@/features/archive/date-label';
import { FullPhoto } from '@/features/archive/full-photo';
import { deletePhoto, photoUri } from '@/features/archive/question-images';
import { RESULT_COLORS, ResultIcon, ResultMark } from '@/features/archive/result-mark';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

const RESULTS: AttemptResult[] = ['correct', 'wrong', 'blank'];

/** One archived question: photo, every attempt, and buttons for a new one. */
export default function QuestionScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const { id } = useLocalSearchParams<{ id: string }>();
  const [data, setData] = useState<{ question: QuestionDetail; now: number } | null>(null);
  /** The attempt added on this visit that can still be undone. */
  const [addedId, setAddedId] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const busy = useRef(false);

  const show = useCallback((question: QuestionDetail | null) => {
    if (question) setData({ question, now: Date.now() });
    else router.dismissTo('/archive');
  }, []);

  useEffect(() => {
    loadQuestion(db, id).then(show, setError);
  }, [db, id, show]);

  if (error !== null) throw error;
  if (data === null) return <View style={styles.safe} />;

  const { question, now } = data;

  /** One write at a time, so a double tap adds one attempt. */
  const write = async (task: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await task();
      show(await loadQuestion(db, id));
    } catch {
      Alert.alert(s.common.errorTitle, s.common.saveError);
    }
    busy.current = false;
  };

  const retry = (result: AttemptResult) =>
    write(async () => {
      const attemptId = randomUUID();
      await addAttempt(db, { id: attemptId, questionId: id, result, now: Date.now() });
      setAddedId(attemptId);
    });

  const undo = (attemptId: string) =>
    write(async () => {
      await undoAttempt(db, { id: attemptId, now: Date.now() });
      setAddedId(null);
    });

  const remove = () =>
    write(async () => {
      await deleteQuestion(db, { id, now: Date.now() });
      try {
        if (question.imagePath) deletePhoto(question.imagePath);
      } catch {
        // The question is already gone; a leftover file harms nothing.
      }
    });

  const confirmDelete = () =>
    Alert.alert(s.archive.deleteTitle, s.archive.deleteBody, [
      { text: s.result.cancel, style: 'cancel' },
      { text: s.result.deleteConfirm, style: 'destructive', onPress: remove },
    ]);

  const details = [
    question.topicName && question.subjectName,
    question.difficulty && s.addQuestion[question.difficulty],
    question.code,
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton label={s.archive.title} onPress={() => router.dismissTo('/archive')} />

        <FullPhoto uri={question.imagePath ? photoUri(question.imagePath) : null} style={styles.photo} />

        <View style={styles.heading}>
          <Text style={styles.title} accessibilityRole="header">
            {question.topicName ?? question.subjectName}
          </Text>
          <Text style={styles.muted}>{details.filter(Boolean).join(' · ')}</Text>
        </View>

        <View style={styles.card}>
          {question.attempts.map((attempt) => (
            <View key={attempt.id} style={styles.attempt} accessible>
              <ResultMark result={attempt.result} size={26} />
              <Text style={[styles.strong, styles.attemptResult]}>{s.archive.results[attempt.result]}</Text>
              <Text style={styles.muted}>{dateLabel(s, attempt.at, now)}</Text>
            </View>
          ))}
        </View>

        <View style={styles.retry}>
          {addedId ? (
            <View style={styles.undoBar}>
              <Text style={styles.undoText} accessibilityLiveRegion="polite">
                {s.archive.attemptAdded(question.attempts.length)}
              </Text>
              <Pressable onPress={() => undo(addedId)} accessibilityRole="button" style={styles.undo}>
                <Text style={styles.undoLabel}>{s.archive.undo}</Text>
              </Pressable>
            </View>
          ) : null}
          <Text style={styles.strong}>{s.archive.retry}</Text>
          <View style={styles.choices}>
            {RESULTS.map((result) => (
              <Pressable
                key={result}
                onPress={() => retry(result)}
                accessibilityRole="button"
                style={({ pressed }) => [
                  styles.choice,
                  { backgroundColor: RESULT_COLORS[result] },
                  pressed && styles.pressed,
                ]}>
                <ResultIcon result={result} size={16} />
                <Text style={styles.choiceLabel}>{s.archive.results[result]}</Text>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={confirmDelete}
            accessibilityRole="button"
            style={({ pressed }) => [styles.delete, pressed && styles.pressed]}>
            <Text style={styles.deleteLabel}>{s.archive.delete}</Text>
          </Pressable>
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
    paddingTop: 12,
    paddingBottom: 24,
    gap: 18,
  },
  photo: {
    height: 300,
    borderRadius: 18,
  },
  heading: {
    gap: 2,
  },
  title: {
    ...text.cardTitle,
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
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  attempt: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  attemptResult: {
    flex: 1,
  },
  retry: {
    marginTop: 'auto',
    gap: 10,
  },
  undoBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: 12,
    paddingVertical: 4,
    paddingLeft: 16,
    paddingRight: 8,
    borderRadius: 16,
    backgroundColor: colors.primary,
  },
  undoText: {
    ...text.body,
    flexShrink: 1,
    color: colors.textOnPrimary,
  },
  undo: {
    minHeight: layout.minTouch,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  undoLabel: {
    ...text.bodyStrong,
    color: colors.linkOnPrimary,
  },
  choices: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  choice: {
    flexGrow: 1,
    flexBasis: 96,
    minHeight: layout.mainButtonHeight,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 8,
    borderRadius: 16,
  },
  choiceLabel: {
    ...text.bodyStrong,
    color: colors.card,
  },
  delete: {
    minHeight: layout.minTouch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteLabel: {
    ...text.bodyStrong,
    color: colors.errorText,
  },
  pressed: {
    opacity: 0.85,
  },
});
