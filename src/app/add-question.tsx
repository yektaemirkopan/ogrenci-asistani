import { randomUUID } from 'expo-crypto';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BackButton } from '@/components/back-button';
import { ChoiceRow } from '@/components/choice-row';
import { MainButton } from '@/components/main-button';
import { addQuestion, type AttemptResult, type Difficulty } from '@/db/questions';
import { loadSessionResult, type FinishedSession } from '@/db/results';
import { loadLastSelection, loadSelection, type StudySelection } from '@/db/study';
import { FullPhoto } from '@/features/archive/full-photo';
import { deletePhoto, savePhoto } from '@/features/archive/question-images';
import { CameraIcon } from '@/features/archive/question-photo';
import { usePhotoPicker } from '@/features/archive/use-photo-picker';
import { TopicPicker } from '@/features/topics/topic-picker';
import { useStrings } from '@/i18n';
import { questionCount } from '@/lib/sessions';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

/** Adds a question to the archive. With `sessionId` it is linked to that session. */
export default function AddQuestionScreen() {
  const s = useStrings();
  const db = useSQLiteContext();
  const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();
  const photo = usePhotoPicker();
  const [ready, setReady] = useState(false);
  const [session, setSession] = useState<FinishedSession | null>(null);
  const [topic, setTopic] = useState<StudySelection | null>(null);
  const [result, setResult] = useState<AttemptResult>('wrong');
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<unknown>(null);
  const saving = useRef(false);

  useEffect(() => {
    const load = async () => {
      const linked = sessionId ? await loadSessionResult(db, sessionId) : null;
      setTopic(linked ? await loadSelection(db, linked.topicId) : await loadLastSelection(db));
      setSession(linked);
      if (linked?.result && linked.result.wrong === 0) setResult('blank');
      setReady(true);
    };
    load().catch(setError);
  }, [db, sessionId]);

  if (error !== null) throw error;
  if (!ready) return <View style={styles.safe} />;

  const save = async () => {
    if (saving.current || photo.uri === null || topic === null) return;
    saving.current = true;
    const id = randomUUID();
    let imagePath: string | null = null;
    try {
      imagePath = await savePhoto(id, photo.uri);
      await addQuestion(db, {
        id,
        newId: randomUUID,
        topicId: topic.topicId,
        imagePath,
        difficulty,
        result,
        sessionId: session?.id ?? null,
        now: Date.now(),
      });
      router.back();
    } catch {
      // Without its record the copied photo would only take up space.
      if (imagePath) deletePhoto(imagePath);
      Alert.alert(s.common.errorTitle, s.common.saveError);
    }
    saving.current = false;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.content}>
        <BackButton label={s.result.cancel} onPress={() => router.back()} />
        <Text style={styles.title} accessibilityRole="header">
          {s.addQuestion.title}
        </Text>

        {photo.uri ? (
          <FullPhoto uri={photo.uri} style={styles.preview} />
        ) : (
          <Pressable
            onPress={photo.takePhoto}
            accessibilityRole="button"
            style={({ pressed }) => [styles.camera, pressed && styles.pressed]}>
            <CameraIcon />
            <Text style={styles.cameraLabel}>{s.addQuestion.takePhoto}</Text>
            <Text style={styles.cameraHint}>{s.addQuestion.staysOnPhone}</Text>
          </Pressable>
        )}
        <View style={styles.photoButtons}>
          {photo.uri ? <SmallButton label={s.addQuestion.retake} onPress={photo.takePhoto} /> : null}
          <SmallButton label={s.addQuestion.fromGallery} onPress={photo.choosePhoto} />
        </View>

        <Pressable
          onPress={() => setPicking(true)}
          accessibilityRole="button"
          style={({ pressed }) => [styles.topic, pressed && styles.pressed]}>
          <View style={styles.topicNames}>
            <Text style={styles.strong}>{topic ? (topic.topicName ?? topic.subjectName) : s.study.noSubject}</Text>
            {topic?.topicName ? <Text style={styles.small}>{topic.subjectName}</Text> : null}
          </View>
          <Text style={styles.change}>{topic ? s.study.change : s.study.choose}</Text>
        </Pressable>

        <ChoiceRow
          label={s.addQuestion.result}
          options={[
            { value: 'wrong', label: s.archive.results.wrong },
            { value: 'blank', label: s.archive.results.blank },
          ]}
          value={result}
          onChange={setResult}
        />
        <ChoiceRow
          label={s.addQuestion.difficulty}
          options={[
            { value: 'easy', label: s.addQuestion.easy },
            { value: 'medium', label: s.addQuestion.medium },
            { value: 'hard', label: s.addQuestion.hard },
          ]}
          value={difficulty}
          onChange={setDifficulty}
        />

        {session?.result ? (
          <Text style={styles.linked}>{s.addQuestion.linked(questionCount(session.result))}</Text>
        ) : null}

        <View style={styles.save}>
          <MainButton
            label={
              photo.uri === null ? s.addQuestion.photoFirst : topic === null ? s.addQuestion.topicFirst : s.addQuestion.save
            }
            disabled={photo.uri === null || topic === null}
            onPress={save}
          />
        </View>
      </ScrollView>

      <TopicPicker
        visible={picking}
        initialTopicId={topic?.topicId ?? null}
        confirmLabel={s.study.choose}
        onClose={() => setPicking(false)}
        onConfirm={async (topicId) => {
          setTopic(await loadSelection(db, topicId));
          setPicking(false);
        }}
      />
    </SafeAreaView>
  );
}

function SmallButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.smallButton, pressed && styles.pressed]}>
      <Text style={styles.strong}>{label}</Text>
    </Pressable>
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
  title: {
    ...text.title,
    color: colors.primary,
  },
  camera: {
    minHeight: 168,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    padding: 16,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.blankChart,
    borderRadius: 18,
  },
  cameraLabel: {
    ...text.bodyStrong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.primary,
  },
  cameraHint: {
    ...text.small,
    textAlign: 'center',
    color: colors.textSecondarySmall,
  },
  preview: {
    height: 260,
    borderRadius: 18,
  },
  photoButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: -6,
  },
  smallButton: {
    flexGrow: 1,
    flexBasis: 140,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 14,
    backgroundColor: colors.unselected,
  },
  topic: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: layout.radius.card,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  topicNames: {
    flexShrink: 1,
  },
  strong: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  small: {
    ...text.small,
    color: colors.textSecondarySmall,
  },
  change: {
    ...text.bodyStrong,
    color: colors.correct,
  },
  linked: {
    ...text.body,
    color: colors.textSecondary,
  },
  save: {
    marginTop: 'auto',
  },
  pressed: {
    opacity: 0.85,
  },
});
