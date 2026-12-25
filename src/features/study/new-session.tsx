import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { IconBox } from '@/components/icon-box';
import type { StudySelection } from '@/db/study';
import { useStrings } from '@/i18n';
import { colors } from '@/theme/colors';
import { layout } from '@/theme/layout';
import { text } from '@/theme/typography';

type Props = {
  selection: StudySelection | null;
  onChange: () => void;
  onStart: () => void;
};

/** Subject, topic and Start. Both fields open the same picker. */
export function NewSession({ selection, onChange, onStart }: Props) {
  const s = useStrings();

  return (
    <View style={styles.group}>
      <Text style={styles.heading} accessibilityRole="header">
        {s.study.newSession}
      </Text>
      <Field icon="book" label={s.picker.subject} value={selection?.subjectName ?? s.study.noSubject} onPress={onChange} />
      <Field
        icon="note"
        label={s.picker.topic}
        value={selection ? (selection.topicName ?? s.study.noTopic) : s.study.subjectFirst}
        onPress={onChange}
      />
      <Pressable
        onPress={onStart}
        accessibilityRole="button"
        style={({ pressed }) => [styles.start, pressed && styles.pressed]}>
        <Icon name="play" color={colors.textOnBrand} size={18} />
        <Text style={styles.startLabel}>{s.study.start}</Text>
      </Pressable>
    </View>
  );
}

function Field({ icon, label, value, onPress }: { icon: IconName; label: string; value: string; onPress: () => void }) {
  const s = useStrings();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${label}, ${value}`}
      accessibilityHint={s.study.changeA11y}
      style={({ pressed }) => [styles.field, pressed && styles.pressed]}>
      <IconBox icon={icon} />
      <View style={styles.names}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>{value}</Text>
      </View>
      <Icon name="down" color={colors.textSecondary} size={20} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  group: {
    gap: 10,
  },
  heading: {
    ...text.sectionTitle,
    color: colors.primary,
  },
  field: {
    minHeight: 58,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    backgroundColor: colors.card,
  },
  names: {
    flex: 1,
  },
  label: {
    ...text.small,
    fontSize: 13,
    lineHeight: 17,
    color: colors.textSecondary,
  },
  value: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  start: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    borderRadius: layout.radius.button,
    backgroundColor: colors.brand,
  },
  startLabel: {
    ...text.bigButton,
    color: colors.textOnBrand,
  },
  pressed: {
    opacity: 0.85,
  },
});
