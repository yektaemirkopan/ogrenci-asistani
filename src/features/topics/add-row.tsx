import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '@/theme/colors';
import { text } from '@/theme/typography';

type Props = {
  value: string;
  onChangeText: (value: string) => void;
  onAdd: () => void;
  inputLabel: string;
  placeholder: string;
  buttonLabel: string;
};

/** Text box with an add button beside it. */
export function AddRow({ value, onChangeText, onAdd, inputLabel, placeholder, buttonLabel }: Props) {
  const empty = value.trim() === '';

  return (
    <View style={styles.row}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        onSubmitEditing={onAdd}
        submitBehavior="submit"
        returnKeyType="done"
        maxLength={60}
        accessibilityLabel={inputLabel}
        placeholder={placeholder}
        placeholderTextColor={colors.textSecondarySmall}
        style={styles.input}
      />
      <Pressable
        onPress={onAdd}
        disabled={empty}
        accessibilityRole="button"
        accessibilityState={{ disabled: empty }}
        style={({ pressed }) => [styles.button, (pressed || empty) && styles.dimmed]}>
        <Text style={styles.buttonLabel}>{buttonLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 8,
  },
  input: {
    // No line height here: iOS would push the text off center.
    fontFamily: text.body.fontFamily,
    fontSize: text.body.fontSize,
    flex: 1,
    // Lets the box shrink on every platform instead of pushing the button out.
    minWidth: 0,
    minHeight: 48,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: colors.blankChart,
    borderRadius: 14,
    backgroundColor: colors.card,
    color: colors.primary,
  },
  button: {
    minHeight: 48,
    maxWidth: '50%',
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: colors.unselected,
  },
  buttonLabel: {
    ...text.bodyStrong,
    color: colors.primary,
  },
  dimmed: {
    opacity: 0.6,
  },
});
