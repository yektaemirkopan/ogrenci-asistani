import { randomUUID } from 'expo-crypto';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/chip';
import { addTopic, loadTopics, type Topic } from '@/db/topics';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import { AddRow } from './add-row';

type Props = {
  visible: boolean;
  /** Subject or topic selected when the picker opens. */
  initialTopicId: string | null;
  confirmLabel: string;
  onClose: () => void;
  /** Gets the topic's id, or the subject's when no topic is chosen. */
  onConfirm: (topicId: string) => Promise<void>;
};

/** Bottom sheet for choosing or adding a subject and topic. */
export function TopicPicker({ visible, onClose, ...content }: Props) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}>
      {visible ? <PickerContent onClose={onClose} {...content} /> : null}
    </Modal>
  );
}

function PickerContent({ initialTopicId, confirmLabel, onClose, onConfirm }: Omit<Props, 'visible'>) {
  const s = useStrings();
  const db = useSQLiteContext();
  const insets = useSafeAreaInsets();
  const [topics, setTopics] = useState<Topic[] | null>(null);
  const [subjectId, setSubjectId] = useState<string | null>(null);
  const [topicId, setTopicId] = useState<string | null>(null);
  const [subjectText, setSubjectText] = useState('');
  const [topicText, setTopicText] = useState('');
  const busy = useRef(false);

  useEffect(() => {
    let active = true;
    loadTopics(db).then(
      (list) => {
        if (!active) return;
        const initial = list.find((t) => t.id === initialTopicId);
        setTopics(list);
        setSubjectId(initial ? (initial.parentId ?? initial.id) : null);
        setTopicId(initial?.parentId ? initial.id : null);
      },
      () => {
        if (!active) return;
        Alert.alert(s.common.errorTitle, s.common.loadError);
        onClose();
      },
    );
    return () => {
      active = false;
    };
    // Runs once per opening. The parent may pass new callbacks while it is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db]);

  /** Runs one write at a time, so a double tap cannot save twice. */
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

  const add = async (name: string, parentId: string | null) => {
    const id = await addTopic(db, { id: randomUUID(), name, parentId, now: Date.now() });
    setTopics(await loadTopics(db));
    return id;
  };

  const chooseSubject = (id: string) => {
    if (id === subjectId) return;
    setSubjectId(id);
    setTopicId(null);
  };

  const addSubject = async () => {
    const id = await add(subjectText, null);
    chooseSubject(id);
    setSubjectText('');
    return id;
  };

  const addTopicUnder = async (parentId: string) => {
    const id = await add(topicText, parentId);
    setTopicId(id);
    setTopicText('');
    return id;
  };

  const hasSubjectText = subjectText.trim() !== '';
  const hasTopicText = topicText.trim() !== '';
  const canConfirm = topics !== null && (subjectId !== null || hasSubjectText);

  // Text left in a box is added too, so a forgotten Add button loses nothing.
  const confirm = () =>
    write(async () => {
      const subject = hasSubjectText ? await addSubject() : subjectId;
      if (subject === null) return;
      const keptTopic = subject === subjectId ? topicId : null;
      const topic = hasTopicText ? await addTopicUnder(subject) : keptTopic;
      await onConfirm(topic ?? subject);
    });

  const subjects = topics?.filter((t) => t.parentId === null) ?? [];
  const subjectTopics = topics?.filter((t) => subjectId !== null && t.parentId === subjectId) ?? [];

  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <Pressable
        style={styles.backdrop}
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={s.common.close}
      />
      <View style={[styles.sheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <Text style={styles.heading} accessibilityRole="header">
            {s.picker.subject}
          </Text>
          {topics !== null && subjects.length === 0 ? <Text style={styles.hint}>{s.picker.noSubjects}</Text> : null}
          {subjects.length > 0 ? (
            <View style={styles.chips}>
              {subjects.map((t) => (
                <Chip key={t.id} label={t.name} selected={t.id === subjectId} onPress={() => chooseSubject(t.id)} />
              ))}
            </View>
          ) : null}
          <AddRow
            value={subjectText}
            onChangeText={setSubjectText}
            onAdd={() => {
              if (hasSubjectText) void write(async () => void (await addSubject()));
            }}
            inputLabel={s.picker.newSubject}
            placeholder={s.picker.placeholder}
            buttonLabel={s.picker.addSubject}
          />

          {subjectId !== null ? (
            <>
              <Text style={[styles.heading, styles.topicHeading]} accessibilityRole="header">
                {s.picker.topic}
              </Text>
              {subjectTopics.length > 0 ? (
                <View style={styles.chips}>
                  {subjectTopics.map((t) => (
                    <Chip
                      key={t.id}
                      label={t.name}
                      selected={t.id === topicId}
                      onPress={() => setTopicId(t.id === topicId ? null : t.id)}
                    />
                  ))}
                </View>
              ) : (
                <Text style={styles.hint}>{s.picker.topicOptional}</Text>
              )}
              <AddRow
                value={topicText}
                onChangeText={setTopicText}
                onAdd={() => {
                  if (hasTopicText) void write(async () => void (await addTopicUnder(subjectId)));
                }}
                inputLabel={s.picker.newTopic}
                placeholder={s.picker.placeholder}
                buttonLabel={s.picker.addTopic}
              />
            </>
          ) : null}
        </ScrollView>

        <Pressable
          onPress={confirm}
          disabled={!canConfirm}
          accessibilityRole="button"
          accessibilityState={{ disabled: !canConfirm }}
          style={({ pressed }) => [styles.confirm, pressed && styles.pressed, !canConfirm && styles.disabled]}>
          <Text style={styles.confirmLabel}>{confirmLabel}</Text>
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: colors.backdrop,
  },
  sheet: {
    maxHeight: '90%',
    backgroundColor: colors.background,
    borderTopLeftRadius: layout.radius.heroCard,
    borderTopRightRadius: layout.radius.heroCard,
    paddingHorizontal: layout.screenPadding,
  },
  scroll: {
    flexGrow: 0,
    flexShrink: 1,
  },
  content: {
    paddingTop: 22,
    paddingBottom: 14,
    gap: 14,
  },
  heading: {
    ...text.sectionTitle,
    color: colors.primary,
  },
  topicHeading: {
    marginTop: 6,
  },
  hint: {
    ...text.body,
    color: colors.textSecondary,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  confirm: {
    minHeight: layout.mainButtonHeight,
    marginTop: 8,
    borderRadius: layout.radius.button,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  confirmLabel: {
    ...text.bodyStrong,
    fontSize: 18,
    lineHeight: 24,
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.85,
  },
  disabled: {
    opacity: 0.45,
  },
});
