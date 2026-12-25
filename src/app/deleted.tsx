import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { cleanTrash, loadDeletedQuestions, purgeQuestion, restoreQuestion, type DeletedQuestion } from '@/db/trash';
import { photoFiles, photoUri } from '@/features/archive/question-images';
import { QuestionPhoto } from '@/features/archive/question-photo';
import { useStrings } from '@/i18n';
import { TRASH_DAYS, trashDaysLeft } from '@/lib/trash';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** Deleted questions that can still be restored. */
export default function DeletedScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const [data, setData] = useState<{ questions: DeletedQuestion[]; now: number } | null>(null);
  const [error, setError] = useState<unknown>(null);
  const busy = useRef(false);

  const load = useCallback(async () => {
    const now = Date.now();
    await cleanTrash(db, photoFiles, now);
    return { questions: await loadDeletedQuestions(db), now };
  }, [db]);

  useEffect(() => {
    load().then(setData, setError);
  }, [load]);

  if (error !== null) throw error;

  /** One write at a time, so a double tap does nothing extra. */
  const write = async (task: () => Promise<void>) => {
    if (busy.current) return;
    busy.current = true;
    try {
      await task();
      setData(await load());
    } catch {
      Alert.alert(s.common.errorTitle, s.common.saveError);
    }
    busy.current = false;
  };

  const confirmPurge = (question: DeletedQuestion) =>
    Alert.alert(s.deleted.purgeTitle, s.deleted.purgeBody, [
      { text: s.result.cancel, style: 'cancel' },
      {
        text: s.result.deleteConfirm,
        style: 'destructive',
        onPress: () => void write(() => purgeQuestion(db, photoFiles, question, Date.now())),
      },
    ]);

  return (
    <SafeAreaView style={styles.safe}>
      <FlatList
        data={data?.questions ?? []}
        keyExtractor={(q) => q.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.header}>
            <BackButton label={s.archive.title} onPress={() => router.dismissTo('/archive')} />
            <Text style={styles.title} accessibilityRole="header">
              {s.deleted.title}
            </Text>
            <Text style={styles.muted}>{s.deleted.note(TRASH_DAYS)}</Text>
          </View>
        }
        ListEmptyComponent={data ? <Text style={styles.muted}>{s.deleted.empty}</Text> : undefined}
        renderItem={({ item }) => {
          const name = item.topicName ?? item.subjectName;
          return (
            <View style={styles.card}>
              <View style={styles.question}>
                <QuestionPhoto uri={item.imagePath ? photoUri(item.imagePath) : null} fit="cover" style={styles.photo} />
                <View style={styles.names}>
                  <Text style={styles.strong}>{name}</Text>
                  <Text style={styles.small}>
                    {[item.topicName && item.subjectName, item.code].filter(Boolean).join(' · ')}
                  </Text>
                  <Text style={styles.small}>{s.archive.attempts(item.attempts.length)}</Text>
                  <Text style={styles.small}>{s.deleted.daysLeft(trashDaysLeft(item.deletedAt, data?.now ?? 0))}</Text>
                </View>
              </View>
              <View style={styles.buttons}>
                <Pressable
                  onPress={() => void write(() => restoreQuestion(db, { id: item.id, now: Date.now() }))}
                  accessibilityRole="button"
                  accessibilityLabel={`${s.deleted.restore}, ${name}, ${item.code}`}
                  style={({ pressed }) => [styles.button, styles.restore, pressed && styles.pressed]}>
                  <Text style={styles.restoreLabel}>{s.deleted.restore}</Text>
                </Pressable>
                <Pressable
                  onPress={() => confirmPurge(item)}
                  accessibilityRole="button"
                  accessibilityLabel={`${s.deleted.purge}, ${name}, ${item.code}`}
                  style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
                  <Text style={styles.purgeLabel}>{s.deleted.purge}</Text>
                </Pressable>
              </View>
            </View>
          );
        }}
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
    paddingHorizontal: layout.screenPadding,
    paddingTop: 12,
    paddingBottom: 28,
    gap: 14,
  },
  header: {
    gap: 8,
  },
  title: {
    ...text.title,
    color: colors.primary,
  },
  muted: {
    ...text.body,
    color: colors.textSecondary,
  },
  card: {
    gap: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: layout.radius.card,
    backgroundColor: colors.card,
  },
  question: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  photo: {
    width: 76,
    height: 76,
    borderRadius: 10,
  },
  names: {
    flex: 1,
    gap: 2,
  },
  strong: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  small: {
    ...text.small,
    color: colors.textSecondarySmall,
  },
  buttons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  button: {
    flexGrow: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: layout.radius.button,
  },
  restore: {
    backgroundColor: colors.brand,
  },
  restoreLabel: {
    ...text.bodyStrong,
    color: colors.textOnBrand,
  },
  purgeLabel: {
    ...text.bodyStrong,
    color: colors.errorText,
  },
  pressed: {
    opacity: 0.85,
  },
});
