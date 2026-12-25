import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

import type { StudySelection } from './use-study-home';

type Props = {
  selection: StudySelection | null;
  onChange: () => void;
  onStart: () => void;
};

/** Dark card at the top of the Study tab: subject, topic, Change and Start. */
export function SubjectCard({ selection, onChange, onStart }: Props) {
  const s = useStrings();
  const title = selection?.subjectName ?? s.study.noSubject;
  const subtitle = selection ? selection.topicName : s.study.noSubjectHint;

  return (
    <View style={styles.card}>
      <Pressable
        onPress={onChange}
        accessibilityRole="button"
        accessibilityLabel={[title, subtitle, s.study.changeA11y].filter(Boolean).join(', ')}
        style={({ pressed }) => [styles.selection, pressed && styles.pressed]}>
        <View style={styles.selectionText}>
          <Text style={styles.subject}>{title}</Text>
          {subtitle ? <Text style={styles.topic}>{subtitle}</Text> : null}
        </View>
        <Text style={styles.change}>{selection ? s.study.change : s.study.choose}</Text>
      </Pressable>

      <Pressable
        onPress={onStart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
        <Text style={styles.startLabel}>{s.study.start}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.primary,
    borderRadius: layout.radius.heroCard,
    padding: 20,
    gap: 18,
  },
  selection: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  selectionText: {
    flexShrink: 1,
    gap: 2,
  },
  subject: {
    ...text.cardTitle,
    color: colors.textOnPrimary,
  },
  topic: {
    ...text.body,
    color: colors.textOnPrimaryMuted,
  },
  change: {
    ...text.bodyStrong,
    color: colors.linkOnPrimary,
    textDecorationLine: 'underline',
  },
  start: {
    minHeight: layout.startButtonHeight,
    borderRadius: layout.radius.button,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  startLabel: {
    ...text.bigButton,
    color: colors.textOnAccent,
  },
  pressed: {
    opacity: 0.85,
  },
});
